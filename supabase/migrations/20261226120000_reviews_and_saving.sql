-- Real reviews, payment photos, saved messes, contact numbers and price
-- reports. Students still cannot write to any table. They can only call the
-- functions below, and each one takes the user from auth.uid().

-- 1. Small additions to the tables.

-- The fingerprint of the photo. Two equal ones mean the same photo was used
-- twice. Students cannot read this column.
alter table public.proofs
  add column file_hash text not null check (file_hash ~ '^[0-9a-f]{64}$');
create index on public.proofs (file_hash);

-- Why a review was not accepted, when the photo itself was fine.
alter table public.review_authors add column reject_reason text;

-- Numbers in one shape, so the WhatsApp and Call links always work.
alter table public.mess_contacts
  add check (phone ~ '^\+91[0-9]{10}$'),
  add check (whatsapp ~ '^91[0-9]{10}$');

-- 2. Helpers. Only the other functions use them.

-- The student who is calling. Stops everyone who is not logged in, or has not
-- said they are 18 or older.
create function public.require_adult()
returns uuid
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if auth.uid() is null or not exists (
    select 1 from public.profiles
    where user_id = auth.uid() and is_adult_confirmed
  ) then
    raise exception 'Log in first' using errcode = '42501';
  end if;
  return auth.uid();
end
$$;

-- A photo this student already sent for this mess and month, and that was not
-- refused. An approved one comes first.
create function public.find_proof(p_user uuid, p_mess uuid, p_month date)
returns uuid
language sql
stable
security definer
set search_path = ''
as $$
  select p.id
  from public.proofs p
  where p.user_id = p_user
    and p.mess_id = p_mess
    and p.meal_month = p_month
    and p.status in ('approved', 'pending')
  order by p.status = 'approved' desc, p.created_at desc
  limit 1
$$;

-- Notes down a photo that is already in the student's own folder.
create function public.add_proof(
  p_user uuid, p_mess uuid, p_month date, p_path text, p_hash text
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  new_id uuid;
begin
  if split_part(p_path, '/', 1) <> p_user::text or not exists (
    select 1 from storage.objects
    where bucket_id = 'proofs' and name = p_path
  ) then
    raise exception 'This photo was not uploaded by you';
  end if;

  insert into public.proofs (user_id, mess_id, meal_month, file_path, file_hash)
  values (p_user, p_mess, p_month, p_path, p_hash)
  returning id into new_id;
  return new_id;
end
$$;

-- 3. Reviews.

-- Saves a review. Gives back what happened:
--   published      the photo for this month was approved before, and no text
--   checking       an admin has to look at it first
--   already_rated  one review per mess in a week, so nothing was saved
--   proof_needed   there is no photo for this month yet, so nothing was saved
create function public.submit_review(
  p_mess text,
  p_month date,
  p_taste integer,
  p_hygiene integer,
  p_quantity integer,
  p_value integer,
  p_body text default null,
  p_file_path text default null,
  p_file_hash text default null
)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := public.require_adult();
  today date := (now() at time zone 'Asia/Kolkata')::date;
  this_month date := date_trunc('month', today)::date;
  this_week date := date_trunc('week', today)::date;
  review_text text := nullif(btrim(p_body, E' \t\r\n'), '');
  chosen_mess uuid;
  proof uuid;
  is_published boolean;
  new_review uuid;
begin
  select id into chosen_mess
  from public.messes where slug = p_mess and status <> 'draft';
  if chosen_mess is null then
    raise exception 'There is no such mess';
  end if;

  if p_month is null or p_month not in (
    this_month,
    (this_month - interval '1 month')::date,
    (this_month - interval '2 months')::date
  ) then
    raise exception 'Choose this month or one of the last two';
  end if;

  -- Two calls at the same moment wait for each other here.
  perform pg_advisory_xact_lock(hashtextextended(me::text, 0));

  if exists (
    select 1 from public.review_authors
    where user_id = me and mess_id = chosen_mess and week_start = this_week
  ) then
    return 'already_rated';
  end if;

  proof := public.find_proof(me, chosen_mess, p_month);
  if proof is null then
    if p_file_path is null then
      return 'proof_needed';
    end if;
    proof := public.add_proof(
      me, chosen_mess, p_month, p_file_path, p_file_hash
    );
  end if;

  is_published := review_text is null and exists (
    select 1 from public.proofs where id = proof and status = 'approved'
  );

  -- The tables refuse a wrong score or a text that is too long.
  insert into public.reviews (
    mess_id, meal_month, taste, hygiene, quantity, value, body, status,
    published_at
  )
  values (
    chosen_mess, p_month, p_taste, p_hygiene, p_quantity, p_value, review_text,
    case when is_published then 'approved' else 'pending' end,
    -- Only the day. The exact time could help someone guess who wrote it.
    case when is_published then today::timestamp at time zone 'Asia/Kolkata' end
  )
  returning id into new_review;

  insert into public.review_authors (
    review_id, user_id, mess_id, proof_id, week_start
  )
  values (new_review, me, chosen_mess, proof, this_week);

  return case when is_published then 'published' else 'checking' end;
end
$$;

-- Lets a student correct a review that was not accepted, once. The mess and the
-- month stay the same. It always goes back to the admin.
create function public.fix_review(
  p_review uuid,
  p_taste integer,
  p_hygiene integer,
  p_quantity integer,
  p_value integer,
  p_body text default null,
  p_file_path text default null,
  p_file_hash text default null
)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := public.require_adult();
  old record;
  proof uuid;
begin
  select r.mess_id, r.meal_month, r.status, a.fix_used into old
  from public.review_authors a
  join public.reviews r on r.id = a.review_id
  where a.review_id = p_review and a.user_id = me
  for update;

  if not found or old.status <> 'rejected' or old.fix_used then
    return 'not_fixable';
  end if;

  proof := public.find_proof(me, old.mess_id, old.meal_month);
  if proof is null then
    if p_file_path is null then
      return 'proof_needed';
    end if;
    proof := public.add_proof(
      me, old.mess_id, old.meal_month, p_file_path, p_file_hash
    );
  end if;

  update public.reviews
  set taste = p_taste, hygiene = p_hygiene, quantity = p_quantity,
    value = p_value, body = nullif(btrim(p_body, E' \t\r\n'), ''),
    status = 'pending', is_edited = true
  where id = p_review;

  update public.review_authors
  set proof_id = proof, fix_used = true, reject_reason = null
  where review_id = p_review;

  return 'checking';
end
$$;

-- The same as before, and now it also says if a review can be corrected.
drop function public.get_my_reviews();
create function public.get_my_reviews()
returns table (
  id uuid,
  mess_name text,
  mess_slug text,
  meal_month date,
  taste smallint,
  hygiene smallint,
  quantity smallint,
  value smallint,
  body text,
  status text,
  reject_reason text,
  can_fix boolean,
  needs_photo boolean
)
language sql
stable
security definer
set search_path = ''
as $$
  select
    r.id, m.name, m.slug, r.meal_month, r.taste, r.hygiene, r.quantity,
    r.value, r.body, r.status,
    case when r.status in ('rejected', 'removed') then
      coalesce(a.reject_reason, p.reject_reason)
    end,
    r.status = 'rejected' and not a.fix_used,
    public.find_proof(a.user_id, r.mess_id, r.meal_month) is null
  from public.review_authors a
  join public.reviews r on r.id = a.review_id
  join public.messes m on m.id = r.mess_id
  join public.proofs p on p.id = a.proof_id
  where a.user_id = (select auth.uid())
  order by r.created_at desc
$$;

-- 4. Saved messes.

create function public.save_mess(p_mess text, p_is_saved boolean)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := public.require_adult();
begin
  if p_is_saved then
    insert into public.saved_messes (user_id, mess_id)
    select me, id from public.messes where slug = p_mess and status <> 'draft'
    on conflict do nothing;
  else
    delete from public.saved_messes s
    using public.messes m
    where m.id = s.mess_id and m.slug = p_mess and s.user_id = me;
  end if;
end
$$;

-- 5. Contact numbers. The only way to get one.

-- "answer" is ok, no_number or limit. The number is there only with ok.
create function public.get_contact(p_mess text, p_channel text)
returns table (answer text, number text)
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := public.require_adult();
  day_start timestamptz :=
    date_trunc('day', now() at time zone 'Asia/Kolkata')
      at time zone 'Asia/Kolkata';
  chosen_mess uuid;
  found_number text;
begin
  if p_channel is null or p_channel not in ('whatsapp', 'call') then
    raise exception 'Choose whatsapp or call';
  end if;

  select m.id,
    case p_channel when 'whatsapp' then c.whatsapp else c.phone end
  into chosen_mess, found_number
  from public.messes m
  join public.mess_contacts c on c.mess_id = m.id
  where m.slug = p_mess and m.status in ('active', 'full');

  if found_number is null then
    return query select 'no_number', null::text;
    return;
  end if;

  -- Many calls at the same moment cannot get past the limit.
  perform pg_advisory_xact_lock(hashtextextended(me::text, 0));

  if (
    select count(distinct e.mess_id) from public.enquiries e
    where e.user_id = me and e.created_at >= day_start
      and e.mess_id <> chosen_mess
  ) >= 20 then
    return query select 'limit', null::text;
    return;
  end if;

  -- Tapping again on the same day is still one enquiry.
  insert into public.enquiries (user_id, mess_id, channel)
  select me, chosen_mess, p_channel
  where not exists (
    select 1 from public.enquiries e
    where e.user_id = me and e.mess_id = chosen_mess
      and e.channel = p_channel and e.created_at >= day_start
  );

  return query select 'ok', found_number;
end
$$;

-- 6. "Price is different? Tell us."

-- Gives back "same_price" when nothing is different, or "saved". A second
-- report from the same student replaces the first one.
create function public.report_price(p_mess text, p_price integer)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := public.require_adult();
  chosen record;
begin
  if p_price is null or p_price not between 100 and 20000 then
    raise exception 'The price must be between 100 and 20000';
  end if;

  -- "for update" makes two reports at the same moment wait for each other.
  select id, monthly_price, price_confirmed into chosen
  from public.messes
  where slug = p_mess and status in ('active', 'full')
  for update;
  if not found then
    raise exception 'There is no such mess';
  end if;

  if chosen.price_confirmed and chosen.monthly_price = p_price then
    return 'same_price';
  end if;

  insert into public.price_reports (user_id, mess_id, reported_price)
  values (me, chosen.id, p_price)
  on conflict (user_id, mess_id) where status = 'open'
  do update set reported_price = excluded.reported_price;

  -- Two different students: hide the price until an admin confirms it.
  if (
    select count(*) from public.price_reports
    where mess_id = chosen.id and status = 'open'
  ) >= 2 then
    update public.messes set price_confirmed = false where id = chosen.id;
  end if;

  return 'saved';
end
$$;

-- 7. The private folder for payment photos. The folder itself, its 5 MB limit
-- and its photo types are in supabase/config.jsonc.

-- At most 10 photos a day, so nobody can fill our storage.
create function public.can_upload_proof()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.profiles
    where user_id = auth.uid() and is_adult_confirmed
  ) and (
    select count(*) from storage.objects
    where bucket_id = 'proofs'
      and name like auth.uid()::text || '/%'
      and created_at > now() - interval '1 day'
  ) < 10
$$;

create policy "Students add photos to their own folder"
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'proofs'
    and (storage.foldername(name))[1] = (select auth.uid())::text
    and public.can_upload_proof()
  );

create policy "Students see their own photos"
  on storage.objects for select to authenticated
  using (
    bucket_id = 'proofs'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

-- Needed when they delete their account.
create policy "Students delete their own photos"
  on storage.objects for delete to authenticated
  using (
    bucket_id = 'proofs'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

-- 8. Who may call what. Visitors: nothing.

revoke execute on function
  public.require_adult(),
  public.find_proof(uuid, uuid, date),
  public.add_proof(uuid, uuid, date, text, text)
  from public, anon, authenticated;

revoke execute on function
  public.submit_review(
    text, date, integer, integer, integer, integer, text, text, text
  ),
  public.fix_review(
    uuid, integer, integer, integer, integer, text, text, text
  ),
  public.get_my_reviews(),
  public.save_mess(text, boolean),
  public.get_contact(text, text),
  public.report_price(text, integer),
  public.can_upload_proof()
  from public, anon;

grant execute on function
  public.submit_review(
    text, date, integer, integer, integer, integer, text, text, text
  ),
  public.fix_review(
    uuid, integer, integer, integer, integer, text, text, text
  ),
  public.get_my_reviews(),
  public.save_mess(text, boolean),
  public.get_contact(text, text),
  public.report_price(text, integer),
  public.can_upload_proof()
  to authenticated;
