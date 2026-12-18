import { useEffect, useRef, useState, type ReactNode, type PointerEvent as RPointerEvent } from 'react';
import { animate, motion, useInView, useMotionValue, useSpring, useReducedMotion } from 'motion/react';

export const EASE = [0.22, 1, 0.36, 1] as const;

/** Line-by-line masked text reveal */
export function Reveal({ children, delay = 0, className = '' }: { children: ReactNode; delay?: number; className?: string }) {
  return (
    <span className={`block overflow-hidden pb-[.08em] ${className}`}>
      <motion.span
        className="block"
        initial={{ y: '105%' }}
        whileInView={{ y: 0 }}
        viewport={{ once: true, margin: '-40px' }}
        transition={{ duration: 1.1, delay, ease: EASE }}
      >
        {children}
      </motion.span>
    </span>
  );
}

export function FadeUp({ children, delay = 0, className = '' }: { children: ReactNode; delay?: number; className?: string }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 1, delay, ease: EASE }}
    >
      {children}
    </motion.div>
  );
}

/** Section label like "(01) — The clinic" */
export function Label({ n, children, light = false }: { n: string; children: ReactNode; light?: boolean }) {
  return (
    <div className={`eyebrow flex items-center gap-4 ${light ? 'text-ivory/60' : 'text-mist'}`}>
      <span className="font-serif text-base normal-case italic tracking-normal text-gold">({n})</span>
      <span className={`h-px w-10 ${light ? 'bg-ivory/30' : 'bg-ink/20'}`} />
      {children}
    </div>
  );
}

/** Button that gently follows the pointer */
export function Magnetic({ children, className = '', onClick, href }: { children: ReactNode; className?: string; onClick?: () => void; href?: string }) {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 180, damping: 14 });
  const sy = useSpring(y, { stiffness: 180, damping: 14 });
  const move = (e: RPointerEvent<HTMLElement>) => {
    if (e.pointerType !== 'mouse') return;
    const r = e.currentTarget.getBoundingClientRect();
    x.set((e.clientX - r.left - r.width / 2) * 0.25);
    y.set((e.clientY - r.top - r.height / 2) * 0.35);
  };
  const reset = () => { x.set(0); y.set(0); };
  const props = { onPointerMove: move, onPointerLeave: reset, style: { x: sx, y: sy }, className, 'data-cursor': 'link' };
  return href ? (
    <motion.a {...props} href={href} target="_blank" rel="noopener noreferrer">{children}</motion.a>
  ) : (
    <motion.button {...props} onClick={onClick}>{children}</motion.button>
  );
}

export function Counter({ to, suffix = '' }: { to: number; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  const [v, setV] = useState(0);
  useEffect(() => {
    if (!inView) return;
    const c = animate(0, to, { duration: 1.8, ease: EASE, onUpdate: (n) => setV(Math.round(n)) });
    return () => c.stop();
  }, [inView, to]);
  return <span ref={ref}>{v}{suffix}</span>;
}

/** Custom cursor: dot + trailing ring that grows over links */
export function Cursor() {
  const reduce = useReducedMotion();
  const x = useMotionValue(-100);
  const y = useMotionValue(-100);
  const rx = useSpring(x, { stiffness: 260, damping: 28 });
  const ry = useSpring(y, { stiffness: 260, damping: 28 });
  const [hover, setHover] = useState(false);
  const [on, setOn] = useState(false);

  useEffect(() => {
    if (reduce || !window.matchMedia('(pointer: fine)').matches) return;
    setOn(true);
    document.documentElement.classList.add('has-cursor');
    const mv = (e: PointerEvent) => {
      x.set(e.clientX); y.set(e.clientY);
      setHover(!!(e.target as HTMLElement).closest('a,button,[data-cursor]'));
    };
    window.addEventListener('pointermove', mv);
    return () => { window.removeEventListener('pointermove', mv); document.documentElement.classList.remove('has-cursor'); };
  }, [reduce, x, y]);

  if (!on) return null;
  return (
    <>
      <motion.div style={{ x, y }} className="pointer-events-none fixed left-0 top-0 z-[100] -ml-[3px] -mt-[3px] h-1.5 w-1.5 rounded-full bg-gold mix-blend-difference" />
      <motion.div
        style={{ x: rx, y: ry }}
        animate={{ scale: hover ? 1.9 : 1, opacity: hover ? 1 : 0.55 }}
        transition={{ duration: 0.35, ease: EASE }}
        className="pointer-events-none fixed left-0 top-0 z-[100] -ml-5 -mt-5 h-10 w-10 rounded-full border border-gold/80 mix-blend-difference"
      />
    </>
  );
}

/** Opening curtain with counter */
export function Preloader({ onDone }: { onDone: () => void }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    const c = animate(0, 100, { duration: 1.6, ease: [0.65, 0, 0.35, 1], onUpdate: (v) => setN(Math.round(v)), onComplete: () => setTimeout(onDone, 250) });
    return () => c.stop();
  }, [onDone]);
  return (
    <motion.div
      exit={{ y: '-100%' }}
      transition={{ duration: 1.1, ease: [0.76, 0, 0.24, 1] }}
      className="fixed inset-0 z-[200] flex flex-col justify-between bg-ink p-6 text-ivory md:p-10"
    >
      <div className="eyebrow flex justify-between text-ivory/50"><span>Paithal Clinic</span><span>Cherthala, Kerala</span></div>
      <div className="overflow-hidden">
        <motion.p initial={{ y: '100%' }} animate={{ y: 0 }} transition={{ duration: 1, ease: EASE }} className="font-serif text-[clamp(3rem,10vw,9rem)] italic leading-none">
          Gentle care, expert hands.
        </motion.p>
      </div>
      <div className="flex items-end justify-between">
        <div className="h-px w-1/2 bg-ivory/15"><motion.div className="h-px bg-gold" style={{ width: `${n}%` }} /></div>
        <span className="font-serif text-6xl tabular-nums md:text-8xl">{n}</span>
      </div>
    </motion.div>
  );
}
