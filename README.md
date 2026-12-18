# Paithal Clinic — website + appointment app

Paediatric clinic website and online booking system for **Paithal Clinic, Cherthala** (Dr. Neethu Mohan, MBBS, DNB Paediatrics).

React 19 · Vite · Tailwind v4 · Motion · Lenis · Express

## Current setup
All **Book** buttons open WhatsApp (+91 85472 25042) with a pre-filled appointment message. The site is fully static: `npm run build` → deploy `dist/` anywhere (Netlify, Vercel, GitHub Pages, Hostinger…).

The online booking system + admin dashboard below is **built but switched off**. To enable it later, put `<Booking />` back in `src/components/Contact.tsx` and run with `npm run server:start` on a Node host.

## What's inside (booking system — currently off)
| Part | URL | What it does |
|---|---|---|
| Website | `/` | Parallax new-gen site |
| Booking | `/#contact` | Parents pick a day + 10-min slot (Mon–Sat, 5–7 PM). Booked slots are blocked instantly. They get a reference (PC-XXXXXX) and can look up / cancel via **My booking**. |
| Admin | `/admin` | Password login. Today / upcoming / all views, stats, search, filter by status, confirm, mark seen / no-show / cancel, reschedule, private notes, one-tap call & WhatsApp reminder, CSV export, delete. Auto-refreshes every 30 s. |
| App | — | Installable PWA: on a phone open the site → *Add to Home Screen*. Admin can install `/admin` the same way. |

## Run locally
```bash
npm install
cp .env.example .env      # then set ADMIN_PASSWORD
npm run dev               # website only
npm run server:dev        # with booking API + /admin
```

## Deploy
Needs a Node host (not static hosting such as GitHub Pages), e.g. Render, Railway, a VPS, or Google Cloud Run.
```bash
npm install && npm run build
npm run server:start
```
Environment variables: `ADMIN_PASSWORD` (required), `PORT`, `DATA_DIR`.
Appointments are saved in `DATA_DIR/appointments.json` — put `DATA_DIR` on a **persistent disk** and back it up.

## Change clinic settings
- Contact details, services, images: `src/data.ts`
- Days, hours, slot length, how far ahead to book: `SCHEDULE` at the top of `server.ts`
