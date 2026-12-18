import { useRef, type PointerEvent } from 'react';
import {
  motion,
  useScroll,
  useTransform,
  useMotionValue,
  useSpring,
  useReducedMotion,
} from 'motion/react';
import { ArrowDown, ArrowUpRight, Clock, GraduationCap, Sparkles, Star } from 'lucide-react';
import { CLINIC } from '../data';
import { scrollToId } from '../smooth';

const WORDS = ['Expert', 'care', 'for'];

export default function Hero() {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });

  // Scroll-linked parallax layers (different speeds = depth)
  const yBack = useTransform(scrollYProgress, [0, 1], ['0%', reduce ? '0%' : '35%']);
  const yText = useTransform(scrollYProgress, [0, 1], ['0%', reduce ? '0%' : '55%']);
  const yImage = useTransform(scrollYProgress, [0, 1], ['0%', reduce ? '0%' : '-12%']);
  const yChipFast = useTransform(scrollYProgress, [0, 1], [0, reduce ? 0 : -260]);
  const yChipSlow = useTransform(scrollYProgress, [0, 1], [0, reduce ? 0 : -120]);
  const imgScale = useTransform(scrollYProgress, [0, 1], [1, reduce ? 1 : 1.18]);
  const fade = useTransform(scrollYProgress, [0, 0.7], [1, 0]);
  const rotate = useTransform(scrollYProgress, [0, 1], [0, reduce ? 0 : 40]);

  // Pointer parallax for a little extra life on desktop
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 60, damping: 18 });
  const sy = useSpring(my, { stiffness: 60, damping: 18 });
  const px1 = useTransform(sx, (v) => v * 22);
  const py1 = useTransform(sy, (v) => v * 22);
  const px2 = useTransform(sx, (v) => v * -34);
  const py2 = useTransform(sy, (v) => v * -34);

  const onMove = (e: PointerEvent) => {
    if (reduce || e.pointerType !== 'mouse') return;
    const r = e.currentTarget.getBoundingClientRect();
    mx.set((e.clientX - r.left) / r.width - 0.5);
    my.set((e.clientY - r.top) / r.height - 0.5);
  };

  return (
    <section
      id="home"
      ref={ref}
      onPointerMove={onMove}
      className="grain relative isolate min-h-[100svh] overflow-hidden bg-cream pt-28 md:pt-32"
    >
      {/* Layer 1 — soft colour blobs */}
      <motion.div style={{ y: yBack }} className="pointer-events-none absolute inset-0 -z-10">
        <motion.div style={{ x: px2, y: py2 }} className="absolute -left-32 top-10 h-[28rem] w-[28rem] rounded-full bg-sky blur-3xl opacity-80" />
        <motion.div style={{ x: px1, y: py1 }} className="absolute right-[-8rem] top-[-6rem] h-[30rem] w-[30rem] rounded-full bg-peach blur-3xl opacity-80" />
        <div className="absolute bottom-[-10rem] left-1/3 h-[26rem] w-[26rem] rounded-full bg-butter blur-3xl opacity-80" />
        <motion.svg style={{ rotate }} viewBox="0 0 200 200" className="absolute left-[46%] top-24 hidden h-40 w-40 text-lilac-deep/25 md:block">
          <path fill="currentColor" d="M100 0l18 62 62-18-44 48 44 48-62-18-18 62-18-62-62 18 44-48L20 44l62 18z" />
        </motion.svg>
      </motion.div>

      <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 pb-16 md:px-8 lg:grid-cols-12 lg:gap-6">
        {/* Layer 2 — copy */}
        <motion.div style={{ y: yText, opacity: fade }} className="relative z-10 lg:col-span-6">
          <motion.span
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="inline-flex items-center gap-2 rounded-full bg-white/80 px-4 py-2 text-xs font-bold uppercase tracking-[.18em] text-primary ring-1 ring-primary/10"
          >
            <Sparkles size={14} className="text-peach-deep" /> Paediatric clinic · Cherthala
          </motion.span>

          <h1 className="mt-6 font-serif text-[clamp(3rem,7.4vw,6.25rem)] font-semibold leading-[.95] tracking-[-0.03em] text-primary">
            {WORDS.map((w, i) => (
              <span key={w} className="mr-[.22em] inline-block overflow-hidden pb-2 align-bottom">
                <motion.span
                  className="inline-block"
                  initial={{ y: '110%' }}
                  animate={{ y: 0 }}
                  transition={{ duration: 0.9, delay: 0.1 + i * 0.08, ease: [0.22, 1, 0.36, 1] }}
                >
                  {w}
                </motion.span>
              </span>
            ))}
            <br />
            <span className="inline-block overflow-hidden pb-3 align-bottom">
              <motion.span
                className="inline-block italic"
                initial={{ y: '110%' }}
                animate={{ y: 0 }}
                transition={{ duration: 0.9, delay: 0.38, ease: [0.22, 1, 0.36, 1] }}
              >
                little
              </motion.span>
            </span>{' '}
            <span className="relative inline-block overflow-hidden pb-3 align-bottom">
              <motion.span
                className="inline-block italic text-peach-deep"
                initial={{ y: '110%' }}
                animate={{ y: 0 }}
                transition={{ duration: 0.9, delay: 0.46, ease: [0.22, 1, 0.36, 1] }}
              >
                ones.
              </motion.span>
            </span>
          </h1>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.6 }}
            className="mt-6 max-w-lg text-lg leading-relaxed text-primary/70 md:text-xl"
          >
            At Paithal Clinic, {CLINIC.doctor} provides compassionate, expert paediatric care in a nurturing
            space designed around your child's comfort.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.72 }}
            className="mt-9 flex flex-wrap items-center gap-3"
          >
            <button
              onClick={() => scrollToId('contact')}
              className="group flex items-center gap-3 rounded-full bg-primary py-2 pl-7 pr-2 text-base font-bold text-white shadow-xl shadow-primary/25 transition hover:-translate-y-0.5"
            >
              Book an appointment
              <span className="grid h-11 w-11 place-items-center rounded-full bg-peach-deep transition-transform group-hover:rotate-45">
                <ArrowUpRight size={20} />
              </span>
            </button>
            <button
              onClick={() => scrollToId('services')}
              className="rounded-full px-6 py-4 text-base font-bold text-primary ring-1 ring-primary/15 transition hover:bg-white"
            >
              Explore services
            </button>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1 }}
            className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-3 text-sm font-semibold text-primary/70"
          >
            <span className="flex items-center gap-2"><Clock size={16} className="text-sky-deep" /> {CLINIC.hours}</span>
            <span className="flex items-center gap-2"><GraduationCap size={16} className="text-mint-deep" /> {CLINIC.credentials}</span>
          </motion.div>
        </motion.div>

        {/* Layer 3 — image card with its own parallax + floating chips */}
        <div className="relative lg:col-span-6">
          <motion.div
            style={{ y: yImage }}
            initial={{ opacity: 0, scale: 0.92, rotate: -2 }}
            animate={{ opacity: 1, scale: 1, rotate: 0 }}
            transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
            className="relative mx-auto aspect-[4/5] w-full max-w-[520px] overflow-hidden rounded-[48px] rounded-tr-[160px] bg-sky shadow-[0_40px_80px_-30px_rgba(29,37,69,.45)] sm:aspect-[5/5] lg:aspect-[4/5]"
          >
            <motion.img
              style={{ scale: imgScale }}
              src={CLINIC.heroImage}
              alt="A child receiving gentle care at Paithal Clinic"
              className="h-full w-full object-cover object-[70%_center]"
              referrerPolicy="no-referrer"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-primary/40 via-transparent to-transparent" />
          </motion.div>

          <motion.div
            style={{ y: yChipFast, x: px1 }}
            initial={{ opacity: 0, scale: 0.85 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.9 }}
            className="glass absolute -left-2 top-[12%] flex items-center gap-3 rounded-3xl p-3 pr-5 shadow-xl sm:left-0 lg:-left-10"
          >
            <span className="grid h-12 w-12 place-items-center rounded-2xl bg-butter text-butter-deep">
              <Star size={22} fill="currentColor" />
            </span>
            <span className="leading-tight">
              <span className="block text-sm font-extrabold text-primary">5-Star Rated</span>
              <span className="block text-xs font-medium text-primary/60">Highly recommended in the region</span>
            </span>
          </motion.div>

          <motion.div
            style={{ y: yChipSlow, x: px2 }}
            initial={{ opacity: 0, scale: 0.85 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 1.05 }}
            className="absolute -right-1 bottom-[14%] rounded-3xl bg-primary p-5 text-white shadow-2xl sm:right-2 lg:-right-6"
          >
            <span className="block font-serif text-4xl font-semibold leading-none">5+</span>
            <span className="mt-1 block text-[11px] font-bold uppercase tracking-[.18em] text-white/70">Years caring</span>
          </motion.div>

          <motion.div
            style={{ y: yChipFast }}
            className="animate-float absolute bottom-[-1rem] left-[18%] hidden h-20 w-20 place-items-center rounded-full bg-mint text-3xl shadow-lg md:grid"
            aria-hidden
          >
            🧸
          </motion.div>
        </div>
      </div>

      <motion.button
        style={{ opacity: fade }}
        onClick={() => scrollToId('about')}
        className="absolute bottom-6 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 text-xs font-bold uppercase tracking-[.25em] text-primary/50 md:flex"
      >
        Scroll
        <motion.span animate={{ y: [0, 6, 0] }} transition={{ repeat: Infinity, duration: 1.6 }}>
          <ArrowDown size={16} />
        </motion.span>
      </motion.button>
    </section>
  );
}
