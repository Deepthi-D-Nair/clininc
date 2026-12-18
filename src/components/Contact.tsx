import { useRef, useState, type FormEvent } from 'react';
import { motion, useScroll, useTransform, useReducedMotion } from 'motion/react';
import { Phone, MapPin, Clock, MessageCircle, Send, ArrowUpRight, Hospital } from 'lucide-react';
import { CLINIC, EXPERIENCE, NAV } from '../data';
import { scrollToId } from '../smooth';

export function HoursBand() {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const x1 = useTransform(scrollYProgress, [0, 1], reduce ? ['0%', '0%'] : ['10%', '-25%']);
  const x2 = useTransform(scrollYProgress, [0, 1], reduce ? ['0%', '0%'] : ['-25%', '5%']);
  const r = useTransform(scrollYProgress, [0, 1], reduce ? [0, 0] : [-20, 60]);

  return (
    <section ref={ref} className="relative overflow-hidden bg-cream py-24 md:py-32">
      <motion.p style={{ x: x1 }} className="whitespace-nowrap font-serif text-[16vw] font-semibold italic leading-none tracking-[-0.04em] text-primary">
        Evening OPD · {CLINIC.hoursShort} ·
      </motion.p>
      <motion.p style={{ x: x2, ['--stroke' as string]: '#ff8a5c' }} className="text-outline whitespace-nowrap font-serif text-[16vw] font-semibold leading-none tracking-[-0.04em]">
        Monday to Saturday ·
      </motion.p>

      <div className="relative mx-auto mt-14 grid max-w-6xl gap-5 px-5 md:grid-cols-3 md:px-8">
        <motion.div style={{ rotate: r }} className="pointer-events-none absolute -top-24 right-10 hidden text-7xl md:block" aria-hidden>
          🎈
        </motion.div>
        {[
          { icon: Clock, title: 'Paithal Clinic', lines: [CLINIC.hours, CLINIC.closed], bg: 'bg-sky' },
          { icon: Hospital, title: EXPERIENCE.current.hospital, lines: [EXPERIENCE.current.hours, EXPERIENCE.current.role], bg: 'bg-mint' },
          { icon: Phone, title: 'Call ahead', lines: [CLINIC.phoneDisplay, 'Tap to call the clinic'], bg: 'bg-butter', href: `tel:${CLINIC.phoneTel}` },
        ].map((c, i) => {
          const Inner = (
            <>
              <c.icon className="text-primary" size={26} />
              <p className="mt-8 font-serif text-2xl font-semibold text-primary">{c.title}</p>
              {c.lines.map((l) => (
                <p key={l} className="mt-1 text-base font-medium text-primary/70">{l}</p>
              ))}
            </>
          );
          return (
            <motion.div
              key={c.title}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1, duration: 0.6 }}
              className={`rounded-[32px] p-8 ${c.bg}`}
            >
              {c.href ? <a href={c.href} className="block">{Inner}</a> : Inner}
            </motion.div>
          );
        })}
      </div>
    </section>
  );
}

export default function Contact() {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [child, setChild] = useState('');
  const [msg, setMsg] = useState('');

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const text = [
      `Hello ${CLINIC.name}, I'd like to book an appointment with ${CLINIC.doctor}.`,
      `Name: ${name}`,
      `Phone: ${phone}`,
      child && `Child's age: ${child}`,
      msg && `Concern: ${msg}`,
    ]
      .filter(Boolean)
      .join('\n');
    window.open(`https://wa.me/${CLINIC.whatsapp}?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
  };

  const field =
    'w-full rounded-2xl bg-white/[.06] px-5 py-4 text-base text-white outline-none ring-1 ring-white/10 transition placeholder:text-white/35 focus:bg-white/10 focus:ring-2 focus:ring-butter';

  return (
    <section id="contact" className="relative overflow-hidden bg-ink py-24 text-white md:py-32">
      <div className="pointer-events-none absolute -left-40 top-0 h-[30rem] w-[30rem] rounded-full bg-sky-deep/20 blur-3xl" />
      <div className="pointer-events-none absolute -right-40 bottom-0 h-[30rem] w-[30rem] rounded-full bg-peach-deep/20 blur-3xl" />

      <div className="relative mx-auto grid max-w-7xl gap-14 px-5 md:px-8 lg:grid-cols-2">
        <div>
          <span className="text-xs font-bold uppercase tracking-[.25em] text-butter">Get in touch</span>
          <h2 className="mt-5 font-serif text-[clamp(2.75rem,6vw,5rem)] font-semibold leading-[.98] tracking-[-0.03em]">
            Let's keep your <span className="italic text-peach-deep">little one</span> healthy.
          </h2>

          <div className="mt-12 space-y-4">
            <a href={`tel:${CLINIC.phoneTel}`} className="group flex items-center gap-5 rounded-3xl bg-white/[.05] p-5 ring-1 ring-white/10 transition hover:bg-white/10">
              <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-sky text-primary"><Phone size={24} /></span>
              <span>
                <span className="block text-xs font-bold uppercase tracking-[.2em] text-white/50">Call us</span>
                <span className="mt-1 block text-xl font-bold">{CLINIC.phoneDisplay}</span>
              </span>
              <ArrowUpRight className="ml-auto text-white/40 transition group-hover:rotate-45 group-hover:text-white" />
            </a>
            <a
              href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(CLINIC.mapQuery)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-center gap-5 rounded-3xl bg-white/[.05] p-5 ring-1 ring-white/10 transition hover:bg-white/10"
            >
              <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-peach text-primary"><MapPin size={24} /></span>
              <span>
                <span className="block text-xs font-bold uppercase tracking-[.2em] text-white/50">Visit us</span>
                <span className="mt-1 block text-lg font-bold leading-snug">
                  {CLINIC.addressLines[0]}
                  <br />
                  {CLINIC.addressLines[1]}
                </span>
              </span>
              <ArrowUpRight className="ml-auto shrink-0 text-white/40 transition group-hover:rotate-45 group-hover:text-white" />
            </a>
            <div className="flex items-center gap-5 rounded-3xl bg-white/[.05] p-5 ring-1 ring-white/10">
              <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-butter text-primary"><Clock size={24} /></span>
              <span>
                <span className="block text-xs font-bold uppercase tracking-[.2em] text-white/50">Clinic hours</span>
                <span className="mt-1 block text-xl font-bold">{CLINIC.hours}</span>
                <span className="block text-sm text-white/50">{CLINIC.closed}</span>
              </span>
            </div>
          </div>

          <div className="mt-6 overflow-hidden rounded-3xl ring-1 ring-white/10">
            <iframe
              title="Paithal Clinic location"
              src={`https://www.google.com/maps?q=${encodeURIComponent(CLINIC.mapQuery)}&output=embed`}
              className="h-56 w-full grayscale invert-[.9] hue-rotate-180"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          className="glass-dark self-start rounded-[40px] p-7 shadow-2xl md:p-10 lg:sticky lg:top-28"
        >
          <div className="flex items-center gap-3">
            <span className="grid h-12 w-12 place-items-center rounded-2xl bg-mint-deep"><MessageCircle size={22} /></span>
            <div>
              <h3 className="font-serif text-3xl font-semibold">Book an appointment</h3>
              <p className="text-sm text-white/55">Your request opens in WhatsApp, ready to send.</p>
            </div>
          </div>

          <form onSubmit={submit} className="mt-8 grid gap-4 sm:grid-cols-2">
            <label className="space-y-2">
              <span className="text-xs font-bold uppercase tracking-[.18em] text-white/60">Parent's name*</span>
              <input required value={name} onChange={(e) => setName(e.target.value)} className={field} placeholder="Your name" autoComplete="name" />
            </label>
            <label className="space-y-2">
              <span className="text-xs font-bold uppercase tracking-[.18em] text-white/60">Phone*</span>
              <input required type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} className={field} placeholder="Phone number" autoComplete="tel" />
            </label>
            <label className="space-y-2 sm:col-span-2">
              <span className="text-xs font-bold uppercase tracking-[.18em] text-white/60">Child's age</span>
              <input value={child} onChange={(e) => setChild(e.target.value)} className={field} placeholder="e.g. 8 months, 4 years" />
            </label>
            <label className="space-y-2 sm:col-span-2">
              <span className="text-xs font-bold uppercase tracking-[.18em] text-white/60">Message</span>
              <textarea rows={4} value={msg} onChange={(e) => setMsg(e.target.value)} className={`${field} resize-none`} placeholder="Any specific concerns?" />
            </label>
            <button
              type="submit"
              className="group mt-2 flex items-center justify-center gap-3 rounded-2xl bg-peach-deep py-4 text-base font-bold text-white shadow-xl shadow-peach-deep/25 transition hover:-translate-y-0.5 sm:col-span-2"
            >
              Send request <Send size={18} className="transition-transform group-hover:translate-x-1" />
            </button>
          </form>
          <p className="mt-5 text-center text-xs text-white/40">For emergencies, please go to the nearest hospital immediately.</p>
        </motion.div>
      </div>
    </section>
  );
}

export function Footer() {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end end'] });
  const y = useTransform(scrollYProgress, [0, 1], reduce ? ['0%', '0%'] : ['-40%', '0%']);

  return (
    <footer ref={ref} className="relative overflow-hidden bg-primary pt-16 text-white">
      <div className="mx-auto flex max-w-7xl flex-col gap-8 px-5 md:flex-row md:items-center md:justify-between md:px-8">
        <div className="flex items-center gap-3">
          <img src={CLINIC.logo} alt="" className="h-12 w-12 object-contain brightness-0 invert" referrerPolicy="no-referrer" />
          <div>
            <p className="font-serif text-xl font-semibold">{CLINIC.name}</p>
            <p className="text-xs font-bold uppercase tracking-[.2em] text-white/50">{CLINIC.doctor} · {CLINIC.credentials}</p>
          </div>
        </div>
        <nav className="flex flex-wrap gap-x-6 gap-y-2 text-sm font-semibold text-white/70">
          {NAV.map((n) => (
            <button key={n.id} onClick={() => scrollToId(n.id)} className="hover:text-white">{n.label}</button>
          ))}
        </nav>
      </div>
      <motion.p
        style={{ y }}
        aria-hidden
        className="mt-10 select-none whitespace-nowrap text-center font-serif text-[19vw] font-semibold italic leading-[.8] tracking-[-0.05em] text-white/[.08]"
      >
        Paithal
      </motion.p>
      <div className="relative border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-5 py-6 text-xs text-white/50 md:flex-row md:justify-between md:px-8">
          <p>© {new Date().getFullYear()} {CLINIC.name}, Cherthala. All rights reserved.</p>
          <p>Reg. No: {CLINIC.regNo}</p>
        </div>
      </div>
    </footer>
  );
}
