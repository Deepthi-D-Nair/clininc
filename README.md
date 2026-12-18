# Paithal Clinic — website

Paediatric clinic website for **Paithal Clinic, Cherthala** (Dr. Neethu Mohan, MBBS, DNB Paediatrics).

Built with React 19, Vite, Tailwind CSS v4, Motion and Lenis smooth scrolling.

## Design
- Layered parallax hero (scroll + mouse depth), word-by-word headline reveal
- Scroll-linked text highlight in "Who we are"
- Sticky doctor portrait with inner image parallax
- Pinned horizontal-scroll services rail on desktop (stacked cards on mobile)
- Kinetic "Evening OPD" type band, parallax footer wordmark
- Appointment form opens WhatsApp with the details pre-filled
- Respects `prefers-reduced-motion`

## Run locally
```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # output in dist/
```

## Edit content
All clinic details (phone, address, hours, services, qualifications, images) live in `src/data.ts`.
