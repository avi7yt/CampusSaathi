# CampusSaathi roadmap

This is the full plan, saved exactly as written. Progress is at the end.

You are my senior full-stack developer and patient teacher. I am a college student building my first real website in VS Code. Build it with me, one phase at a time, using the full roadmap below.

# HOW TO WORK WITH ME

1. First, look at the folder that is open. If a Next.js project already exists, use it and never recreate it. If the folder is empty, tell me the exact command to create one.
2. Read AGENTS.md if it exists, and the Next.js docs inside node_modules/next/dist/docs before writing Next.js code. Trust those over your memory.
3. Save this whole prompt as ROADMAP.md in the project. Add a "Progress" checklist at the end of that file and tick each phase when it passes.
4. Do ONLY ONE PHASE at a time. After each phase, stop and give me: what you built, which files changed, how I can check it myself, and what I must do by hand. Then wait until I say "next".
5. Before you say a phase is done, run `npm run lint` and `npm run build`, and fix every error. Show me honestly if something still fails.
6. Explain new ideas in simple English, in one or two sentences.
7. Do not add features, pages or packages that are not in this roadmap without asking me.
8. Never print, commit or hard-code a secret key. Keep keys in .env.local, make sure Git ignores it, and keep a .env.example with empty values.
9. Suggest a Git commit message at the end of each phase.
10. If something is unclear, choose the simplest safe option, tell me what you chose, and continue.

# THE PRODUCT

Name: CampusSaathi. This is a working name, so keep it in one file (lib/config.ts) and use it from there everywhere.

CampusSaathi helps students near a college find a mess (monthly food service), a PG or flat, and a flatmate. We start near ABES Engineering College, Ghaziabad, India, and add more colleges and cities later.

The problem: students pay a mess for a full month, and then the food gets worse. The website shows honest ratings from students who really paid, and compares this month with last month.

VERSION 1 IS MESS REVIEWS ONLY. The home page shows "PG and flats" and "Flatmates" as "Coming soon", and tapping one explains what it will do. Do not build those two now.

Do not build in version 1: online payment, chat, a mobile app, adverts from other companies, owner login, or phone number OTP.

Students use it free. Later, messes pay a fixed fee for a "Sponsored" label.

# TECHNOLOGY

- Next.js (App Router) with TypeScript, and Tailwind CSS
- Supabase for the database, Google login and photo storage, with @supabase/supabase-js and @supabase/ssr
- Zod for checking form data
- Vercel for hosting
- npm as the package manager, and no UI component library

Current Next.js rules that older tutorials get wrong:
- `params`, `searchParams`, `cookies()` and `headers()` are async, so await them.
- The file is `proxy.ts` with a function named `proxy`, not `middleware.ts`.
- `next lint` was removed. Use the ESLint command in package.json.
- Set `cacheComponents: false` in next.config.ts for now, to keep data loading simple.

Current Supabase rules:
- Use NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY.
- Use createBrowserClient in the browser and createServerClient on the server. Make a new server client for each request.
- On the server, check the user with `supabase.auth.getClaims()`. Never trust `getSession()` for permission checks.
- Never cache a page that depends on who is logged in.

# DESIGN

Phone first (360px wide), then laptop. Clean, friendly and easy to read in sunlight.

If the file reference/sample.html exists, match its look and page flow. Do not copy its code.

Colours, set once as CSS variables:
- Background, light mint: #dcf2ea
- Cards: #ffffff
- Main text: #12302e
- Soft text: #4a6562
- Borders: #bfddd4
- Teal for buttons and selected items: #0b716c, with white text
- Star yellow: #f0ae1f
- Rating went down: text #b2341f on #fdeae4
- Rating went up: text #17713f on #e2f6e9

Fonts from next/font/google: "Baloo 2" (600, 700) for headings and "Mukta" (400, 500, 700) for everything else.

Rules:
- Body text 16px or larger. Buttons and tap areas at least 44px tall.
- Mess cards: photo, name, rating, review count, monthly change, price, distance, veg or non-veg, tiffin.
- On a phone, a card is one row with the photo on the left. On a laptop, use a 3-column grid with the photo on top.
- On a phone, WhatsApp and Call buttons stay fixed at the bottom of the mess page.
- Use real labels, visible keyboard focus and alt text. Never show meaning by colour alone, so write "Up" or "Down" too.
- Until real photos exist, show a simple food illustration marked "Student photos go here".
- Every page needs a loading state, an empty state, an error state with a retry button, and a "not found" page.

# PAGES IN VERSION 1

1. `/` Home: college name, three parts (Mess, PG and flats, Flatmates), headline "See the real mess rating before you pay", search, quick filters, "Food got better this month", "Food got worse this month", and how ratings stay honest.
2. `/messes` List: search by mess name or dish; filters for pure veg, non-veg available, tiffin delivery, under 1 km, maximum price and saved; sort by nearest, highest rated or lowest price. Keep filters in the URL so a filtered list can be shared. If nothing matches, show "Clear filters".
3. `/messes/[slug]` Mess page: photo, name, rating, monthly change with a 4-month bar chart, separate scores for taste, hygiene, quantity and value, price plans, refund rule, weekly menu by day, closed days, reviews, owner replies, WhatsApp, Call, Save, and "Price is different? Tell us".
4. `/review` and `/review?mess=slug` Review form, with the heading "Aaj ka khana kaisa tha?".
5. `/login` and `/account`: Google login, my reviews with their status, saved messes, delete my account.
6. `/how-ratings-work`: the honesty rules in simple words.
7. `/privacy` and `/terms`: clear drafts marked "Draft, needs legal review".
8. `/admin`: only for admins. Review queue, messes, price reports, alerts and enquiry counts.

# USER FLOWS

Find a mess: open a shared link, browse without login, filter, open a mess, tap WhatsApp or Call, log in with Google once, return to the same mess, then WhatsApp opens with a ready message. Save the tap as an enquiry.

WhatsApp message: "Hello, I found {mess name} on CampusSaathi. I study at ABES. Can I try one meal before joining?" Build the link with encodeURIComponent.

Write a review: choose the mess, choose the month they ate there (this month or the last two), rate taste, hygiene, quantity and value from 1 to 5, optional text up to 400 characters, upload proof (payment screenshot, mess card or receipt), and send. Tell students to hide bank details first. The review shows as "Being checked" to that student only, until an admin approves it.

Rate again: a student may rate the same mess once a week. If their proof for that month is already approved and they write no text, the rating is approved automatically. New text always goes to the queue. A new month needs new proof.

Admin check: open the oldest review, see the proof image, then approve it, or reject it with a reason. The student can fix a rejected review once.

# RATING RULES. FOLLOW THESE EXACTLY.

- Only approved reviews with approved proof count.
- The four scores of one review are averaged to give that review's score.
- One student has one voice: within each period, average each student's own reviews first, and then average across students.
- The main rating uses this calendar month and the two before it (India time), based on the month the student ate there. The review count shown beside it is the approved reviews in the same period.
- If fewer than 5 different students are in that period, show "New: 3 reviews" in place of stars.
- Show monthly change only if both this month and last month have at least 5 different students. A change of 0.2 or more is "Up" or "Down". Anything smaller is "Steady". If it cannot be shown, say "Monthly change appears after 5 students rate in each month".
- Show at most 2 Sponsored messes above the normal list, always with the label "Sponsored". Never show the same mess twice, and never change the normal order because of payment.
- A mess can be Sponsored only with 5 or more students and a rating of 3.5 or higher. If it drops below that, stop showing it as Sponsored automatically.
- Nobody can edit a student's review. An owner can have one reply, which an admin types in for now. Admins can remove a review only for a published rule, and the reason is saved.
- Never show the reviewer's name, email or ID. Show "Verified customer" and the month. Do not write "Verified ABES student", because version 1 checks payment and not college ID.

# DATABASE

Write everything as SQL migration files in supabase/migrations. Use uuid keys, created_at, foreign keys, check limits and indexes.

- cities: name
- colleges: city_id, name, short_name
- messes: college_id, name, slug (unique), area, distance_km, is_veg_only, has_tiffin, monthly_price, weekly_price, trial_price, refund_rule, closed_days, photo_path, status (draft, active, full, closed), price_confirmed (boolean), last_confirmed_at
- mess_contacts: mess_id, phone, whatsapp. Private.
- menu_items: mess_id, weekday, meal, dishes
- profiles: user_id, is_adult_confirmed, created_at. Private.
- admins: user_id. Added only by me in the Supabase dashboard.
- proofs: user_id, mess_id, meal_month, file_path, status, checked_by, checked_at, reject_reason. Private.
- reviews: mess_id, meal_month, taste, hygiene, quantity, value, body, status (pending, approved, rejected, removed), is_edited, published_at. This table must not contain the user ID.
- review_authors: review_id, user_id, mess_id, proof_id, week_start, fix_used, with one row per user, mess and week. Private.
- owner_replies: review_id (unique), body
- saved_messes: user_id, mess_id
- enquiries: user_id, mess_id, channel (whatsapp, call)
- price_reports: user_id, mess_id, reported_price, status, with one open report per user and mess
- sponsorships: mess_id, starts_on, ends_on
- admin_log: admin_id, action, target, reason

Security:
- Turn on Row Level Security for EVERY table, with no exceptions.
- The public can read only active, full or closed messes, their menus, approved reviews and owner replies.
- A user can read only their own private rows. No user can approve their own review, change a status, or make themselves an admin.
- Submit reviews through one database function that takes the user from auth.uid(), checks every rule, and writes all rows together. Calling it twice must not create two reviews.
- Give out contact numbers only through a function that needs login, saves the enquiry and allows 20 different messes a day per user.
- Calculate ratings in a database function that returns only totals and averages, never user IDs.
- For every "security definer" function, set an empty search_path, check permissions inside it, and remove execute rights from roles that do not need it.
- Storage: a private "proofs" bucket where a user can upload only inside a folder named with their own user ID, images only, 5 MB maximum. Admins see a proof through a signed link that lasts 60 seconds. A separate public "mess-photos" bucket allows uploads by admins only.
- Check admin rights on the server for every admin page and every admin action, not only by hiding buttons.

# EDGE CASES TO HANDLE

- Submit tapped twice: only one review is saved.
- Login in the middle of a review: keep the ratings and text, and return to the form. The student may need to choose the photo again, so say so.
- After login, return only to a page on our own site.
- Instagram's or another app's built-in browser, where Google login can fail: show "Open in Chrome" with a copy-link button.
- User is under 18: they can browse, but an account needs a tick to confirm they are 18 or older.
- Wrong file type or over 5 MB: explain it before uploading.
- Same proof image used twice: compare a file hash, hold the review and alert the admin.
- More than 5 reviews for one mess in one day: alert the admin.
- Price reported by 2 different users: hide the price and show "Price being checked" until an admin confirms it.
- Mess is full or closed: show a label, move it to the end of the list and keep its reviews.
- Not enough reviews this month: show the date of the last review, not a false change.
- Old or wrong link: a helpful "not found" page with a button to all messes.
- Slow internet: small images, text first, and buttons that show "Sending" and cannot be tapped again.
- Text typed by users is always shown as plain text, never as HTML.
- Account deleted: remove the profile, proofs, saved messes and the link to reviews. Tell the user before deleting that their anonymous reviews stay. Keep those reviews counted, each as one separate student.
- No reviews yet, no saved messes, empty admin queue: a friendly message with the next step.

# ROADMAP

PHASE 0: Setup. Check Node.js is 20.9 or newer. Get the project running, start Git, clean the starter page, and add colours, fonts and lib/config.ts.
Done when: a blank mint page with the name CampusSaathi opens on localhost:3000.

PHASE 1: Design pieces and made-up data. Build the header, footer, button, chip, mess card, rating, monthly change and dialog. Create 6 clearly fictional messes in one data file, with one falling, one rising, one new with 3 reviews and one Sponsored. Read data only through functions in lib/data, so I can switch to Supabase later without changing pages.
Done when: all pieces look right at 360px and 1280px.

PHASE 2: Home and mess list. Search, filters, sorting, shareable URLs, empty state and Coming soon messages.
Done when: a filtered link opened in a new tab shows the same results.

PHASE 3: Mess page. Everything listed for page 3, with made-up data.
Done when: the falling, new and closed cases all show correctly.

PHASE 4: Review form with checks, still not saving to a database. Write the rating rules as small tested functions using Vitest.
Done when: tests cover fewer than 5 students, one student rating many times, no last month, and changes of exactly 0.2.

PHASE 5: Supabase. Guide me click by click to create the project. Add the migrations, security rules, seed data and lib/data queries.
Done when: the site reads from Supabase, the database gives the same ratings as the tests, and a logged-out visitor cannot read any private table.

PHASE 6: Google login and account. Guide me click by click through Google Cloud and Supabase settings, including redirect addresses for localhost and the live site.
Done when: login returns me to the page I came from, and one user cannot see another user's data.

PHASE 7: Real reviews, proof upload, saved messes, contact buttons and price reports.
Done when: a review is saved once, stays hidden from others, and appears publicly only after approval.

PHASE 8: Admin panel. Review queue, add and edit messes, contacts, menus, photos, replies, sponsorship dates, price reports, alerts and admin log.
Done when: I can run the whole site without opening the database, and a normal user gets "not found" at /admin.

PHASE 9: Quality check. Go through every edge case above and give me a pass or fail table. Test keyboard use, 360px width, slow internet and link previews for WhatsApp. Try to break the security rules as a logged-out visitor, a normal user and an admin.
Done when: every row passes, or I have agreed to leave it.

PHASE 10: Launch. Guide me through GitHub and Vercel, environment variables, live redirect addresses and database backup. Remove all made-up messes and reviews first, because the live site must never show fake reviews. Tell me to check the current limits of the free plans, and whether they allow commercial use, before I charge any mess.
Done when: the live link works on my phone and a friend can send a real review.

LATER, only when I ask:
- Version 2: PG and flat listings, compare up to 3, owner login and paid promotion.
- Version 3: Flatmates, with both people agreeing before phone numbers are shared, plus block and report.
- Version 4: mess payments through the site with refunds for unused days, then more cities.

# START NOW

Look at my project folder, tell me in a few lines what you found, then do PHASE 0 only and stop.

# Progress

- [x] Phase 0: Setup
- [x] Phase 1: Design pieces and made-up data
- [ ] Phase 2: Home and mess list (built, the "saved" filter came with Phase 7, waiting for your check)
- [ ] Phase 3: Mess page (built, waiting for your check)
- [ ] Phase 4: Review form with checks, still not saving to a database (built, waiting for your check)
- [ ] Phase 5: Supabase (built and connected, waiting for your check)
- [x] Phase 6: Google login and account
- [ ] Phase 7: Real reviews, proof upload, saved messes, contact buttons and price reports (code built and tested, waiting for the database update)
- [ ] Phase 8: Admin panel
- [ ] Phase 9: Quality check
- [ ] Phase 10: Launch

Design change, 26 December 2026: the colours and fonts in the DESIGN section above were replaced. Follow DESIGN.md instead. The other design rules still apply.

Database change, 26 December 2026: `messes` has two extra columns. `known_dishes` is for the cards and the dish search, and `photo_alt` says what is in the photo for people who cannot see it.
