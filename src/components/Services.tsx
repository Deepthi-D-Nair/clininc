import { useLayoutEffect, useRef, useState } from 'react';
import { motion, useScroll, useTransform, useSpring, useReducedMotion } from 'motion/react';
import { ArrowUpRight } from 'lucide-react';
import { SERVICES, type Service } from '../data';
import { scrollToId } from '../smooth';

function Card({ s, i }: { s: Service; i: number }) {
  return (
    <article
      className={`group relative isolate flex h-full w-full shrink-0 flex-col justify-between overflow-hidden rounded-[40px] p-8 md:p-10 ${s.bg} lg:w-[440px]`}
    >
      <div className="flex items-start justify-between">
        <span className={`grid h-16 w-16 place-items-center rounded-2xl bg-white shadow-sm transition-transform duration-500 group-hover:rotate-[-10deg] group-hover:scale-110 ${s.fg}`}>
          <s.icon size={30} />
        </span>
        <span className="font-serif text-6xl font-semibold italic text-primary/15">0{i + 1}</span>
      </div>
      <div className="mt-16">
        <p className="text-xs font-bold uppercase tracking-[.2em] text-primary/55">{s.short}</p>
        <h3 className="mt-3 font-serif text-3xl font-semibold leading-tight text-primary md:text-[2.1rem]">{s.title}</h3>
        <p className="mt-4 text-base leading-relaxed text-primary/75">{s.description}</p>
      </div>
      <span className="pointer-events-none absolute -z-10 -bottom-16 -right-16 h-52 w-52 rounded-full bg-white/35 transition-transform duration-700 group-hover:scale-[1.6]" />
    </article>
  );
}

function Intro() {
  return (
    <div className="flex shrink-0 flex-col justify-between lg:w-[420px] lg:pr-6">
      <div>
        <span className="text-xs font-bold uppercase tracking-[.25em] text-peach-deep">Our services</span>
        <h2 className="mt-5 font-serif text-[clamp(2.75rem,5.4vw,4.75rem)] font-semibold leading-[.98] tracking-[-0.03em] text-white">
          Complete care for <span className="italic text-butter">growing</span> kids.
        </h2>
        <p className="mt-6 max-w-sm text-lg leading-relaxed text-white/70">
          From the first newborn checkup to everyday fevers — one trusted paediatrician for every stage.
        </p>
      </div>
      <button
        onClick={() => scrollToId('contact')}
        className="group mt-10 flex w-fit items-center gap-3 rounded-full bg-white py-2 pl-7 pr-2 font-bold text-primary"
      >
        Book a consultation
        <span className="grid h-11 w-11 place-items-center rounded-full bg-peach-deep text-white transition-transform group-hover:rotate-45">
          <ArrowUpRight size={20} />
        </span>
      </button>
    </div>
  );
}

export default function Services() {
  const section = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const [distance, setDistance] = useState(0);
  const [desktop, setDesktop] = useState(false);

  useLayoutEffect(() => {
    const measure = () => {
      const isDesktop = window.matchMedia('(min-width: 1024px)').matches && !reduce;
      setDesktop(isDesktop);
      if (track.current) setDistance(Math.max(0, track.current.scrollWidth - window.innerWidth));
    };
    measure();
    const ro = new ResizeObserver(measure);
    if (track.current) ro.observe(track.current);
    window.addEventListener('resize', measure);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, [reduce]);

  const { scrollYProgress } = useScroll({ target: section, offset: ['start start', 'end end'] });
  const x = useSpring(useTransform(scrollYProgress, [0, 1], [0, -distance]), { stiffness: 120, damping: 30, mass: 0.3 });
  const bar = useTransform(scrollYProgress, [0, 1], ['0%', '100%']);

  return (
    <section
      id="services"
      ref={section}
      className="relative bg-primary"
      style={desktop ? { height: `calc(100vh + ${distance}px)` } : undefined}
    >
      <div className={desktop ? 'sticky top-0 flex h-screen flex-col justify-center overflow-hidden' : 'py-24'}>
        {/* ambient shapes */}
        <div className="pointer-events-none absolute -left-40 top-1/4 h-96 w-96 rounded-full bg-sky-deep/20 blur-3xl" />
        <div className="pointer-events-none absolute -right-20 bottom-0 h-96 w-96 rounded-full bg-peach-deep/15 blur-3xl" />

        <motion.div
          ref={track}
          style={desktop ? { x } : undefined}
          className={
            desktop
              ? 'flex h-[min(76vh,640px)] items-stretch gap-6 pl-[max(2rem,calc((100vw-80rem)/2+2rem))] pr-16'
              : 'mx-auto flex max-w-2xl flex-col gap-5 px-5'
          }
        >
          <Intro />
          {SERVICES.map((s, i) =>
            desktop ? (
              <Card key={s.title} s={s} i={i} />
            ) : (
              <motion.div
                key={s.title}
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-60px' }}
                transition={{ duration: 0.6 }}
                className={i === 0 ? 'mt-8' : ''}
              >
                <Card s={s} i={i} />
              </motion.div>
            ),
          )}
        </motion.div>

        {desktop && (
          <div className="absolute bottom-8 left-1/2 h-1 w-48 -translate-x-1/2 overflow-hidden rounded-full bg-white/15">
            <motion.div style={{ width: bar }} className="h-full rounded-full bg-butter" />
          </div>
        )}
      </div>
    </section>
  );
}
