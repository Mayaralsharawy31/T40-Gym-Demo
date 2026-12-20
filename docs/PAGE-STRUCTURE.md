# T40 Platform: page structure & development plan

Status legend: ✅ built (foundation preview) · ⬜ planned · 🆕 added after review on 20 Dec 2026

All three interfaces live in one Next.js app and share one data store, so
an action in one shows up in the others. The "Connected moments" column is
what we will demo live to management.

**Decisions so far**
- English only for now. Arabic (right-to-left) can be added later if the client asks.
- Temporary branding until the official logo arrives (typeset `Logo`). Photos: illustrative stock gym photos from `public/images`, each labelled "Illustrative photo" and explained in the top strip as not showing T40's facility.
- Every unconfirmed business detail is labelled **DEMO DATA** on screen (see "Demo data policy" below).
- Phase 2 (20 Dec 2026): all public website pages built. Website forms feed the dashboard's Leads and Requests pages. Online payment is simulated (no gateway, no card details).

---

## 1. Public website (`/`)

Audience: prospective members. Goal: show the premium experience and turn visitors into leads and sign-ups.

| Route | Page | Key sections | Connected moments |
|---|---|---|---|
| `/` ✅ | Home | Hero ("Accentuate your uniqueness"), stats strip, amenities, signature classes (Hybrid X, Sculpt Pilates), coaches teaser, membership teaser, photo gallery, partner offer (ASC), free-trial CTA, location map | |
| `/about` ✅ | About | Story, values (Premium quality · Close community · Unmatched experience), facility tour gallery, Nutrition Clinic | |
| `/classes` ✅ | Classes & timetable | Weekly timetable with filters, class cards with intensity, "try this class free" | Spots left come from real bookings in the store |
| `/trainers` ✅ | Coaches | Team grid ("Meet the team behind every transformation"), coach profile drawer | Same trainer data as app & dashboard |
| `/membership` ✅ | Membership | Active packages, comparison table, FAQ, "Join online" CTA | Packages come from **Packages** in the dashboard |
| `/free-trial` 🆕 ✅ | Free trial booking | Pick interest (open gym / class / PT), date & time slot, contact details, confirmation screen | Creates a trial lead → **Leads** in dashboard |
| `/join` 🆕 ✅ | Online membership registration | 3 steps: choose package → personal details → start date & payment preference (pay at gym / online, simulated) → confirmation | Creates a registration → **Requests** in dashboard; approving it creates the member |
| `/offers` ✅ | Offers | Public offers (sample offers until T40 confirms real ones) | Offers posted in dashboard appear here |
| `/contact` ✅ | Contact | Address, hours, map, WhatsApp/call buttons, contact form | Contact form → **Leads** |

## 2. Member app (`/app`), mobile-first

Audience: existing members. Phone frame on laptops, full screen on phones.
Logged in as the demo member **Nour Adel** (switchable during the pitch).
Bottom tabs: Home · Book · Check in · Bookings · Profile.

| Route | Screen | Key content | Connected moments |
|---|---|---|---|
| `/app` ✅ | Home | Greeting, digital membership card, streak & visits, next class / PT session, announcements, offer highlight | Announcements posted in dashboard appear here |
| `/app/book` ⬜ | Book | Two tabs: **Classes** (day picker, spots left, book / cancel) and **Personal training** shortcut | Class booking → **Classes** roster in dashboard |
| `/app/personal-training` 🆕 ⬜ | Personal training booking | Choose coach, see price & PT credits left, pick slot, focus area, request → status (requested / confirmed) | Request → **Personal training** in dashboard; confirming it updates the app |
| `/app/bookings` 🆕 ⬜ | My bookings | **Upcoming** and **Previous** lists covering classes and PT, with status (booked, attended, no-show, cancelled), cancel upcoming | Cancelling frees the spot in the dashboard |
| `/app/check-in` ⬜ | Check-in QR | Large QR pass + "Simulate scan" button | Check-in → **Check-ins** in dashboard |
| `/app/membership` 🆕 ⬜ | Membership details | Package, start/end dates, days left, freeze days used, included benefits; **Renew** (choose package) and **Request freeze** (start date, days, reason); request history with status | Requests → **Requests** in dashboard; approval updates the card here |
| `/app/payments` 🆕 ⬜ | Payment history | Transactions with amount, method, status, receipt view | Payments recorded in dashboard appear here |
| `/app/offers` 🆕 ⬜ | Exclusive member offers | Members-only offers (sample offers until T40 confirms real ones), code / QR to redeem | Offers created in dashboard for "members" appear here |
| `/app/progress` ⬜ | Progress | Weight / body-fat chart, InBody history, streak calendar, coach workout plan | |
| `/app/profile` ⬜ | Profile | Personal info, links to Membership, Payments, Offers, Progress, Notifications, settings | |
| `/app/notifications` ⬜ | Notifications | Booking reminders, request approved/rejected, renewal warning, announcements | |

## 3. Management dashboard (`/admin`)

Audience: owner, manager, front desk, coaches, accountant. Desktop-first, works on tablet.
The menu shows only the pages the signed-in employee's role allows (built in the sidebar already).

| Route | Page | Key content | Connected moments |
|---|---|---|---|
| `/admin` ✅ (KPIs + feeds) | Overview | KPIs, live check-in feed, new leads, pending requests, expiring memberships, attendance chart | Everything updates live from the other two interfaces |
| `/admin/members` ⬜ | Members | Searchable table, status filters, add member | |
| `/admin/members/[id]` ⬜ | Member profile | Package, visits, class & PT bookings, payments, requests, notes, renew / freeze manually | |
| `/admin/requests` 🆕 ✅ | Requests | Tabs: **Renewals**, **Freezes**, **Online registrations**. Approve / reject with one click | Receives app renewal/freeze requests and website sign-ups; approval updates the member in the app |
| `/admin/check-ins` ⬜ | Check-ins | Live feed, manual check-in, hourly traffic chart | Receives app check-ins in real time |
| `/admin/classes` ⬜ | Classes & schedule | Weekly calendar, session rosters, capacity bars | Receives app bookings |
| `/admin/personal-training` 🆕 ⬜ | Personal training | Calendar by coach, incoming requests (confirm / decline), completed sessions, PT revenue | Receives app PT requests |
| `/admin/leads` ✅ | Leads (CRM) | Kanban by status (new → contacted → trial booked → converted), trial date, convert to member | Receives website trial & contact forms |
| `/admin/payments` ⬜ | Payments | Transactions, record payment, revenue by package & method | |
| `/admin/packages` 🆕 ⬜ | Membership packages | List of packages, create / edit (name, price, duration, features, freeze days, PT sessions), show/hide on website, members per package | Changes appear on the website pricing and the app renewal options |
| `/admin/trainers` ⬜ | Trainers | Coach list, classes & PT per coach, assigned members, ratings | |
| `/admin/marketing` ⬜ | Offers & news | Create offer (public or members-only) / announcement | Publishes to website and app |
| `/admin/reports` ⬜ | Reports | Revenue trend, retention, peak hours, class popularity, PT utilisation | |
| `/admin/staff` 🆕 ⬜ | Staff, roles & permissions | Employee list (add / deactivate), roles (Owner, Gym Manager, Front Desk, Coach, Accountant), permission matrix with toggles, **"View dashboard as…"** switcher | Switching role hides/shows menu items and actions immediately |

Also built: `/design` ✅, the design-system reference (not part of the client demo).

---

## Demo data policy

- Confirmed from @t40_gym Instagram: name, tagline, motto, address, map link, 13.8K community,
  Hybrid X (Sun/Tue/Thu 5 PM, sample coaches), Sculpt Pilates, Open Gym, Nutrition Clinic. Real discounts and partner deals (e.g. Nutrition Clinic member discount,
  sporting club partner offer) are intentionally NOT shown until Mayar approves; all offers are samples.
- Everything else is placeholder and flagged in code with `demo: true` (or `gym.demoFields`),
  and on screen with the amber **DEMO DATA** tag: package prices, coach details, other classes and times,
  phone, email, hours, extra stats, staff names.
- A strip at the top of the website and dashboard explains the tag and states that photos are illustrative. Every photo carries an "Illustrative photo" label until replaced by official T40 photos (`<DemoPhoto official />`).
- Members, bookings, payments and leads are obviously fictional sample records for the demo.

## Development plan (proposed order)

Each phase ends with something we can click through.

1. **Foundation** ✅ project, design system, shared data store, shells, data model for all features above.
2. **Visual design approval** ⏸ waiting for your review of the current screens.
3. **Website** Home (full), Free trial, Join online, Membership, Classes, Coaches, Offers, Contact, About.
4. **Member app** Book (classes + PT), My bookings, Check-in, Membership (renew / freeze), Payments, Member offers, Progress, Profile, Notifications.
5. **Dashboard** Requests, Members (+ profile), Check-ins, Classes, Personal training, Leads, Payments, Packages, Staff & roles, Trainers, Offers & news, Reports.
6. **Connected demo polish** live cross-tab updates, toasts, empty/loading states, mobile QA, scripted 5-minute demo walkthrough.
7. **Assets** swap placeholders for the official T40 logo, photos and confirmed business details.

## Still needed from the client

- Official logo files (SVG/PNG), photos and videos.
- Real packages and prices, freeze rules, PT pricing.
- All coach names, roles, photos and bios (sample data until T40 provides its team).
- Opening hours, phone and WhatsApp number.
