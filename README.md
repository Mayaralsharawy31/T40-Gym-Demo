# T40 Gym & Fitness Arena: interactive demo

A presentation demo for T40 management: public website, mobile member app and
management dashboard in one Next.js project, sharing branding, components and mock data.

## Run it

```bash
npm install
npm run dev -- -p 3040
```

Then open:

| Interface | URL |
|---|---|
| Website | http://localhost:3040 |
| Member app | http://localhost:3040/app |
| Dashboard | http://localhost:3040/admin |
| Design system | http://localhost:3040/design |

Use the floating **Demo** button to switch between interfaces or reset the demo data.
Tip: open the member app and the dashboard in two windows side by side; changes in one appear in the other.

## Stack

Next.js 16 (App Router) · React 19 · TypeScript · Tailwind CSS v4 · lucide-react · localStorage (no backend)

## Docs

- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md): folders, data flow, design tokens
- [docs/PAGE-STRUCTURE.md](docs/PAGE-STRUCTURE.md): every page of the three interfaces and the build plan
