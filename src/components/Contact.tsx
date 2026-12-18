import { useRef, type ReactNode } from 'react';
import { motion, useScroll, useTransform, useReducedMotion } from 'motion/react';
import { CLINIC, EXPERIENCE, NAV, openWhatsApp, whatsappUrl } from '../data';
import { scrollToId } from '../smooth';
import { FadeUp, Label, Magnetic, Reveal } from './ui';

export function Marquee() {
  const t = ['Evening OPD', 'Monday — Saturday', '5:00 — 7:00 PM', 'Cherthala, Kerala'];
  return (
    <div className="overflow-hidden border-y border-ivory/10 bg-navy-2 py-8 text-ivory">
      <div className="animate-marquee flex w-max">
        {[0, 1].map((k) => (
          <div key={k} className="flex shrink-0 items-center" aria-hidden={k === 1}>
            {[...t, ...t].map((s, i) => (
              <span key={i} className="flex items-center font-serif text-5xl md:text-7xl">
                <span className={i % 2 ? 'outline-text italic' : ''}>{s}</span>
                <span className="mx-10 text-2xl text-gold">✦</span>
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export default function Contact() {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'start start'] });
  const scale = useTransform(scrollYProgress, [0, 1], reduce ? [1, 1] : [0.86, 1]);
  const radius = useTransform(scrollYProgress, [0, 1], reduce ? [0, 0] : [40, 0]);

  const mapsLink = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(CLINIC.mapQuery)}`;

  return (
    <section id="contact" ref={ref} className="bg-paper">
      <motion.div style={{ scale, borderRadius: radius }} className="grain relative origin-top overflow-hidden bg-ink text-ivory">
        <div className="pointer-events-none absolute -left-40 bottom-0 h-[36rem] w-[36rem] rounded-full bg-gold/10 blur-[120px]" />
        <div className="relative mx-auto max-w-[1400px] px-5 py-28 md:px-10 md:py-40">
          <Label n="04" light>Appointments</Label>
          <div className="mt-10 grid gap-16 lg:grid-cols-12 lg:items-end">
            <h2 className="font-serif text-[clamp(3.4rem,9vw,9rem)] leading-[.88] tracking-[-0.02em] lg:col-span-8">
              <Reveal>Let's keep your</Reveal>
              <Reveal delay={0.1} className="italic text-gold-soft">little one well.</Reveal>
            </h2>
            <FadeUp className="flex flex-col items-start gap-6 lg:col-span-4 lg:items-end">
              <Magnetic
                href={whatsappUrl()}
                className="grid h-44 w-44 place-items-center rounded-full bg-gold text-center text-sm font-semibold leading-snug text-ink transition-colors duration-500 hover:bg-ivory md:h-52 md:w-52"
              >
                <span>Book on<br /><span className="font-serif text-3xl italic">WhatsApp</span><br />↗</span>
              </Magnetic>
              <p className="max-w-xs text-sm text-ivory/55 lg:text-right">Send us a message with your child's details — we'll confirm your slot.</p>
            </FadeUp>
          </div>

          <div className="mt-24 grid border-t border-ivory/15 md:grid-cols-3">
            <Info k="Call" href={`tel:${CLINIC.phoneTel}`}>
              <span className="font-serif text-3xl">{CLINIC.phoneDisplay}</span>
            </Info>
            <Info k="Visit" href={mapsLink}>
              <span className="font-serif text-2xl leading-snug">{CLINIC.addressLines[0]},<br />{CLINIC.addressLines[1]}</span>
            </Info>
            <Info k="Hours">
              <span className="font-serif text-3xl">Mon–Sat · 5–7 PM</span>
              <span className="mt-2 block text-sm text-ivory/50">Sunday closed · Mornings at {EXPERIENCE.current.hospital}, 9:30 AM – 1 PM</span>
            </Info>
          </div>

          <p className="mt-10 text-xs text-ivory/35">For emergencies, please go to the nearest hospital immediately.</p>
        </div>
      </motion.div>
    </section>
  );
}

function Info({ k, href, children }: { k: string; href?: string; children: ReactNode }) {
  const inner = (
    <>
      <span className="eyebrow flex items-center justify-between text-ivory/45">
        {k} {href && <span className="text-base transition-transform duration-500 group-hover:rotate-45">↗</span>}
      </span>
      <span className="mt-6 block">{children}</span>
    </>
  );
  const cls = 'group block border-b border-ivory/15 py-10 md:border-b-0 md:border-r md:px-8 md:first:pl-0 md:last:border-r-0';
  return href ? (
    <a href={href} target={href.startsWith('http') ? '_blank' : undefined} rel="noopener noreferrer" className={`${cls} transition-colors hover:text-gold-soft`}>{inner}</a>
  ) : (
    <div className={cls}>{inner}</div>
  );
}

export function Footer() {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end end'] });
  const y = useTransform(scrollYProgress, [0, 1], reduce ? ['0%', '0%'] : ['-50%', '0%']);

  return (
    <footer ref={ref} className="overflow-hidden bg-paper pt-20 text-ink">
      <div className="mx-auto grid max-w-[1400px] gap-10 px-5 md:grid-cols-12 md:px-10">
        <div className="md:col-span-5">
          <p className="font-serif text-3xl">Paithal <span className="italic">Clinic</span></p>
          <p className="mt-3 max-w-sm text-sm leading-relaxed text-ink/55">
            Paediatric specialty clinic led by {CLINIC.doctor}, {CLINIC.credentials}. {CLINIC.addressLines.join(', ')}.
          </p>
        </div>
        <nav className="grid grid-cols-2 gap-3 text-sm md:col-span-4">
          {NAV.map((n) => (
            <button key={n.id} onClick={() => scrollToId(n.id)} className="w-fit text-ink/60 transition-colors hover:text-ink">{n.label}</button>
          ))}
        </nav>
        <div className="space-y-3 text-sm md:col-span-3">
          <a href={`tel:${CLINIC.phoneTel}`} className="block text-ink/60 hover:text-ink">{CLINIC.phoneDisplay}</a>
          <button onClick={openWhatsApp} className="block text-ink/60 hover:text-ink">WhatsApp ↗</button>
        </div>
      </div>
      <motion.p style={{ y }} aria-hidden className="mt-16 select-none whitespace-nowrap text-center font-serif text-[23vw] italic leading-[.78] tracking-[-0.03em] text-ink">
        Paithal
      </motion.p>
      <div className="border-t hairline">
        <div className="mx-auto flex max-w-[1400px] flex-col justify-between gap-2 px-5 py-6 text-xs text-ink/45 md:flex-row md:px-10">
          <p>© {new Date().getFullYear()} Paithal Clinic, Cherthala</p>
          <p>Reg. No. {CLINIC.regNo}</p>
        </div>
      </div>
    </footer>
  );
}
