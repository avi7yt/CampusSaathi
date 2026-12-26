-- 2 of 3. Who can read what.
-- "anon" is a visitor who is not logged in. "authenticated" is a logged-in user.

-- Lock every table.
alter table public.cities enable row level security;
alter table public.colleges enable row level security;
alter table public.messes enable row level security;
alter table public.mess_contacts enable row level security;
alter table public.menu_items enable row level security;
alter table public.profiles enable row level security;
alter table public.admins enable row level security;
alter table public.proofs enable row level security;
alter table public.reviews enable row level security;
alter table public.review_authors enable row level security;
alter table public.owner_replies enable row level security;
alter table public.saved_messes enable row level security;
alter table public.enquiries enable row level security;
alter table public.price_reports enable row level security;
alter table public.sponsorships enable row level security;
alter table public.admin_log enable row level security;

-- Take away every right first, then give back only what is needed. New tables
-- and functions start locked too.
revoke all on all tables in schema public from anon, authenticated;
alter default privileges in schema public
  revoke all on tables from anon, authenticated;
alter default privileges in schema public
  revoke execute on functions from anon, authenticated;
alter default privileges revoke execute on functions from public;

-- What everyone can read.
grant select on public.messes, public.menu_items, public.owner_replies
  to anon, authenticated;
-- Not created_at: the exact time could help someone guess who wrote it.
grant select (
  id, mess_id, meal_month, taste, hygiene, quantity, value, body, status,
  is_edited, published_at
) on public.reviews to anon, authenticated;

create policy "Everyone reads messes that are not drafts"
  on public.messes for select to anon, authenticated
  using (status <> 'draft');

create policy "Everyone reads the menus of those messes"
  on public.menu_items for select to anon, authenticated
  using (exists (select 1 from public.messes m where m.id = mess_id));

create policy "Everyone reads approved reviews"
  on public.reviews for select to anon, authenticated
  using (
    status = 'approved'
    and exists (select 1 from public.messes m where m.id = mess_id)
  );

create policy "Everyone reads replies to those reviews"
  on public.owner_replies for select to anon, authenticated
  using (exists (select 1 from public.reviews r where r.id = review_id));

-- What a logged-in user can read: only their own rows. Nothing here lets a user
-- write a review, change a status or become an admin.
grant select on public.profiles, public.review_authors, public.saved_messes,
  public.enquiries, public.price_reports to authenticated;
-- Not checked_by: students do not need to know which admin checked.
grant select (
  id, created_at, user_id, mess_id, meal_month, file_path, status, checked_at,
  reject_reason
) on public.proofs to authenticated;

create policy "Users read their own profile"
  on public.profiles for select to authenticated
  using (user_id = (select auth.uid()));

create policy "Users read their own proofs"
  on public.proofs for select to authenticated
  using (user_id = (select auth.uid()));

create policy "Users read their own review links"
  on public.review_authors for select to authenticated
  using (user_id = (select auth.uid()));

create policy "Users read their own saved messes"
  on public.saved_messes for select to authenticated
  using (user_id = (select auth.uid()));

create policy "Users read their own enquiries"
  on public.enquiries for select to authenticated
  using (user_id = (select auth.uid()));

create policy "Users read their own price reports"
  on public.price_reports for select to authenticated
  using (user_id = (select auth.uid()));

-- cities, colleges, mess_contacts, admins, sponsorships and admin_log have no
-- policy on purpose, so the website's public key cannot read them at all.
