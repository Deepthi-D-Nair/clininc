import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useScroll, useMotionValueEvent } from 'motion/react';
import { Menu, X, Clock, ArrowUpRight } from 'lucide-react';
import { CLINIC, NAV, openWhatsApp } from '../data';
import { scrollToId } from '../smooth';

export default function Nav() {
  const [open, setOpen] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [solid, setSolid] = useState(false);
  const [active, setActive] = useState('home');
  const { scrollY, scrollYProgress } = useScroll();

  useMotionValueEvent(scrollY, 'change', (y) => {
    const prev = scrollY.getPrevious() ?? 0;
    setSolid(y > 40);
    setHidden(y > prev && y > 600 && !open);
  });

  useEffect(() => {
    const obs = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: '-45% 0px -50% 0px' },
    );
    NAV.forEach(({ id }) => {
      const el = document.getElementById(id);
      if (el) obs.observe(el);
    });
    return () => obs.disconnect();
  }, []);

  const go = (id: string) => {
    setOpen(false);
    scrollToId(id);
  };

  return (
    <>
      <motion.div
        style={{ scaleX: scrollYProgress }}
        className="fixed inset-x-0 top-0 z-[60] h-1 origin-left bg-gradient-to-r from-sky-deep via-lilac-deep to-peach-deep"
      />
      <motion.header
        animate={{ y: hidden ? -120 : 0 }}
        transition={{ type: 'spring', stiffness: 260, damping: 30 }}
        className="fixed inset-x-0 top-3 z-50 px-3 md:top-5"
      >
        <nav
          className={`mx-auto flex max-w-6xl items-center justify-between rounded-full py-2 pl-2 pr-2 transition-all duration-500 md:pl-3 ${
            solid ? 'glass shadow-[0_10px_40px_-12px_rgba(29,37,69,.25)]' : 'bg-transparent'
          }`}
        >
          <button onClick={() => go('home')} className="flex items-center gap-2.5 rounded-full pr-3" aria-label="Paithal Clinic home">
            <span className="grid h-11 w-11 place-items-center rounded-full bg-primary">
              <img src={CLINIC.logo} alt="" className="h-8 w-8 object-contain brightness-0 invert" referrerPolicy="no-referrer" />
            </span>
            <span className="text-left leading-none">
              <span className="block font-serif text-lg font-semibold tracking-tight text-primary">Paithal Clinic</span>
              <span className="mt-1 block text-[10px] font-bold uppercase tracking-[.2em] text-primary/55">{CLINIC.doctor}</span>
            </span>
          </button>

          <ul className="relative hidden items-center gap-1 lg:flex">
            {NAV.map((n) => (
              <li key={n.id}>
                <button
                  onClick={() => go(n.id)}
                  className={`relative isolate rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
                    active === n.id ? 'text-white' : 'text-primary/70 hover:text-primary'
                  }`}
                >
                  {active === n.id && (
                    <motion.span
                      layoutId="nav-pill"
                      className="absolute inset-0 -z-10 rounded-full bg-primary"
                      transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                    />
                  )}
                  {n.label}
                </button>
              </li>
            ))}
          </ul>

          <div className="flex items-center gap-2">
            <span className="hidden items-center gap-2 rounded-full bg-white/70 px-4 py-2.5 text-xs font-bold text-primary ring-1 ring-primary/10 xl:flex">
              <Clock size={14} /> {CLINIC.hours}
            </span>
            <button
              onClick={openWhatsApp}
              className="group hidden items-center gap-1.5 rounded-full bg-peach-deep px-5 py-3 text-sm font-bold text-white shadow-lg shadow-peach-deep/30 transition hover:-translate-y-0.5 md:flex"
            >
              Book visit
              <ArrowUpRight size={16} className="transition-transform group-hover:rotate-45" />
            </button>
            <button
              onClick={() => setOpen((o) => !o)}
              className="grid h-11 w-11 place-items-center rounded-full bg-primary text-white lg:hidden"
              aria-label={open ? 'Close menu' : 'Open menu'}
              aria-expanded={open}
            >
              {open ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </nav>

        <AnimatePresence>
          {open && (
            <motion.div
              initial={{ opacity: 0, y: -12, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -12, scale: 0.98 }}
              transition={{ duration: 0.25 }}
              className="glass mx-auto mt-2 max-w-6xl overflow-hidden rounded-[28px] p-3 shadow-2xl lg:hidden"
            >
              {NAV.map((n, i) => (
                <motion.button
                  key={n.id}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.04 * i }}
                  onClick={() => go(n.id)}
                  className={`flex w-full items-center justify-between rounded-2xl px-5 py-4 text-left font-serif text-2xl ${
                    active === n.id ? 'bg-primary text-white' : 'text-primary'
                  }`}
                >
                  {n.label}
                  <ArrowUpRight size={20} />
                </motion.button>
              ))}
              <div className="mt-2 flex items-center gap-2 rounded-2xl bg-butter px-5 py-4 text-sm font-bold text-primary">
                <Clock size={16} /> {CLINIC.hours}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.header>
    </>
  );
}
