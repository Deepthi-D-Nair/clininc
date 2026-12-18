import { useRef } from 'react';
import { motion, useScroll, useTransform, type MotionValue } from 'motion/react';
import { Counter, FadeUp, Label } from './ui';

const STATEMENT =
  'A paediatric specialty clinic in Cherthala, where every visit is defined by professionalism, empathy and expertise — so your child feels safe, and you leave with confidence.';

function Word({ w, p, r }: { w: string; p: MotionValue<number>; r: [number, number] }) {
  const opacity = useTransform(p, r, [0.12, 1]);
  return <motion.span style={{ opacity }} className="mr-[.24em] inline-block">{w}</motion.span>;
}

const STATS = [
  { n: 5, s: '+', label: 'Years of paediatric practice' },
  { n: 6, s: '', label: 'Specialised child-care services' },
  { n: 6, s: '', label: 'Days a week — evening OPD' },
  { n: 2, s: '', label: 'Degrees — MBBS & DNB Paediatrics' },
];

const VALUES = [
  { t: 'Five-star rated', d: 'Highly recommended paediatric care in the region.' },
  { t: 'Child-friendly', d: 'A warm environment designed to make children feel safe.' },
  { t: 'Ethical care', d: 'Transparent and evidence-based medical treatments.' },
];

export default function About() {
  const ref = useRef<HTMLParagraphElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.85', 'end 0.4'] });
  const words = STATEMENT.split(' ');

  return (
    <section id="about" className="relative bg-paper pb-28 pt-32 md:pb-40 md:pt-44">
      <div className="mx-auto max-w-[1400px] px-5 md:px-10">
        <div className="grid gap-10 md:grid-cols-12">
          <div className="md:col-span-3"><Label n="01">The clinic</Label></div>
          <p ref={ref} className="font-serif text-[clamp(2rem,4.6vw,4.4rem)] leading-[1.05] tracking-[-0.01em] text-ink md:col-span-9">
            {words.map((w, i) => (
              <Word key={i} w={w} p={scrollYProgress} r={[i / words.length, (i + 1) / words.length]} />
            ))}
          </p>
        </div>

        <div className="mt-24 grid grid-cols-2 border-t hairline md:mt-32 md:grid-cols-4">
          {STATS.map((s, i) => (
            <FadeUp key={s.label} delay={i * 0.08} className={`border-b hairline py-8 pr-6 md:border-b-0 md:py-10 ${i % 2 === 0 ? 'border-r md:border-r' : 'md:border-r'} ${i === 3 ? 'md:border-r-0' : ''} ${i > 0 ? 'md:pl-8' : ''} ${i % 2 === 1 ? 'pl-6 md:pl-8' : ''}`}>
              <p className="font-serif text-6xl leading-none text-ink md:text-7xl">
                <Counter to={s.n} suffix={s.s} />
              </p>
              <p className="mt-4 max-w-[14rem] text-sm leading-relaxed text-mist">{s.label}</p>
            </FadeUp>
          ))}
        </div>

        <div className="mt-24 grid gap-px overflow-hidden rounded-[28px] bg-line md:mt-32 md:grid-cols-3">
          {VALUES.map((v, i) => (
            <FadeUp key={v.t} delay={i * 0.1} className="group relative bg-ivory p-10 transition-colors duration-700 hover:bg-ink md:p-12">
              <span className="font-serif text-lg italic text-gold">0{i + 1}</span>
              <h3 className="mt-16 font-serif text-4xl text-ink transition-colors duration-700 group-hover:text-ivory">{v.t}</h3>
              <p className="mt-4 max-w-xs text-[15px] leading-relaxed text-ink/60 transition-colors duration-700 group-hover:text-ivory/60">{v.d}</p>
            </FadeUp>
          ))}
        </div>
      </div>
    </section>
  );
}
