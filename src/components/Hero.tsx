import { useRef } from 'react';
import { motion, useScroll, useTransform, useReducedMotion } from 'motion/react';
import { CLINIC, openWhatsApp } from '../data';
import { scrollToId } from '../smooth';
import { EASE, Magnetic } from './ui';

export default function Hero({ ready }: { ready: boolean }) {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] });

  // The full-bleed frame shrinks into a rounded card while the photo drifts slower than the page
  const inset = useTransform(
    scrollYProgress,
    [0, 1],
    reduce ? ['inset(0% 0% 0% 0% round 0px)', 'inset(0% 0% 0% 0% round 0px)'] : ['inset(0% 0% 0% 0% round 0px)', 'inset(7% 4% 7% 4% round 32px)'],
  );
  const imgY = useTransform(scrollYProgress, [0, 1], ['0%', reduce ? '0%' : '22%']);
  const textY = useTransform(scrollYProgress, [0, 1], ['0%', reduce ? '0%' : '-35%']);
  const fade = useTransform(scrollYProgress, [0, 0.5], [1, 0]);

  const lines = ['Gentle care,', 'expert hands.'];

  return (
    <section id="home" ref={ref} className="relative h-[100svh] min-h-[680px] bg-paper">
      <motion.div style={{ clipPath: inset }} className="grain absolute inset-0 overflow-hidden bg-ink">
        <motion.div style={{ y: imgY }} className="absolute inset-0">
          <motion.img
            initial={{ scale: 1.25 }}
            animate={ready ? { scale: 1.06 } : {}}
            transition={{ duration: 2.6, ease: EASE }}
            src={CLINIC.heroImage}
            alt="A child in gentle paediatric care"
            className="h-full w-full object-cover object-[70%_center]"
            referrerPolicy="no-referrer"
          />
        </motion.div>
        <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/50 to-ink/25" />
        <div className="absolute inset-0 bg-gradient-to-r from-ink/75 via-ink/10 to-transparent" />
      </motion.div>

      <motion.div style={{ y: textY, opacity: fade }} className="relative z-10 mx-auto flex h-full max-w-[1400px] flex-col justify-end px-5 pb-10 md:px-10 md:pb-14">
        <motion.p
          initial={{ opacity: 0 }}
          animate={ready ? { opacity: 1 } : {}}
          transition={{ delay: 0.6, duration: 1 }}
          className="eyebrow mb-6 flex items-center gap-4 text-ivory/70"
        >
          <span className="h-px w-10 bg-gold" /> Paediatric specialty clinic · Cherthala
        </motion.p>

        <h1 className="font-serif text-[clamp(3.4rem,11vw,10.5rem)] leading-[.88] tracking-[-0.02em] text-ivory">
          {lines.map((l, i) => (
            <span key={l} className="block overflow-hidden pb-[.08em]">
              <motion.span
                className={`block ${i === 1 ? 'italic text-gold-soft' : ''}`}
                initial={{ y: '110%' }}
                animate={ready ? { y: 0 } : {}}
                transition={{ duration: 1.3, delay: 0.15 + i * 0.12, ease: EASE }}
              >
                {l}
              </motion.span>
            </span>
          ))}
        </h1>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={ready ? { opacity: 1, y: 0 } : {}}
          transition={{ delay: 0.8, duration: 1.1, ease: EASE }}
          className="mt-10 grid gap-8 border-t border-ivory/20 pt-8 md:grid-cols-12 md:items-end"
        >
          <p className="max-w-md text-[15px] leading-relaxed text-ivory/75 md:col-span-5">
            Compassionate, evidence-based care for newborns, infants and children — led by {CLINIC.doctor}, {CLINIC.credentials}.
          </p>
          <dl className="grid grid-cols-2 gap-6 text-ivory md:col-span-4">
            <div>
              <dt className="eyebrow text-ivory/45">Evening OPD</dt>
              <dd className="mt-2 font-serif text-2xl">Mon–Sat · 5–7 PM</dd>
            </div>
            <div>
              <dt className="eyebrow text-ivory/45">Call</dt>
              <dd className="mt-2 font-serif text-2xl"><a href={`tel:${CLINIC.phoneTel}`}>{CLINIC.phoneDisplay}</a></dd>
            </div>
          </dl>
          <div className="hidden md:col-span-3 md:flex md:justify-end">
            <Magnetic onClick={openWhatsApp} className="grid h-32 w-32 place-items-center rounded-full bg-gold text-center text-[13px] font-semibold leading-tight text-ink transition-colors duration-500 hover:bg-ivory">
              Book a<br />visit ↗
            </Magnetic>
          </div>
          <button onClick={openWhatsApp} className="rounded-full bg-gold py-4 text-sm font-semibold text-ink md:hidden">
            Book a visit on WhatsApp ↗
          </button>
        </motion.div>
      </motion.div>

      <motion.button
        style={{ opacity: fade }}
        onClick={() => scrollToId('about')}
        className="eyebrow absolute right-10 top-1/2 z-10 hidden -translate-y-1/2 items-center gap-3 text-ivory/50 [writing-mode:vertical-rl] lg:flex"
      >
        Scroll
        <span className="relative h-16 w-px overflow-hidden bg-ivory/20">
          <motion.span className="absolute inset-x-0 top-0 h-1/2 bg-gold" animate={{ y: ['-100%', '200%'] }} transition={{ repeat: Infinity, duration: 1.8, ease: 'easeInOut' }} />
        </span>
      </motion.button>
    </section>
  );
}
