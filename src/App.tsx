import { useEffect } from 'react';
import Nav from './components/Nav';
import Hero from './components/Hero';
import About, { Marquee } from './components/About';
import Doctor from './components/Doctor';
import Services from './components/Services';
import Contact, { HoursBand, Footer } from './components/Contact';
import { startSmoothScroll } from './smooth';

export default function App() {
  useEffect(() => startSmoothScroll(), []);

  return (
    <div className="min-h-screen overflow-x-clip bg-cream font-sans text-ink">
      <Nav />
      <main>
        <Hero />
        <Marquee />
        <About />
        <Doctor />
        <Services />
        <HoursBand />
        <Contact />
      </main>
      <Footer />
    </div>
  );
}
