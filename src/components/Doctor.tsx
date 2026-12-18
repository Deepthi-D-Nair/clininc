import { useRef } from 'react';
import { motion, useScroll, useTransform, useReducedMotion } from 'motion/react';
import { Briefcase, Clock, GraduationCap, History, BadgeCheck, ArrowUpRight } from 'lucide-react';
import { CLINIC, EDUCATION, EXPERIENCE } from '../data';
import { scrollToId } from '../smooth';

const reveal = {
  initial: { opacity: 0, y: 36 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-60px' },
  transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] as const },
};

export default function Doctor() {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const imgY = useTransform(scrollYProgress, [0, 1], reduce ? ['0%', '0%'] : ['-10%', '10%']);
  const blobY = useTransform(scrollYProgress, [0, 1], reduce ? [0, 0] : [120, -160]);
  const bigY = useTransform(scrollYProgress, [0, 1], reduce ? ['0%', '0%'] : ['30%', '-30%']);

  return (
    <section id="doctor" ref={ref} className="relative overflow-hidden bg-white py-24 md:py-36">
      {/* giant parallax wordmark */}
      <motion.div
        style={{ y: bigY }}
        aria-hidden
        className="text-outline pointer-events-none absolute -right-10 top-10 select-none font-serif text-[22vw] font-bold italic leading-none opacity-[.07]"
      >
        Neethu
      </motion.div>

      <div className="relative mx-auto grid max-w-7xl gap-14 px-5 md:px-8 lg:grid-cols-12 lg:gap-16">
        {/* Sticky portrait with inner parallax */}
        <div className="lg:col-span-5">
          <div className="lg:sticky lg:top-28">
            <motion.div style={{ y: blobY }} className="absolute -left-10 top-10 -z-0 h-56 w-56 rounded-full bg-lilac blur-2xl" />
            <motion.div {...reveal} className="relative overflow-hidden rounded-[44px] rounded-bl-[140px] bg-sky shadow-[0_40px_80px_-30px_rgba(29,37,69,.4)]">
              <div className="aspect-[4/5] overflow-hidden">
                <motion.img
                  style={{ y: imgY, scale: 1.2 }}
                  src={CLINIC.doctorImage}
                  alt={CLINIC.doctor}
                  className="h-full w-full object-cover"
                  referrerPolicy="no-referrer"
                />
              </div>
              <div className="glass absolute inset-x-4 bottom-4 flex items-center justify-between rounded-3xl p-4">
                <div>
                  <p className="font-serif text-xl font-semibold text-primary">{CLINIC.doctor}</p>
                  <p className="text-xs font-bold uppercase tracking-[.16em] text-primary/60">Consultant Paediatrician</p>
                </div>
                <span className="grid h-11 w-11 place-items-center rounded-full bg-mint text-mint-deep">
                  <BadgeCheck size={22} />
                </span>
              </div>
            </motion.div>
          </div>
        </div>

        {/* Scrolling content */}
        <div className="lg:col-span-7">
          <motion.span {...reveal} className="block text-xs font-bold uppercase tracking-[.25em] text-peach-deep">
            The specialist
          </motion.span>
          <motion.h2 {...reveal} className="mt-5 font-serif text-[clamp(2.75rem,6vw,5rem)] font-semibold leading-[.98] tracking-[-0.03em] text-primary">
            Meet {CLINIC.doctor}
          </motion.h2>
          <motion.div {...reveal} className="mt-6 flex flex-wrap items-center gap-3">
            <span className="rounded-full bg-sky px-4 py-2 text-sm font-bold text-primary">{CLINIC.credentials}</span>
            <span className="rounded-full bg-cream px-4 py-2 text-sm font-bold text-primary/70 ring-1 ring-primary/10">Reg. No: {CLINIC.regNo}</span>
          </motion.div>
          <motion.blockquote {...reveal} className="mt-10 border-l-4 border-peach-deep pl-6 font-serif text-2xl italic leading-snug text-primary/80 md:text-3xl">
            “Dedicated to providing compassionate, evidence-based care that nurtures the health and happiness of every child.”
          </motion.blockquote>

          <div className="mt-14 grid gap-5 md:grid-cols-2">
            <motion.div {...reveal} className="relative overflow-hidden rounded-[32px] bg-primary p-8 text-white md:col-span-2">
              <div className="absolute -right-16 -top-16 h-48 w-48 rounded-full bg-sky-deep/30 blur-2xl" />
              <div className="relative flex items-center gap-3 text-xs font-bold uppercase tracking-[.2em] text-white/60">
                <Briefcase size={16} /> Current practice
              </div>
              <p className="relative mt-5 font-serif text-3xl font-semibold">{EXPERIENCE.current.role}</p>
              <p className="relative mt-1 text-lg text-white/75">{EXPERIENCE.current.hospital}</p>
              <div className="relative mt-6 inline-flex items-center gap-3 rounded-2xl bg-white/10 px-5 py-3 text-sm font-semibold">
                <Clock size={16} className="text-butter" /> {EXPERIENCE.current.hours}
              </div>
            </motion.div>

            <motion.div {...reveal} className="rounded-[32px] bg-cream p-8">
              <div className="flex items-center gap-3 text-xs font-bold uppercase tracking-[.2em] text-primary/60">
                <History size={16} /> Previous experience
              </div>
              <ul className="mt-6 space-y-3">
                {EXPERIENCE.previous.map((p) => (
                  <li key={p} className="flex items-center gap-3 rounded-2xl bg-white px-4 py-3 font-semibold text-primary shadow-sm">
                    <span className="h-2 w-2 rounded-full bg-peach-deep" /> {p}
                  </li>
                ))}
              </ul>
            </motion.div>

            <motion.div {...reveal} className="rounded-[32px] bg-butter p-8">
              <div className="flex items-center gap-3 text-xs font-bold uppercase tracking-[.2em] text-primary/60">
                <GraduationCap size={16} /> Qualifications
              </div>
              <ol className="relative mt-6 space-y-6 border-l-2 border-primary/15 pl-6">
                {EDUCATION.map((e) => (
                  <li key={e.degree} className="relative">
                    <span className="absolute -left-[33px] top-1 h-4 w-4 rounded-full border-4 border-butter bg-primary" />
                    <p className="font-serif text-2xl font-semibold text-primary">{e.degree}</p>
                    <p className="mt-1 text-sm leading-relaxed text-primary/70">{e.institution}</p>
                    <p className="mt-1 text-xs font-bold uppercase tracking-[.16em] text-primary/50">{e.batch}</p>
                  </li>
                ))}
              </ol>
            </motion.div>
          </div>

          <motion.button
            {...reveal}
            onClick={() => scrollToId('contact')}
            className="group mt-12 flex items-center gap-3 rounded-full bg-primary py-2 pl-7 pr-2 font-bold text-white transition hover:-translate-y-0.5"
          >
            Consult Dr. Neethu
            <span className="grid h-11 w-11 place-items-center rounded-full bg-peach-deep transition-transform group-hover:rotate-45">
              <ArrowUpRight size={20} />
            </span>
          </motion.button>
        </div>
      </div>
    </section>
  );
}
