import React, { useEffect } from 'react';
import { Route, Routes } from 'react-router-dom';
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

export default function App() {
  // Subtle Lenis smooth scroll on desktop pointer devices (respects prefers-reduced-motion)
  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isTouch = window.matchMedia('(pointer: coarse)').matches;
    if (reduced || isTouch) return;

    let rafId = 0;
    let destroyFn: (() => void) | null = null;
    import('lenis').then(({ default: Lenis }) => {
      const lenis = new Lenis({ duration: 1.05, smoothWheel: true });
      const raf = (time: number) => {
        lenis.raf(time);
        rafId = requestAnimationFrame(raf);
      };
      rafId = requestAnimationFrame(raf);
      destroyFn = () => {
        cancelAnimationFrame(rafId);
        lenis.destroy();
      };
    });
    return () => {
      destroyFn?.();
    };
  }, []);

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
        <Route path="*" element={<HomePage />} />
      </Routes>
    </Layout>
  );
}
