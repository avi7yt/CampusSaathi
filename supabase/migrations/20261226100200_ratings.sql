-- 3 of 3. The rating rules, the same as lib/ratings.ts.
-- The function can see who wrote a review, so that one student has one voice,
-- but it gives back only averages and counts.

create function public.get_mess_ratings()
returns table (
  mess_id uuid,
  -- Null when fewer than 5 different students rated in the 3 months.
  rating numeric,
  taste numeric,
  hygiene numeric,
  quantity numeric,
  value numeric,
  review_count integer,
  change_direction text,
  change_amount numeric,
  -- The last 4 months, oldest first: [{"month": "2026-12", "rating": 4.1}]
  months jsonb,
  is_sponsored boolean
)
language sql
stable
security definer
set search_path = ''
as $$
  with this as (
    select pg_catalog.date_trunc(
      'month', pg_catalog.now() at time zone 'Asia/Kolkata'
    )::date as month
  ),
  counted as (
    select
      r.mess_id,
      r.meal_month,
      -- A review whose student deleted their account counts as one separate
      -- student.
      coalesce(a.user_id, r.id) as student,
      r.taste,
      r.hygiene,
      r.quantity,
      r.value
    from public.reviews r
    left join public.review_authors a on a.review_id = r.id
    left join public.proofs p on p.id = a.proof_id
    where r.status = 'approved'
      and (a.review_id is null or p.status = 'approved')
  ),
  -- The main rating: this month and the two before it.
  period_students as (
    select
      c.mess_id,
      c.student,
      pg_catalog.count(*) as reviews,
      pg_catalog.avg(c.taste) as taste,
      pg_catalog.avg(c.hygiene) as hygiene,
      pg_catalog.avg(c.quantity) as quantity,
      pg_catalog.avg(c.value) as value
    from counted c, this
    where c.meal_month
      between (this.month - interval '2 months')::date and this.month
    group by c.mess_id, c.student
  ),
  period as (
    select
      s.mess_id,
      pg_catalog.count(*) >= 5 as is_enough,
      pg_catalog.sum(s.reviews)::integer as reviews,
      pg_catalog.avg(s.taste) as taste,
      pg_catalog.avg(s.hygiene) as hygiene,
      pg_catalog.avg(s.quantity) as quantity,
      pg_catalog.avg(s.value) as value
    from period_students s
    group by s.mess_id
  ),
  -- The same, for each month on its own.
  month_students as (
    select
      c.mess_id,
      c.meal_month,
      c.student,
      pg_catalog.avg((c.taste + c.hygiene + c.quantity + c.value) / 4.0)
        as score
    from counted c
    group by c.mess_id, c.meal_month, c.student
  ),
  monthly as (
    select s.mess_id, s.meal_month, pg_catalog.avg(s.score) as score
    from month_students s
    group by s.mess_id, s.meal_month
    having pg_catalog.count(*) >= 5
  ),
  result as (
    select
      m.id,
      case when p.is_enough then
        pg_catalog.round(pg_catalog.round(
          (p.taste + p.hygiene + p.quantity + p.value) / 4, 7), 1)
      end as rating,
      case when p.is_enough then pg_catalog.round(p.taste, 1) end as taste,
      case when p.is_enough then pg_catalog.round(p.hygiene, 1) end as hygiene,
      case when p.is_enough then pg_catalog.round(p.quantity, 1) end
        as quantity,
      case when p.is_enough then pg_catalog.round(p.value, 1) end as value,
      coalesce(p.reviews, 0) as reviews,
      -- The rounding removes tiny calculation errors, so exactly 0.2 is 0.2.
      pg_catalog.round(now_month.score - last_month.score, 6) as change
    from public.messes m
    cross join this
    left join period p on p.mess_id = m.id
    left join monthly now_month
      on now_month.mess_id = m.id and now_month.meal_month = this.month
    left join monthly last_month
      on last_month.mess_id = m.id
      and last_month.meal_month = (this.month - interval '1 month')::date
    where m.status <> 'draft'
  )
  select
    result.id,
    result.rating,
    result.taste,
    result.hygiene,
    result.quantity,
    result.value,
    result.reviews,
    case
      when result.change >= 0.2 then 'up'
      when result.change <= -0.2 then 'down'
      when result.change is not null then 'steady'
    end,
    pg_catalog.round(pg_catalog.abs(result.change), 1),
    (
      select pg_catalog.jsonb_agg(
        pg_catalog.jsonb_build_object(
          'month', pg_catalog.to_char(chart.month, 'YYYY-MM'),
          'rating', pg_catalog.round(pg_catalog.round(monthly.score, 7), 1)
        )
        order by chart.month
      )
      from (
        select (this.month - back.count * interval '1 month')::date as month
        from this, pg_catalog.generate_series(0, 3) as back (count)
      ) chart
      left join monthly
        on monthly.mess_id = result.id and monthly.meal_month = chart.month
    ),
    -- Paid for today, and still good enough.
    coalesce(result.rating >= 3.5, false) and exists (
      select 1
      from public.sponsorships s
      where s.mess_id = result.id
        and (pg_catalog.now() at time zone 'Asia/Kolkata')::date
          between s.starts_on and s.ends_on
    )
  from result
$$;

revoke execute on function public.get_mess_ratings() from public;
grant execute on function public.get_mess_ratings() to anon, authenticated;
