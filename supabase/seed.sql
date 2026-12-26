-- MADE-UP DATA for testing. None of these messes or reviews exist.
-- Running it again replaces the sample messes and touches nothing else. Months
-- count back from today, so run it again when the samples look old.
-- Never run this after launch.

begin;

delete from public.messes where slug in (
  'hungry-hathi-mess',
  'udta-paratha-rasoi',
  'nayi-thali-house',
  'golden-ghee-kitchen',
  'dosa-dost-tiffins',
  'sleepy-samosa-mess'
);

insert into public.cities (name) values ('Ghaziabad') on conflict do nothing;

insert into public.colleges (city_id, name, short_name)
select id, 'ABES Engineering College', 'ABES'
from public.cities where name = 'Ghaziabad'
on conflict do nothing;

insert into public.messes (
  college_id, name, slug, area, distance_km, is_veg_only, has_tiffin,
  known_dishes, monthly_price, weekly_price, trial_price, refund_rule,
  closed_days, photo_path, photo_alt, status, price_confirmed,
  last_confirmed_at
)
select c.id, v.*, now()
from public.colleges c, (values
  ('Hungry Hathi Mess', 'hungry-hathi-mess', 'Sample Lane 1', 0.4, false, true,
    array['Biryani', 'Paneer', 'Thali'], 3200, 900, 70,
    'Unused days are returned if you tell them 3 days before.',
    'Sunday dinner', '/photos/biryani.webp',
    'Biryani in a copper pot with a bowl of raita', 'active', true),
  ('Udta Paratha Rasoi', 'udta-paratha-rasoi', 'Sample Lane 2', 0.8, true, true,
    array['Paratha', 'Chole bhature', 'Thali'], 2900, 800, 60,
    'Money back for unused weeks, not for single days.',
    'Sunday', '/photos/paratha.webp',
    'Aloo paratha with curd and pickle', 'active', true),
  ('Nayi Thali House', 'nayi-thali-house', 'Sample Lane 3', 1.2, true, false,
    array['Thali', 'Rajma chawal', 'Paneer'], 2600, 750, 50,
    null,
    null, '/photos/steel-tray.webp',
    'Steel tray with roti, rice, dal and sabzi', 'active', true),
  ('Golden Ghee Kitchen', 'golden-ghee-kitchen', 'Sample Lane 4', 1.6, true, true,
    array['Thali', 'Rajma chawal', 'Paratha'], 3800, 1050, 90,
    'Unused days move to the next month. No cash refund.',
    null, '/photos/thali.webp',
    'Steel thali with rice, roti and six small bowls', 'active', true),
  ('Dosa Dost Tiffins', 'dosa-dost-tiffins', 'Sample Lane 5', 0.6, false, true,
    array['Masala dosa', 'Idli', 'Biryani'], 3000, 850, 60,
    'Unused weeks are returned.',
    'Tuesday', '/photos/dosa.webp',
    'Dosa with sambar and chutney on a steel plate', 'full', false),
  ('Sleepy Samosa Mess', 'sleepy-samosa-mess', 'Sample Lane 6', 2.1, false, false,
    array['Samosa', 'Chole bhature', 'Thali'], 2400, null, null,
    null,
    null, '/photos/chole-bhature.webp',
    'Bhature with chole, onion and lemon', 'closed', true)
) as v
where c.short_name = 'ABES';

insert into public.menu_items (mess_id, weekday, meal, dishes)
select m.id, v.weekday, v.meal, v.dishes
from (values
  ('hungry-hathi-mess', 1, 'lunch', 'Dal, rice, aloo gobhi, roti'),
  ('hungry-hathi-mess', 1, 'dinner', 'Kadhi, rice, roti'),
  ('hungry-hathi-mess', 2, 'lunch', 'Rajma, rice, salad'),
  ('hungry-hathi-mess', 2, 'dinner', 'Mix veg, dal, roti'),
  ('hungry-hathi-mess', 3, 'lunch', 'Chole, rice, roti'),
  ('hungry-hathi-mess', 3, 'dinner', 'Egg curry or paneer, roti'),
  ('hungry-hathi-mess', 4, 'lunch', 'Dal makhani, rice, roti'),
  ('hungry-hathi-mess', 4, 'dinner', 'Lauki, dal, roti'),
  ('hungry-hathi-mess', 5, 'lunch', 'Veg pulao, raita'),
  ('hungry-hathi-mess', 5, 'dinner', 'Paneer, dal, roti'),
  ('hungry-hathi-mess', 6, 'lunch', 'Aloo puri, curd'),
  ('hungry-hathi-mess', 6, 'dinner', 'Chicken or veg biryani'),
  ('hungry-hathi-mess', 7, 'lunch', 'Special thali with sweet'),
  ('udta-paratha-rasoi', 1, 'lunch', 'Aloo paratha, curd'),
  ('udta-paratha-rasoi', 1, 'dinner', 'Dal, rice, roti'),
  ('udta-paratha-rasoi', 2, 'lunch', 'Chole, rice, roti'),
  ('udta-paratha-rasoi', 2, 'dinner', 'Gobhi paratha, chutney'),
  ('udta-paratha-rasoi', 3, 'lunch', 'Paneer paratha, curd'),
  ('udta-paratha-rasoi', 3, 'dinner', 'Mix veg, dal, roti'),
  ('udta-paratha-rasoi', 4, 'lunch', 'Kadhi, rice, roti'),
  ('udta-paratha-rasoi', 4, 'dinner', 'Aloo paratha, curd'),
  ('udta-paratha-rasoi', 5, 'lunch', 'Chole bhature'),
  ('udta-paratha-rasoi', 5, 'dinner', 'Dal, jeera rice, roti'),
  ('udta-paratha-rasoi', 6, 'lunch', 'Mooli paratha, curd'),
  ('udta-paratha-rasoi', 6, 'dinner', 'Paneer, roti, salad'),
  ('nayi-thali-house', 1, 'lunch', 'Dal, rice, aloo matar, roti'),
  ('nayi-thali-house', 1, 'dinner', 'Mix veg, dal, roti'),
  ('nayi-thali-house', 2, 'lunch', 'Rajma chawal, salad'),
  ('nayi-thali-house', 2, 'dinner', 'Bhindi, dal, roti'),
  ('nayi-thali-house', 3, 'lunch', 'Kadhi, rice, roti'),
  ('nayi-thali-house', 3, 'dinner', 'Paneer, roti'),
  ('nayi-thali-house', 4, 'lunch', 'Chole, rice, roti'),
  ('nayi-thali-house', 4, 'dinner', 'Aloo gobhi, dal, roti'),
  ('nayi-thali-house', 5, 'lunch', 'Dal, jeera rice, roti'),
  ('nayi-thali-house', 5, 'dinner', 'Sev tamatar, roti'),
  ('nayi-thali-house', 6, 'lunch', 'Veg pulao, raita'),
  ('nayi-thali-house', 6, 'dinner', 'Dal makhani, roti'),
  ('nayi-thali-house', 7, 'lunch', 'Special thali with kheer'),
  ('nayi-thali-house', 7, 'dinner', 'Khichdi, papad'),
  ('golden-ghee-kitchen', 1, 'lunch', 'Dal fry, rice, sabzi, 4 roti'),
  ('golden-ghee-kitchen', 1, 'dinner', 'Paneer, dal, roti'),
  ('golden-ghee-kitchen', 2, 'lunch', 'Rajma chawal, curd'),
  ('golden-ghee-kitchen', 2, 'dinner', 'Aloo jeera, dal, roti'),
  ('golden-ghee-kitchen', 3, 'lunch', 'Kadhi, rice, roti'),
  ('golden-ghee-kitchen', 3, 'dinner', 'Malai kofta, roti'),
  ('golden-ghee-kitchen', 4, 'lunch', 'Chole, rice, roti'),
  ('golden-ghee-kitchen', 4, 'dinner', 'Mix veg, dal, roti'),
  ('golden-ghee-kitchen', 5, 'lunch', 'Dal makhani, rice, roti'),
  ('golden-ghee-kitchen', 5, 'dinner', 'Shahi paneer, roti'),
  ('golden-ghee-kitchen', 6, 'lunch', 'Aloo paratha, curd'),
  ('golden-ghee-kitchen', 6, 'dinner', 'Veg pulao, raita'),
  ('golden-ghee-kitchen', 7, 'lunch', 'Special thali with sweet'),
  ('golden-ghee-kitchen', 7, 'dinner', 'Khichdi, ghee, papad'),
  ('dosa-dost-tiffins', 1, 'lunch', 'Idli, sambar, chutney'),
  ('dosa-dost-tiffins', 1, 'dinner', 'Masala dosa'),
  ('dosa-dost-tiffins', 3, 'lunch', 'Lemon rice, curd'),
  ('dosa-dost-tiffins', 3, 'dinner', 'Uttapam, sambar'),
  ('dosa-dost-tiffins', 4, 'lunch', 'Sambar rice, papad'),
  ('dosa-dost-tiffins', 4, 'dinner', 'Masala dosa'),
  ('dosa-dost-tiffins', 5, 'lunch', 'Curd rice, pickle'),
  ('dosa-dost-tiffins', 5, 'dinner', 'Rava dosa, chutney'),
  ('dosa-dost-tiffins', 6, 'lunch', 'Chicken or veg biryani'),
  ('dosa-dost-tiffins', 6, 'dinner', 'Idli, vada, sambar'),
  ('dosa-dost-tiffins', 7, 'lunch', 'South Indian thali'),
  ('dosa-dost-tiffins', 7, 'dinner', 'Plain dosa, sambar')
) as v (slug, weekday, meal, dishes)
join public.messes m on m.slug = v.slug;

insert into public.sponsorships (mess_id, starts_on, ends_on)
select id, current_date - 1, current_date + 365
from public.messes where slug = 'golden-ghee-kitchen';

-- Sample reviews have no student. The rating function counts each one as a
-- separate student, the same as when somebody deletes their account.

-- Reviews that are written out, with some owner replies.
create temporary table sample_review on commit drop as
select
  gen_random_uuid() as id,
  m.id as mess_id,
  (date_trunc('month', now() at time zone 'Asia/Kolkata')
    - v.months_ago * interval '1 month')::date as meal_month,
  v.*
from (values
  ('hungry-hathi-mess', 0, 2, 3, 4, 2,
    'Dal has become watery since the start of this month. The same sabzi came three days in a row. Quantity is still fine.',
    'Our main cook was on leave. A new cook has joined and the menu is back to normal.'),
  ('hungry-hathi-mess', 0, 3, 2, 4, 3,
    'Plates were not clean twice this week. Biryani on Saturday is still good.',
    null),
  ('hungry-hathi-mess', 1, 4, 3, 4, 4,
    'Good food for the price. It gets crowded after 1:30 pm.',
    null),
  ('udta-paratha-rasoi', 0, 5, 5, 4, 4,
    'Parathas now come hot and with less oil than before. Best breakfast near the college.',
    'Thank you! We changed the tawa and it made a difference.'),
  ('udta-paratha-rasoi', 0, 5, 4, 5, 4,
    null,
    null),
  ('udta-paratha-rasoi', 1, 4, 4, 4, 4,
    'Closed on Sunday, so plan for that. Tiffin came on time every day.',
    null),
  ('nayi-thali-house', 0, 4, 5, 3, 4,
    'New place and very clean. They could give one more roti.',
    null),
  ('nayi-thali-house', 0, 4, 4, 4, 4,
    null,
    null),
  ('nayi-thali-house', 1, 3, 4, 3, 4,
    'Simple home food, a little low on salt.',
    null),
  ('golden-ghee-kitchen', 0, 4, 5, 4, 4,
    'Costs more than others, but the kitchen is clean and the food is the same every month.',
    null),
  ('golden-ghee-kitchen', 1, 4, 4, 4, 3,
    'Tasty, but I wish they returned money for the days I went home.',
    'We move unused days to your next month. Please tell us before you travel.'),
  ('dosa-dost-tiffins', 0, 5, 5, 4, 5,
    'Crisp dosa every time. I waited two weeks for a place here and it was worth it.',
    null),
  ('dosa-dost-tiffins', 1, 5, 4, 4, 4,
    'Good change from roti sabzi. Closed on Tuesday.',
    null),
  ('sleepy-samosa-mess', 2, 4, 3, 4, 4,
    'Samosa and chole were the best part. They stopped serving in the last week.',
    null),
  ('sleepy-samosa-mess', 2, 4, 4, 4, 3,
    null,
    null)
) as v (slug, months_ago, taste, hygiene, quantity, value, body, reply)
join public.messes m on m.slug = v.slug;

insert into public.reviews (
  id, mess_id, meal_month, taste, hygiene, quantity, value, body, status,
  published_at
)
select id, mess_id, meal_month, taste, hygiene, quantity, value, body,
  'approved', now() - months_ago * interval '20 days'
from sample_review;

insert into public.owner_replies (review_id, body)
select id, reply from sample_review where reply is not null;

-- Ratings without text. For each month we say how many reviews there are and
-- what the average should be, and this spreads whole numbers to match it.
insert into public.reviews (
  mess_id, meal_month, taste, hygiene, quantity, value, status, published_at
)
select
  t.mess_id, t.meal_month,
  floor(t.taste * n / t.fill) - floor(t.taste * (n - 1) / t.fill),
  floor(t.hygiene * n / t.fill) - floor(t.hygiene * (n - 1) / t.fill),
  floor(t.quantity * n / t.fill) - floor(t.quantity * (n - 1) / t.fill),
  floor(t.value * n / t.fill) - floor(t.value * (n - 1) / t.fill),
  'approved', now() - interval '60 days' - t.months_ago * interval '20 days'
from (
  select
    m.id as mess_id,
    v.months_ago,
    (date_trunc('month', now() at time zone 'Asia/Kolkata')
      - v.months_ago * interval '1 month')::date as meal_month,
    v.total - count(s.id) as fill,
    -- The points still needed after the written reviews.
    round(v.total * v.taste) - coalesce(sum(s.taste), 0) as taste,
    round(v.total * v.hygiene) - coalesce(sum(s.hygiene), 0) as hygiene,
    round(v.total * v.quantity) - coalesce(sum(s.quantity), 0) as quantity,
    round(v.total * v.value) - coalesce(sum(s.value), 0) as value
  from (values
    ('hungry-hathi-mess', 3, 10, 3.8, 3.7, 4.5, 4.0),
    ('hungry-hathi-mess', 2, 14, 3.5, 3.4, 4.2, 3.7),
    ('hungry-hathi-mess', 1, 14, 3.4, 3.3, 4.1, 3.6),
    ('hungry-hathi-mess', 0, 13, 2.7, 2.6, 3.4, 2.9),
    ('udta-paratha-rasoi', 3, 10, 4.1, 3.8, 4.0, 3.7),
    ('udta-paratha-rasoi', 2, 12, 4.4, 4.1, 4.3, 4.0),
    ('udta-paratha-rasoi', 1, 12, 4.3, 4.0, 4.2, 3.9),
    ('udta-paratha-rasoi', 0, 12, 4.8, 4.5, 4.7, 4.4),
    ('golden-ghee-kitchen', 3, 10, 4.3, 4.4, 3.9, 3.8),
    ('golden-ghee-kitchen', 2, 9, 4.4, 4.5, 4.0, 3.9),
    ('golden-ghee-kitchen', 1, 9, 4.2, 4.3, 3.8, 3.7),
    ('golden-ghee-kitchen', 0, 10, 4.3, 4.4, 3.9, 3.8),
    ('dosa-dost-tiffins', 3, 10, 4.5, 4.3, 4.1, 4.3),
    ('dosa-dost-tiffins', 2, 12, 4.7, 4.5, 4.3, 4.5),
    ('dosa-dost-tiffins', 1, 20, 4.6, 4.4, 4.2, 4.4),
    ('dosa-dost-tiffins', 0, 20, 4.8, 4.6, 4.4, 4.6),
    ('sleepy-samosa-mess', 3, 10, 4.1, 3.6, 4.1, 3.8),
    ('sleepy-samosa-mess', 2, 12, 4.0, 3.5, 4.0, 3.7)
  ) as v (slug, months_ago, total, taste, hygiene, quantity, value)
  join public.messes m on m.slug = v.slug
  left join sample_review s
    on s.mess_id = m.id and s.months_ago = v.months_ago
  group by m.id, v.months_ago, v.total, v.taste, v.hygiene, v.quantity, v.value
) t
cross join lateral generate_series(1, t.fill) as n;

commit;
