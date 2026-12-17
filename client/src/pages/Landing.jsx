import React, { useEffect } from 'react';
import Nav from '../components/landing/Nav';
import Hero from '../components/landing/Hero';
import Marquee from '../components/landing/Marquee';
import Bento from '../components/landing/Bento';
import Showcase from '../components/landing/Showcase';
import VideoSection from '../components/landing/VideoSection';
import Roles from '../components/landing/Roles';
import Stats from '../components/landing/Stats';
import CTAFinal from '../components/landing/CTAFinal';
import Footer from '../components/landing/Footer';

/**
 * Public marketing homepage — warm editorial style
 * (Instrument Serif display + Instrument Sans UI, paper/ink/clay palette).
 */
const Landing = () => {
  useEffect(() => {
    // Reveal-on-scroll for every .reveal element on the page
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add('is-visible');
            io.unobserve(e.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );
    document.querySelectorAll('.reveal').forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  return (
    <div className="min-h-screen bg-paper text-ink antialiased selection:bg-clay selection:text-paper">
      <Nav />
      <main>
        <Hero />
        <Marquee />
        <Bento />
        <Showcase />
        <VideoSection />
        <Roles />
        <Stats />
        <CTAFinal />
      </main>
      <Footer />
    </div>
  );
};

export default Landing;
