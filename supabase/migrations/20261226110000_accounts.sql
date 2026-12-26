-- Accounts. Each function works only for the person who calls it: the user
-- comes from auth.uid(), never from something the browser sends.

-- "I am 18 or older."
create function public.confirm_adult()
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if auth.uid() is null then
    raise exception 'Log in first' using errcode = '42501';
  end if;

  insert into public.profiles (user_id, is_adult_confirmed)
  values (auth.uid(), true)
  on conflict (user_id) do update set is_adult_confirmed = true;
end
$$;

-- My own reviews, also the ones still being checked. The reviews table does not
-- say who wrote what, so a student cannot read these from the table.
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
  reject_reason text
)
language sql
stable
security definer
set search_path = ''
as $$
  select
    r.id, m.name, m.slug, r.meal_month, r.taste, r.hygiene, r.quantity,
    r.value, r.body, r.status,
    case when r.status = 'rejected' then p.reject_reason end
  from public.review_authors a
  join public.reviews r on r.id = a.review_id
  join public.messes m on m.id = r.mess_id
  join public.proofs p on p.id = a.proof_id
  where a.user_id = (select auth.uid())
  order by r.created_at desc
$$;

-- Removes the login, profile, proofs, saved messes, enquiries and price reports,
-- and the link between the student and their reviews. Published reviews stay
-- without a name. Reviews that were never published are deleted.
create function public.delete_my_account()
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if auth.uid() is null then
    raise exception 'Log in first' using errcode = '42501';
  end if;

  delete from public.reviews r
  using public.review_authors a
  where a.review_id = r.id
    and a.user_id = auth.uid()
    and r.status in ('pending', 'rejected');

  -- Every other private row goes with it, through "on delete cascade".
  delete from auth.users where id = auth.uid();
end
$$;

revoke execute on function public.confirm_adult() from public, anon;
revoke execute on function public.get_my_reviews() from public, anon;
revoke execute on function public.delete_my_account() from public, anon;
grant execute on function public.confirm_adult() to authenticated;
grant execute on function public.get_my_reviews() to authenticated;
grant execute on function public.delete_my_account() to authenticated;
