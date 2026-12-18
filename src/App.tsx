import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence } from 'motion/react';
import Nav from './components/Nav';
import Hero from './components/Hero';
import About from './components/About';
import Doctor from './components/Doctor';
import Services from './components/Services';
import Contact, { Marquee, Footer } from './components/Contact';
import { Cursor, Preloader } from './components/ui';
import { startSmoothScroll } from './smooth';

export default function App() {
  const [loading, setLoading] = useState(() => !sessionStorage.getItem('pc_seen'));
  const done = useCallback(() => {
    try { sessionStorage.setItem('pc_seen', '1'); } catch {}
    setLoading(false);
  }, []);

  useEffect(() => startSmoothScroll(), []);
  useEffect(() => {
    document.body.style.overflow = loading ? 'hidden' : '';
  }, [loading]);

  return (
    <div className="min-h-screen overflow-x-clip bg-paper font-sans text-ink">
      <AnimatePresence>{loading && <Preloader onDone={done} />}</AnimatePresence>
      <Cursor />
      <Nav />
      <main>
        <Hero ready={!loading} />
        <About />
        <Doctor />
        <Services />
        <Marquee />
        <Contact />
      </main>
      <Footer />
    </div>
  );
}
