# T40 Platform: architecture

One Next.js (App Router) project serves all three interfaces. There is no backend:
a small client-side store persisted in `localStorage` plays the role of the database.

```
src/
├─ app/
│  ├─ layout.tsx            Root: fonts, global CSS, floating Demo switcher
│  ├─ globals.css           Design tokens (Tailwind v4 @theme) + utilities
│  ├─ (site)/               PUBLIC WEBSITE  → "/", "/classes", ...
│  │  ├─ layout.tsx         Header + footer
│  │  └─ page.tsx           Home
│  ├─ app/                  MEMBER APP      → "/app/..."
│  │  ├─ layout.tsx         Phone frame on desktop, full screen on mobile
│  │  ├─ AppTabBar.tsx      Bottom tab bar
│  │  └─ page.tsx           Home
│  ├─ admin/                DASHBOARD       → "/admin/..."
│  │  ├─ layout.tsx         Sidebar shell
│  │  ├─ AdminSidebar.tsx
│  │  └─ page.tsx           Overview
│  └─ design/page.tsx       Design system reference
├─ components/
│  ├─ ui/                   Shared primitives: Button, Card, Badge, Input, Avatar,
│  │                        StatCard, SectionHeading, Skeleton, Icon
│  ├─ brand/Logo.tsx        T40 wordmark
│  └─ shared/
│     ├─ DemoSwitcher.tsx   Presenter bar: jump between interfaces, reset data
│     ├─ DemoTag.tsx        "DEMO DATA" tag + notice strip for unconfirmed info
│     └─ DemoPhoto.tsx      Photo slot: illustrative stock photo with label, or placeholder
├─ config/navigation.ts     Every route of all three interfaces (built / planned)
├─ data/
│  ├─ gym.ts                Static catalog: gym info, plans, trainers, classes, timetable
│  └─ seed.ts               Generates the initial demo state relative to "today"
├─ lib/
│  ├─ store/demo-store.ts   localStorage store + useDemoState() hook + resetDemo()
│  ├─ store/actions.ts      All writes: bookings, check-ins, leads, trial, online registration,
│  │                        renewal/freeze requests, PT bookings, packages, staff & roles
│  ├─ store/selectors.ts    Pure read helpers (spots left, revenue, expiring...)
│  └─ utils.ts              cn(), formatEGP(), date helpers
└─ types/index.ts           Shared domain types
```

Future interface-specific components go in `src/components/site`, `src/components/app`
and `src/components/admin`.

## Data flow

```
 Website form ──submitLead()──┐
 App booking ──bookSession()──┼──► demo-store ──► localStorage ("t40-demo-state")
 App QR      ──checkIn()──────┤        │
 Dashboard   ──addMember()... ┘        └──► every component using useDemoState()
                                            (+ other open tabs via the storage event)
```

- **Static data** (plans, trainers, classes) is imported directly from `src/data/gym.ts`.
- **Dynamic data** (packages, members, class & PT bookings, check-ins, payments, leads,
  registrations, renewal/freeze requests, staff, roles, offers, announcements)
  lives in the store. Read with `useDemoState()` + selectors, write with `actions.ts`.
- Seed dates are relative to the current day, so the demo never looks stale.
- `useDemoState()` returns `null` during server render; pages show a `Skeleton` for that first frame.
- Bump `DEMO_STATE_VERSION` in `seed.ts` whenever the data shape changes; old saved data is then replaced.

## Design system

- Tokens are defined once in `src/app/globals.css` and become Tailwind classes:
  `bg-ink-900`, `text-steel-300`, `bg-blue-500`, `border-line`, `font-display`, `rounded-card`, `shadow-glow`.
- Type: **Barlow Condensed** (bold, uppercase) for headlines, echoing the gym's posters;
  **Inter** for body text.
- Palette: black/charcoal neutrals (`ink-*`), steel greys, bone white, T40 blue
  (`blue-500` electric, `blue-300` ice glow) and a sparing warm `amber-400` (LED strip lighting).
- Helpers: `.text-display`, `.text-eyebrow`, `.bg-industrial`, `.led-line`, `.text-glow`.
- Icons: `lucide-react`. Import directly in components; use `<Icon name="..."/>` only for
  icon names stored in data files.

## Permissions

Roles hold a list of `Permission`s (`src/types/index.ts`). `hasPermission(state, "...")` in
`selectors.ts` checks the signed-in employee (`state.currentEmployeeId`). Each dashboard menu
item declares the permission it needs in `config/navigation.ts`.

## Demo data

Placeholder content is flagged with `demo: true` in `src/data/gym.ts` (and `gym.demoFields`).
Any screen showing such a value must render `<DemoTag />` next to it.

## Photos

Illustrative stock photos live in `public/images` and are linked from data (`GymClass.image`,
`Trainer.photo`). Always render them through `<DemoPhoto src=... />` so the "Illustrative photo"
label shows. When official T40 photos arrive, add them and pass `official`.
