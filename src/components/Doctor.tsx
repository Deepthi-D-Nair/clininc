import { useRef, type ReactNode } from 'react';
import { motion, useInView, useScroll, useTransform, useReducedMotion } from 'motion/react';
import { CLINIC, EDUCATION, EXPERIENCE, openWhatsApp } from '../data';
import { EASE, FadeUp, Label, Reveal } from './ui';

export default function Doctor() {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const imgY = useTransform(scrollYProgress, [0, 1], reduce ? ['0%', '0%'] : ['-12%', '12%']);
  const frame = useRef<HTMLDivElement>(null);
  const shown = useInView(frame, { once: true, margin: '-15% 0px' });
  const nameX = useTransform(scrollYProgress, [0, 1], reduce ? ['0%', '0%'] : ['8%', '-18%']);

  return (
    <section id="doctor" ref={ref} className="relative overflow-hidden bg-ivory py-28 md:py-40">
      <motion.p
        style={{ x: nameX }}
        aria-hidden
        className="pointer-events-none absolute left-0 top-16 select-none whitespace-nowrap font-serif text-[20vw] italic leading-none text-ink/[.04]"
      >
        Dr. Neethu Mohan
      </motion.p>

      <div className="relative mx-auto grid max-w-[1400px] gap-16 px-5 md:px-10 lg:grid-cols-12 lg:gap-20">
        <div className="lg:col-span-5">
          <div ref={frame} className="lg:sticky lg:top-28">
            <motion.div
              initial={{ clipPath: 'inset(100% 0 0 0)' }}
              animate={shown || reduce ? { clipPath: 'inset(0% 0 0 0)' } : {}}
              transition={{ duration: 1.5, ease: [0.76, 0, 0.24, 1] }}
              className="relative aspect-[4/5] overflow-hidden rounded-[24px] bg-navy"
            >
              <motion.img
                style={{ y: imgY, scale: 1.25 }}
                src={CLINIC.doctorImage}
                alt={CLINIC.doctor}
                className="h-full w-full object-cover"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink/80 to-transparent p-6 pt-20 text-ivory">
                <p className="eyebrow text-ivory/60">Reg. No. {CLINIC.regNo}</p>
              </div>
            </motion.div>
          </div>
        </div>

        <div className="lg:col-span-7 lg:pt-10">
          <Label n="02">The specialist</Label>
          <h2 className="mt-8 font-serif text-[clamp(3.2rem,7vw,6.5rem)] leading-[.92] tracking-[-0.02em] text-ink">
            <Reveal>Dr. Neethu</Reveal>
            <Reveal delay={0.1} className="italic text-gold">Mohan</Reveal>
          </h2>
          <FadeUp delay={0.2}>
            <p className="eyebrow mt-8 text-ink/60">{CLINIC.credentials} · Consultant Paediatrician</p>
            <blockquote className="mt-10 max-w-xl font-serif text-[clamp(1.6rem,2.6vw,2.3rem)] leading-[1.2] text-ink/85">
              “Dedicated to providing compassionate, evidence-based care that nurtures the health and happiness of every child.”
            </blockquote>
          </FadeUp>

          <div className="mt-20 space-y-16">
            <Block title="Current practice">
              <Row a={EXPERIENCE.current.role} b={EXPERIENCE.current.hospital} c="Mornings" />
            </Block>
            <Block title="Qualifications">
              {EDUCATION.map((e) => <Row key={e.degree} a={e.degree} b={e.institution} c={e.batch.replace(' Batch', '')} />)}
            </Block>
            <Block title="Previous experience">
              {EXPERIENCE.previous.map((p) => <Row key={p} a={p} b="Paediatrics" />)}
            </Block>
          </div>

          <FadeUp className="mt-16">
            <button onClick={openWhatsApp} className="group inline-flex items-center gap-5 text-ink">
              <span className="font-serif text-3xl italic">Consult Dr. Neethu</span>
              <span className="grid h-14 w-14 place-items-center rounded-full border border-ink/25 transition-all duration-500 group-hover:border-gold group-hover:bg-gold group-hover:text-ivory">↗</span>
            </button>
          </FadeUp>
        </div>
      </div>
    </section>
  );
}

function Block({ title, children }: { title: string; children: ReactNode }) {
  return (
    <FadeUp>
      <p className="eyebrow mb-2 text-mist">{title}</p>
      <div className="border-t hairline">{children}</div>
    </FadeUp>
  );
}

function Row({ a, b, c }: { a: string; b: string; c?: string }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      whileInView={{ opacity: 1 }}
      viewport={{ once: true }}
      transition={{ duration: 0.8, ease: EASE }}
      className="group grid grid-cols-12 items-baseline gap-4 border-b hairline py-5 transition-colors hover:bg-paper/60"
    >
      <span className="col-span-12 font-serif text-2xl text-ink md:col-span-4">{a}</span>
      <span className="col-span-9 text-[15px] text-ink/60 md:col-span-6">{b}</span>
      <span className="col-span-3 text-right font-serif text-lg italic text-gold md:col-span-2">{c}</span>
    </motion.div>
  );
}
