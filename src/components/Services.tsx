import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { SERVICES, openWhatsApp } from '../data';
import { EASE, Label, Reveal } from './ui';

export default function Services() {
  const [open, setOpen] = useState<number | null>(0);

  return (
    <section id="services" className="grain relative overflow-hidden bg-ink py-28 text-ivory md:py-40">
      <div className="pointer-events-none absolute -right-60 top-0 h-[40rem] w-[40rem] rounded-full bg-gold/10 blur-[120px]" />
      <div className="relative mx-auto grid max-w-[1400px] gap-16 px-5 md:px-10 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <div className="lg:sticky lg:top-32">
            <Label n="03" light>Services</Label>
            <h2 className="mt-8 font-serif text-[clamp(3rem,5.5vw,5.5rem)] leading-[.95] tracking-[-0.02em]">
              <Reveal>Complete care</Reveal>
              <Reveal delay={0.08}>for every</Reveal>
              <Reveal delay={0.16} className="italic text-gold-soft">stage of growth.</Reveal>
            </h2>
            <p className="mt-8 max-w-sm text-[15px] leading-relaxed text-ivory/60">
              From the first newborn check to everyday fevers — one trusted paediatrician, unhurried consultations and clear guidance for parents.
            </p>
            <button onClick={openWhatsApp} className="mt-10 rounded-full border border-ivory/30 px-7 py-3.5 text-[13px] font-semibold tracking-wide transition-all duration-500 hover:border-gold hover:bg-gold hover:text-ink">
              Book a consultation ↗
            </button>
          </div>
        </div>

        <ul className="border-t border-ivory/15 lg:col-span-8">
          {SERVICES.map((s, i) => {
            const isOpen = open === i;
            return (
              <li key={s.title} className="border-b border-ivory/15">
                <button
                  onClick={() => setOpen(isOpen ? null : i)}
                  onMouseEnter={() => window.matchMedia('(pointer: fine)').matches && setOpen(i)}
                  className="group grid w-full grid-cols-12 items-center gap-4 py-8 text-left md:py-10"
                  aria-expanded={isOpen}
                >
                  <span className="col-span-2 font-serif text-xl italic text-gold md:col-span-1">0{i + 1}</span>
                  <span className={`col-span-8 font-serif text-[clamp(1.9rem,3.6vw,3.4rem)] leading-[1.02] transition-all duration-700 md:col-span-9 ${isOpen ? 'translate-x-2 text-ivory' : 'text-ivory/55 group-hover:text-ivory'}`}>
                    {s.title}
                  </span>
                  <span className="col-span-2 flex justify-end">
                    <span className={`grid h-12 w-12 place-items-center rounded-full border transition-all duration-500 ${isOpen ? 'rotate-45 border-gold bg-gold text-ink' : 'border-ivory/25'}`}>+</span>
                  </span>
                </button>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.6, ease: EASE }}
                      className="overflow-hidden"
                    >
                      <div className="grid grid-cols-12 gap-4 pb-10">
                        <p className="col-span-12 max-w-2xl text-[17px] leading-relaxed text-ivory/70 md:col-span-9 md:col-start-2">
                          <span className="eyebrow mb-3 block text-gold-soft">{s.short}</span>
                          {s.description}
                        </p>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
