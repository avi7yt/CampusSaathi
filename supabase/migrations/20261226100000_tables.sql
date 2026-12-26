-- 1 of 3. All the tables.
-- Rule for every table: Row Level Security is on, so nobody can read or change
-- anything until file 2 allows it.

create table public.cities (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  name text not null unique
);

create table public.colleges (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  city_id uuid not null references public.cities (id),
  name text not null,
  short_name text not null,
  unique (city_id, name)
);

create table public.messes (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  college_id uuid not null references public.colleges (id),
  name text not null check (char_length(name) between 1 and 80),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  area text not null,
  distance_km numeric(4, 1) not null check (distance_km >= 0),
  is_veg_only boolean not null,
  has_tiffin boolean not null default false,
  -- The best-known dishes first. Cards show them and search looks in them.
  known_dishes text[] not null default '{}',
  monthly_price integer not null check (monthly_price > 0),
  weekly_price integer check (weekly_price > 0),
  trial_price integer check (trial_price > 0),
  refund_rule text,
  closed_days text,
  photo_path text,
  -- Says what is in the photo, for students who cannot see it.
  photo_alt text,
  status text not null default 'draft'
    check (status in ('draft', 'active', 'full', 'closed')),
  price_confirmed boolean not null default false,
  last_confirmed_at timestamptz,
  check (photo_path is null or photo_alt is not null)
);
create index on public.messes (college_id);

-- Private. Given out only through a function that needs login (Phase 7).
create table public.mess_contacts (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  mess_id uuid not null unique references public.messes (id) on delete cascade,
  phone text,
  whatsapp text
);

-- No row for a meal means the mess is closed for that meal.
create table public.menu_items (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  mess_id uuid not null references public.messes (id) on delete cascade,
  weekday smallint not null check (weekday between 1 and 7), -- 1 is Monday
  meal text not null check (meal in ('lunch', 'dinner')),
  dishes text not null,
  unique (mess_id, weekday, meal)
);

create table public.profiles (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now(),
  is_adult_confirmed boolean not null default false
);

-- Rows are added only by hand, in the Supabase dashboard.
create table public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

create table public.proofs (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  user_id uuid not null references auth.users (id) on delete cascade,
  mess_id uuid not null references public.messes (id) on delete cascade,
  meal_month date not null check (extract(day from meal_month) = 1),
  file_path text not null unique,
  status text not null default 'pending'
    check (status in ('pending', 'approved', 'rejected')),
  checked_by uuid references auth.users (id) on delete set null,
  checked_at timestamptz,
  reject_reason text,
  check (status <> 'rejected' or reject_reason is not null)
);
create index on public.proofs (user_id, mess_id, meal_month);
create index on public.proofs (mess_id);
create index on public.proofs (checked_by);

-- This table must never say who wrote the review.
create table public.reviews (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  mess_id uuid not null references public.messes (id) on delete cascade,
  meal_month date not null check (extract(day from meal_month) = 1),
  taste smallint not null check (taste between 1 and 5),
  hygiene smallint not null check (hygiene between 1 and 5),
  quantity smallint not null check (quantity between 1 and 5),
  value smallint not null check (value between 1 and 5),
  body text check (char_length(body) between 1 and 400),
  status text not null default 'pending'
    check (status in ('pending', 'approved', 'rejected', 'removed')),
  is_edited boolean not null default false,
  published_at timestamptz,
  check (status <> 'approved' or published_at is not null)
);
create index on public.reviews (mess_id, meal_month) where status = 'approved';

-- Private. The only link between a review and a student. When a student
-- deletes their account this row goes away, and the review stays without a name.
create table public.review_authors (
  review_id uuid primary key references public.reviews (id) on delete cascade,
  created_at timestamptz not null default now(),
  user_id uuid not null references auth.users (id) on delete cascade,
  mess_id uuid not null references public.messes (id) on delete cascade,
  proof_id uuid not null references public.proofs (id),
  week_start date not null check (extract(isodow from week_start) = 1),
  fix_used boolean not null default false,
  -- One review per student, mess and week, even if Send is tapped twice.
  unique (user_id, mess_id, week_start)
);
create index on public.review_authors (mess_id);
create index on public.review_authors (proof_id);

create table public.owner_replies (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  review_id uuid not null unique references public.reviews (id) on delete cascade,
  body text not null check (char_length(body) between 1 and 1000)
);

create table public.saved_messes (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  user_id uuid not null references auth.users (id) on delete cascade,
  mess_id uuid not null references public.messes (id) on delete cascade,
  unique (user_id, mess_id)
);
create index on public.saved_messes (mess_id);

create table public.enquiries (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  user_id uuid not null references auth.users (id) on delete cascade,
  mess_id uuid not null references public.messes (id) on delete cascade,
  channel text not null check (channel in ('whatsapp', 'call'))
);
create index on public.enquiries (user_id, created_at);
create index on public.enquiries (mess_id);

create table public.price_reports (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  user_id uuid not null references auth.users (id) on delete cascade,
  mess_id uuid not null references public.messes (id) on delete cascade,
  reported_price integer not null check (reported_price > 0),
  status text not null default 'open'
    check (status in ('open', 'accepted', 'rejected'))
);
-- One open report per student and mess.
create unique index on public.price_reports (user_id, mess_id)
  where status = 'open';
create index on public.price_reports (mess_id);

create table public.sponsorships (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  mess_id uuid not null references public.messes (id) on delete cascade,
  starts_on date not null,
  ends_on date not null,
  check (ends_on >= starts_on)
);
create index on public.sponsorships (mess_id);

create table public.admin_log (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  -- Stays in the log even if the admin's account is deleted.
  admin_id uuid references auth.users (id) on delete set null,
  action text not null,
  target text not null,
  reason text
);
create index on public.admin_log (admin_id);
