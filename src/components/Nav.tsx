import { useState } from 'react';
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from 'motion/react';
import { CLINIC, NAV, openWhatsApp } from '../data';
import { scrollToId } from '../smooth';
import { EASE } from './ui';

export default function Nav() {
  const [open, setOpen] = useState(false);
  const [solid, setSolid] = useState(false);
  const [hidden, setHidden] = useState(false);
  const { scrollY } = useScroll();

  useMotionValueEvent(scrollY, 'change', (y) => {
    const prev = scrollY.getPrevious() ?? 0;
    setSolid(y > window.innerHeight * 0.85);
    setHidden(y > prev && y > 400 && !open);
  });

  const go = (id: string) => { setOpen(false); scrollToId(id); };
  const dark = !solid && !open;

  return (
    <>
      <motion.header
        animate={{ y: hidden ? '-110%' : 0 }}
        transition={{ duration: 0.6, ease: EASE }}
        className={`fixed inset-x-0 top-0 z-50 transition-colors duration-500 ${solid && !open ? 'border-b hairline bg-paper/85 backdrop-blur-xl' : ''}`}
      >
        <nav className="mx-auto flex max-w-[1400px] items-center justify-between px-5 py-4 md:px-10 md:py-5">
          <button onClick={() => go('home')} className="flex items-center gap-3" aria-label="Paithal Clinic home">
            <img src={CLINIC.logo} alt="" className={`h-10 w-10 object-contain transition ${dark ? 'brightness-0 invert' : ''}`} referrerPolicy="no-referrer" />
            <span className={`font-serif text-2xl leading-none transition-colors ${dark ? 'text-ivory' : 'text-ink'}`}>
              Paithal <span className="italic">Clinic</span>
            </span>
          </button>

          <ul className="hidden items-center gap-9 lg:flex">
            {NAV.slice(1).map((n) => (
              <li key={n.id}>
                <button onClick={() => go(n.id)} className={`group relative text-[13px] font-medium tracking-wide transition-colors ${dark ? 'text-ivory/80 hover:text-ivory' : 'text-ink/70 hover:text-ink'}`}>
                  {n.label}
                  <span className="absolute -bottom-1 left-0 h-px w-full origin-right scale-x-0 bg-current transition-transform duration-500 group-hover:origin-left group-hover:scale-x-100" />
                </button>
              </li>
            ))}
          </ul>

          <div className="flex items-center gap-3">
            <button
              onClick={openWhatsApp}
              className={`hidden rounded-full border px-6 py-3 text-[13px] font-semibold tracking-wide transition-all duration-500 md:block ${
                dark ? 'border-ivory/40 text-ivory hover:bg-ivory hover:text-ink' : 'border-ink bg-ink text-ivory hover:border-gold hover:bg-gold'
              }`}
            >
              Book appointment
            </button>
            <button onClick={() => setOpen((o) => !o)} aria-label="Menu" aria-expanded={open} className={`relative z-50 flex h-11 w-11 flex-col items-center justify-center gap-1.5 lg:hidden ${dark || open ? 'text-ivory' : 'text-ink'}`}>
              <motion.span animate={{ rotate: open ? 45 : 0, y: open ? 3.5 : 0 }} className="h-px w-6 bg-current" />
              <motion.span animate={{ rotate: open ? -45 : 0, y: open ? -3.5 : 0 }} className="h-px w-6 bg-current" />
            </button>
          </div>
        </nav>
      </motion.header>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ clipPath: 'inset(0 0 100% 0)' }}
            animate={{ clipPath: 'inset(0 0 0% 0)' }}
            exit={{ clipPath: 'inset(0 0 100% 0)' }}
            transition={{ duration: 0.8, ease: [0.76, 0, 0.24, 1] }}
            className="fixed inset-0 z-40 flex flex-col justify-between bg-ink px-6 pb-10 pt-28 text-ivory lg:hidden"
          >
            <ul>
              {NAV.map((n, i) => (
                <li key={n.id} className="overflow-hidden border-b border-ivory/10">
                  <motion.button
                    initial={{ y: '100%' }}
                    animate={{ y: 0 }}
                    transition={{ delay: 0.25 + i * 0.06, duration: 0.8, ease: EASE }}
                    onClick={() => go(n.id)}
                    className="flex w-full items-baseline justify-between py-4 text-left"
                  >
                    <span className="font-serif text-5xl">{n.label}</span>
                    <span className="font-serif text-lg italic text-gold">0{i + 1}</span>
                  </motion.button>
                </li>
              ))}
            </ul>
            <div className="space-y-4">
              <p className="text-sm text-ivory/60">{CLINIC.hours}</p>
              <button onClick={openWhatsApp} className="w-full rounded-full bg-gold py-4 font-semibold text-ink">Book appointment on WhatsApp</button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
