# T40 Platform: page structure & development plan

Status legend: ✅ built (foundation preview) · ⬜ planned

All three interfaces live in one Next.js app and share one data store, so
an action in one shows up in the others. The "Connected moments" column is
what we will demo live to management.

---

## 1. Public website (`/`)

Audience: prospective members. Goal: show the premium experience and turn visitors into leads.

| Route | Page | Key sections | Connected moments |
|---|---|---|---|
| `/` ✅ (hero + amenities) | Home | Hero ("Accentuate your uniqueness"), stats strip, amenities, signature classes (Hybrid X, Sculpt Pilates), coaches teaser, membership teaser, Instagram-style gallery, partner offer (ASC), free-trial form, location map | Free-trial form → **Leads** in dashboard |
| `/about` ⬜ | About | Story, values (Premium quality · Close community · Unmatched experience), facility tour gallery, Nutrition Clinic | |
| `/classes` ⬜ | Classes & timetable | Weekly timetable with filters, class cards with intensity, "book a trial class" | Spots left come from real bookings in the store |
| `/trainers` ⬜ | Coaches | Team grid ("Meet the team behind every transformation"), coach profile drawer | Same trainer data as app & dashboard |
| `/membership` ⬜ | Membership | 3 plans, comparison table, FAQ, "join" CTA | Plans/prices edited once, shown everywhere |
| `/offers` ⬜ | Offers | Public offers (ASC partner deal, bring-a-friend) | Offers posted in dashboard appear here |
| `/contact` ⬜ | Contact | Address, hours, map, WhatsApp/call buttons, contact form | Contact form → **Leads** |

## 2. Member app (`/app`), mobile-first

Audience: existing members. Shown inside a phone frame on laptops, full screen on phones.
Logged in as the demo member **Nour Adel** (switchable during the pitch).

| Route | Screen | Key content | Connected moments |
|---|---|---|---|
| `/app` ✅ | Home | Greeting, digital membership card, streak & visits, next class, announcements, member offers | Announcements posted in dashboard appear here |
| `/app/classes` ⬜ | Book a class | Day picker, class list with spots left, book / cancel, waitlist state | Booking → **Classes** roster in dashboard |
| `/app/classes/[id]` ⬜ | Class detail | Description, coach, intensity, attendees count | |
| `/app/check-in` ⬜ | Check-in QR | Large QR pass + "Simulate scan" button | Check-in → **Live check-ins** in dashboard |
| `/app/progress` ⬜ | Progress | Weight / body-fat chart, InBody history, streak calendar, workout plan from coach | |
| `/app/workout` ⬜ | Workout plan | Coach-assigned plan (Day A/B/C), mark exercises done | |
| `/app/profile` ⬜ | Profile | Membership details & renewal, payment history, personal info, settings | Payments recorded in dashboard appear here |
| `/app/notifications` ⬜ | Notifications | Booking reminders, renewal warning, announcements | |

## 3. Management dashboard (`/admin`)

Audience: owner, manager, front desk. Desktop-first, works on tablet.

| Route | Page | Key content | Connected moments |
|---|---|---|---|
| `/admin` ✅ (KPIs + feeds) | Overview | KPIs (active members, check-ins today, revenue, classes), live check-in feed, new leads, expiring memberships, attendance chart | Everything updates live from the other two interfaces |
| `/admin/members` ⬜ | Members | Searchable table, status filters, add member | |
| `/admin/members/[id]` ⬜ | Member profile | Plan, visits, bookings, payments, notes, freeze / renew | |
| `/admin/check-ins` ⬜ | Check-ins | Live feed, manual check-in, hourly traffic chart | Receives app check-ins in real time |
| `/admin/classes` ⬜ | Classes & schedule | Weekly calendar, session rosters, capacity bars | Receives app bookings |
| `/admin/leads` ⬜ | Leads (CRM) | Kanban by status (new → contacted → trial → converted), convert to member | Receives website trial & contact forms |
| `/admin/payments` ⬜ | Payments | Transactions, record payment, revenue by plan & method | |
| `/admin/trainers` ⬜ | Trainers | Coach list, classes per coach, assigned members, ratings | |
| `/admin/marketing` ⬜ | Offers & announcements | Create offer / announcement | Publishes to website and app |
| `/admin/reports` ⬜ | Reports | Revenue trend, retention, peak hours, class popularity | |

Also built: `/design` ✅, the living design-system reference (not part of the client demo).

---

## Development plan (proposed order)

Each phase ends with something we can click through.

1. **Foundation** ✅ project, design system, shared data store, shells for all three interfaces.
2. **Website** Home (full), Classes, Coaches, Membership, Offers, Contact, About. Free-trial and contact forms write leads.
3. **Member app** Book a class, Check-in QR, Progress & workout plan, Profile, Notifications.
4. **Dashboard** Members (+ profile), Check-ins, Classes, Leads, Payments, Trainers, Offers & news, Reports.
5. **Connected demo polish** live cross-tab updates, toasts, empty/loading states, mobile QA, scripted 5-minute demo walkthrough, reset button check.
6. **Assets** swap placeholders for the real T40 logo, photos and videos from the client.

## Open questions for the client / you

- Real logo files (SVG/PNG) and photo/video assets we can use?
- Real membership plans and prices (current EGP values are placeholders).
- Real coach names, photos and bios beyond Coach Omar and Coach Farah.
- Opening hours, phone and WhatsApp number.
- Should the website be bilingual (English + Arabic, right-to-left)?
