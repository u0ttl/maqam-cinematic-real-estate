import React, { useEffect } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import { gsap, ScrollTrigger, refreshScrollTriggers } from './lib/motion';
import { Layout } from './components/Layout';
import { HomePage } from './pages/HomePage';
import { ProjectsPage } from './pages/ProjectsPage';
import { ProjectDetailPage } from './pages/ProjectDetailPage';
import { UnitsPage } from './pages/UnitsPage';
import { UnitDetailPage } from './pages/UnitDetailPage';
import { VirtualTourPage } from './pages/VirtualTourPage';
import { AmenitiesPage } from './pages/AmenitiesPage';
import { MasterplanPage } from './pages/MasterplanPage';
import { AboutPage } from './pages/AboutPage';
import { InvestmentPage } from './pages/InvestmentPage';
import { ContactPage } from './pages/ContactPage';
import { BookTourPage } from './pages/BookTourPage';
import { FavoritesPage } from './pages/FavoritesPage';
import { LegalPage } from './pages/LegalPage';
import { AdminPage } from './pages/AdminPage';
import { DownloadPage } from './pages/DownloadPage';

export default function App() {
  const location = useLocation();

  // Unified GSAP ticker + Lenis smooth scroll on fine-pointer desktop ONLY.
  // Eliminates duplicate requestAnimationFrame loops and keeps ScrollTrigger frame-locked.
  // Mobile touch & prefers-reduced-motion use pure native scrolling.
  useEffect(() => {
    const mm = gsap.matchMedia();

    mm.add('(min-width: 1024px) and (pointer: fine) and (prefers-reduced-motion: no-preference)', () => {
      let active = true;
      let lenisInstance: { destroy: () => void } | null = null;
      let tickFn: ((time: number) => void) | null = null;

      import('lenis').then(({ default: Lenis }) => {
        if (!active) return;
        const lenis = new Lenis({
          duration: 1.0,
          easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
          smoothWheel: true,
        });
        lenisInstance = lenis;
        lenis.on('scroll', ScrollTrigger.update);
        tickFn = (time: number) => {
          lenis.raf(time * 1000);
        };
        gsap.ticker.add(tickFn);
        gsap.ticker.lagSmoothing(0);
      });

      return () => {
        active = false;
        if (tickFn) gsap.ticker.remove(tickFn);
        gsap.ticker.lagSmoothing(500, 33);
        lenisInstance?.destroy();
        lenisInstance = null;
      };
    });

    return () => {
      mm.revert();
    };
  }, []);

  // Re-sync ScrollTrigger cleanly on route changes
  useEffect(() => {
    const id = window.setTimeout(() => refreshScrollTriggers(), 120);
    return () => window.clearTimeout(id);
  }, [location.pathname]);

  return (
    <Layout>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/projects" element={<ProjectsPage />} />
        <Route path="/projects/:slug" element={<ProjectDetailPage />} />
        <Route path="/units" element={<UnitsPage />} />
        <Route path="/units/:id" element={<UnitDetailPage />} />
        <Route path="/virtual-tour" element={<VirtualTourPage />} />
        <Route path="/amenities" element={<AmenitiesPage />} />
        <Route path="/masterplan" element={<MasterplanPage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/investment" element={<InvestmentPage />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="/book-tour" element={<BookTourPage />} />
        <Route path="/favorites" element={<FavoritesPage />} />
        <Route path="/privacy" element={<LegalPage mode="privacy" />} />
        <Route path="/terms" element={<LegalPage mode="terms" />} />
        <Route path="/admin" element={<AdminPage />} />
        <Route path="/download" element={<DownloadPage />} />
        <Route path="*" element={<HomePage />} />
      </Routes>
    </Layout>
  );
}
