# Product

<!-- impeccable:product-schema 1 -->

Facts below come from ROADMAP.md, which the owner wrote. Nothing here was invented.

## Platform

web

## Users

Students near a college who are choosing a mess (monthly food service), mostly on a phone, often outdoors. First college: ABES Engineering College, Ghaziabad, India. More colleges and cities come later. Secondary: the site admin, who checks reviews.

## Product Purpose

Students pay a mess for a full month, and then the food gets worse. CampusSaathi shows honest ratings from students who really paid, and compares this month with last month, so a student can decide before paying. It is free for students. Later, messes pay a fixed fee for a "Sponsored" label.

## Positioning

Ratings count only after proof of payment is checked, and every mess shows whether its food went up or down since last month.

## Operating Context

Students open shared links (often from WhatsApp), browse without login, filter, open a mess, and tap WhatsApp or Call. Connections can be slow. The site is read in sunlight.

## Capabilities and Constraints

- Version 1 is mess reviews only. "PG and flats" and "Flatmates" show as "Coming soon".
- Not in version 1: online payment, chat, mobile app, outside adverts, owner login, phone OTP.
- A mess with fewer than 5 different students shows "New: 3 reviews" in place of a rating.
- Monthly change shows only when both months have 5 or more students. 0.2 or more is "Up" or "Down"; less is "Steady".
- At most 2 Sponsored messes above the list, always labelled, each with 5+ students and a rating of 3.5+. Payment never changes the normal order.
- Say "Verified customer", never "Verified ABES student".
- Next.js App Router, TypeScript, Tailwind CSS. No UI component library.
- All pages read data through lib/data. The site name lives in lib/config.ts.

## Brand Commitments

- Name: CampusSaathi (a working name).
- Voice: simple English, friendly, with a little Hindi where natural.
- Owner's binding reference (26 December 2026): a modern, professional look in the class of Zomato, Blinkit and BigBasket. This replaced the earlier mint and teal look.

## Evidence on Hand

Only made-up sample messes exist (lib/data/sample-messes.ts), and they must be removed before launch. There are no real reviews, user counts, testimonials or student photos yet, so none may be claimed. Current food photos are openly licensed stock, credited in the footer.

## Product Principles

1. Show the monthly change next to the rating. It is what other sites do not tell you.
2. Say when there is not enough data. Never guess.
3. Money never moves the order.
4. Phone first, text first, fast on a slow connection.

## Accessibility & Inclusion

Body text 16px or larger, tap areas at least 44px, real labels, visible keyboard focus, alt text, and never meaning by colour alone.
