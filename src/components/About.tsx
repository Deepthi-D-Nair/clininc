import { useRef } from 'react';
import { motion, useScroll, useTransform, type MotionValue } from 'motion/react';
import { ShieldCheck, Baby, HeartPulse } from 'lucide-react';
import { SERVICES } from '../data';

const STATEMENT =
  'Paithal Clinic is a paediatric specialty clinic in Cherthala, Alappuzha, led by Dr. Neethu Mohan. Every visit is defined by professionalism, empathy and expertise — so your child feels safe, and you leave confident.';

function Word({ children, progress, range }: { children: string; progress: MotionValue<number>; range: [number, number] }) {
  const opacity = useTransform(progress, range, [0.14, 1]);
  return (
    <span className="relative mr-[.28em] inline-block">
      <motion.span style={{ opacity }}>{children}</motion.span>
    </span>
  );
}

export function Marquee() {
  const items = [...SERVICES.map((s) => s.title), 'Newborn checkups', 'Evidence-based care'];
  return (
    <div className="relative -mt-6 rotate-[-2deg] bg-primary py-5 text-white shadow-xl">
      <div className="flex overflow-hidden">
        <div className="animate-marquee flex shrink-0 items-center gap-10 whitespace-nowrap pr-10">
          {[...items, ...items].map((t, i) => (
            <span key={i} className="flex items-center gap-10 font-serif text-2xl italic md:text-3xl">
              {t}
              <span className="text-peach-deep not-italic">✦</span>
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function About() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.85', 'end 0.45'] });
  const words = STATEMENT.split(' ');

  const cards = [
    {
      title: '5-Star Rated',
      desc: 'Highly recommended paediatric care in the region.',
      icon: ShieldCheck,
      cls: 'bg-sky md:col-span-2',
      iconCls: 'bg-white text-sky-deep',
    },
    {
      title: 'Child friendly',
      desc: 'A warm environment designed to make children feel safe.',
      icon: Baby,
      cls: 'bg-peach',
      iconCls: 'bg-white text-peach-deep',
    },
    {
      title: 'Ethical care',
      desc: 'Transparent and evidence-based medical treatments.',
      icon: HeartPulse,
      cls: 'bg-mint',
      iconCls: 'bg-white text-mint-deep',
    },
  ];

  return (
    <section id="about" className="relative overflow-hidden bg-cream pb-24 pt-28 md:pb-32 md:pt-40">
      <div className="mx-auto max-w-6xl px-5 md:px-8">
        <span className="text-xs font-bold uppercase tracking-[.25em] text-peach-deep">Who we are</span>
        <div ref={ref} className="mt-6">
          <p className="font-serif text-[clamp(1.85rem,4.4vw,3.6rem)] font-medium leading-[1.12] tracking-[-0.02em] text-primary">
            {words.map((w, i) => {
              const start = i / words.length;
              return (
                <Word key={i} progress={scrollYProgress} range={[start, start + 1 / words.length]}>
                  {w}
                </Word>
              );
            })}
          </p>
        </div>

        <div className="mt-20 grid gap-5 md:grid-cols-4">
          {cards.map((c, i) => (
            <motion.div
              key={c.title}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-80px' }}
              transition={{ duration: 0.7, delay: i * 0.1, ease: [0.22, 1, 0.36, 1] }}
              whileHover={{ y: -6 }}
              className={`group relative isolate overflow-hidden rounded-[36px] p-8 md:p-10 ${c.cls}`}
            >
              <span className={`grid h-14 w-14 place-items-center rounded-2xl shadow-sm transition-transform group-hover:rotate-[-8deg] group-hover:scale-110 ${c.iconCls}`}>
                <c.icon size={26} />
              </span>
              <h3 className="mt-10 font-serif text-3xl font-semibold text-primary">{c.title}</h3>
              <p className="mt-3 max-w-sm text-base leading-relaxed text-primary/70">{c.desc}</p>
              <span className="pointer-events-none absolute -z-10 -bottom-10 -right-10 h-40 w-40 rounded-full bg-white/40 transition-transform duration-700 group-hover:scale-150" />
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
