import React, { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { ArrowUpLeft, ArrowUpRight, Heart, Instagram, Menu, MessageCircle, Scale, X } from 'lucide-react';
import { gsap, ScrollTrigger, prefersReducedMotion, MAQAM_CINEMATIC } from '../lib/motion';
import { useApp } from '../context/AppContext';
import { NativeBridge } from './NativeBridge';
import { InstallAppButton } from './InstallAppButton';
import { UpdatePrompt } from './UpdatePrompt';

export const BrandMark: React.FC = () => (
  <svg width="28" height="28" viewBox="0 0 64 64" fill="none" aria-hidden="true">
    <path d="M12 48h40M16 36h32M22 24h20M32 10v38" stroke="#B8935A" strokeWidth="3" />
    <rect x="6" y="6" width="52" height="52" stroke="#B8935A" strokeOpacity="0.4" strokeWidth="1.5" />
  </svg>
);

export const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { lang, toggleLang, t, favorites, compareList, toast } = useApp();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const progressRef = useRef<HTMLDivElement | null>(null);
  const drawerRef = useRef<HTMLDivElement | null>(null);
  const location = useLocation();
  const isHome = location.pathname === '/';
  const ArrowIcon = lang === 'ar' ? ArrowUpLeft : ArrowUpRight;

  // Single ScrollTrigger driving the header state & top progress scaleX via quickSetter (zero React re-renders)
  useEffect(() => {
    const bar = progressRef.current;
    const setScale = bar ? gsap.quickSetter(bar, 'scaleX') : null;
    const st = ScrollTrigger.create({
      start: 0,
      end: 'max',
      onUpdate: (self) => {
        if (setScale) setScale(self.progress);
        const nowScrolled = self.scroll() > 36;
        setScrolled((prev) => (prev === nowScrolled ? prev : nowScrolled));
      },
    });
    return () => st.kill();
  }, [location.pathname]);

  useEffect(() => {
    setMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [location.pathname]);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : '';
    if (menuOpen && drawerRef.current && !prefersReducedMotion()) {
      const ctx = gsap.context(() => {
        gsap.fromTo(
          drawerRef.current,
          { opacity: 0 },
          { opacity: 1, duration: 0.28, ease: 'power2.out' }
        );
        gsap.fromTo(
          '.mobile-drawer-link',
          { y: 18, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.45, stagger: 0.035, ease: MAQAM_CINEMATIC, delay: 0.06 }
        );
      }, drawerRef);
      return () => {
        ctx.revert();
        document.body.style.overflow = '';
      };
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [menuOpen]);

  const navItems = [
    { to: '/projects', label: t('المشاريع', 'Projects') },
    { to: '/units', label: t('الوحدات', 'Residences') },
    { to: '/masterplan', label: t('المخطط العام', 'Masterplan') },
    { to: '/virtual-tour', label: t('الجولة الافتراضية', 'Virtual Tour') },
    { to: '/amenities', label: t('المرافق', 'Amenities') },
    { to: '/investment', label: t('الاستثمار', 'Investment') },
    { to: '/about', label: t('عن مَقَام', 'About') },
  ];

  return (
    <>
      <a className="skip-link" href="#main-content">
        {t('انتقل إلى المحتوى الرئيسي', 'Skip to main content')}
      </a>

      <NativeBridge />
      <UpdatePrompt />
      <header className={`site-header ${scrolled ? 'scrolled' : ''} ${!isHome ? 'solid' : ''}`}>
        <div ref={progressRef} className="scroll-progress-bar" aria-hidden="true" />
        <div className="header-inner">
          <Link to="/" className="brand-mark" aria-label="MAQAM Home">
            <BrandMark />
            <span className="brand-wordmark">
              <strong>مَقَام</strong>
              <span>MAQAM</span>
            </span>
          </Link>

          <nav className="nav-links" aria-label={t('التنقل الرئيسي', 'Main Navigation')}>
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="header-actions">
            <button
              type="button"
              onClick={toggleLang}
              className="lang-toggle"
              aria-label={t('تبديل اللغة إلى الإنجليزية', 'Switch language to Arabic')}
              id="btn-lang-toggle"
            >
              {lang === 'ar' ? 'EN' : 'عربي'}
            </button>

            <Link
              to="/favorites"
              className="icon-btn"
              aria-label={t('المفضلة', 'Favorites')}
              id="nav-favorites-btn"
            >
              <Heart size={17} />
              {favorites.length > 0 && <span className="badge-count">{favorites.length}</span>}
            </Link>

            <Link to="/book-tour" className="btn btn-primary btn-sm header-desktop-cta" id="header-book-tour">
              {t('احجز جولة', 'Book Tour')}
            </Link>

            <button
              type="button"
              className="icon-btn menu-btn"
              aria-label={t('فتح القائمة', 'Open menu')}
              onClick={() => setMenuOpen(true)}
              id="btn-mobile-menu"
            >
              <Menu size={19} />
            </button>
          </div>
        </div>
      </header>

      {menuOpen && (
        <div ref={drawerRef} className="mobile-drawer" role="dialog" aria-modal="true" aria-label={t('القائمة', 'Navigation menu')}>
          <div className="flex-between">
            <Link to="/" className="brand-mark" onClick={() => setMenuOpen(false)}>
              <BrandMark />
              <span className="brand-wordmark">
                <strong>مَقَام</strong>
                <span>MAQAM</span>
              </span>
            </Link>
            <button
              type="button"
              className="icon-btn"
              onClick={() => setMenuOpen(false)}
              aria-label={t('إغلاق القائمة', 'Close menu')}
            >
              <X size={20} />
            </button>
          </div>

          <nav className="mobile-drawer-nav">
            {[
              { to: '/', label: t('الرئيسية', 'Home') },
              ...navItems,
              { to: '/favorites', label: t('المفضلة والمقارنة', 'Favorites & Compare') },
              { to: '/download', label: t('تحميل التطبيق', 'Download App') },
              { to: '/contact', label: t('التواصل', 'Contact') },
              { to: '/book-tour', label: t('حجز جولة خاصة', 'Book Private Tour') },
              { to: '/admin', label: t('لوحة الإدارة', 'Admin CMS') },
            ].map((item) => (
              <Link key={item.to} to={item.to} className="mobile-drawer-link">
                <span>{item.label}</span>
                <ArrowIcon size={20} />
              </Link>
            ))}
          </nav>

          <InstallAppButton variant="drawer" />
          <p className="muted" style={{ fontSize: '0.8rem', margin: 0 }}>
            {t(
              'مشروع تجريبي تصوري — جميع البيانات والعقارات نموذج عرض رقمي.',
              'Conceptual showcase — fictional properties and demo data.'
            )}
          </p>
        </div>
      )}

      <main id="main-content">{children}</main>

      <footer className="site-footer">
        <div className="container">
          <div className="footer-grid">
            <div className="stack-sm">
              <div className="brand-mark">
                <BrandMark />
                <span className="brand-wordmark">
                  <strong>مَقَام</strong>
                  <span>MAQAM</span>
                </span>
              </div>
              <p className="muted" style={{ maxWidth: '34ch', fontSize: '0.9rem', margin: '0.5rem 0 0' }}>
                {t(
                  'حيث يسكن الضوء في الحجر. تجربة عقارية سينمائية تصورية تستعرض عمارة الترافرتين والبازلت على رأس السَّديم.',
                  'Where light inhabits stone. A conceptual cinematic real estate showcase exploring cantilevered travertine and basalt architecture.'
                )}
              </p>
              <div className="concept-notice" style={{ maxWidth: '40ch', marginTop: '0.75rem' }}>
                {t(
                  'تنويه: مشروع تجريبي تصوري — الأسعار والوحدات والبيانات لأغراض العرض التقني فقط.',
                  'Notice: Conceptual demonstration project — prices, units, and data are fictional.'
                )}
              </div>
              <div className="footer-social" aria-label={t('التواصل المباشر', 'Direct Contact')}>
                <a
                  href="https://instagram.com/u0ttl"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={t('حساب إنستغرام u0ttl', 'Instagram @u0ttl')}
                >
                  <Instagram size={15} />
                  <span dir="ltr">@u0ttl</span>
                </a>
                <a
                  href="https://wa.me/967776776381"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={t('تواصل عبر واتساب +967776776381', 'WhatsApp +967776776381')}
                >
                  <MessageCircle size={15} />
                  <span className="tabular" dir="ltr">+967 776 776 381</span>
                </a>
                <InstallAppButton />
              </div>
            </div>

            <div>
              <h3 className="footer-heading">{t('الاستكشاف', 'Explore')}</h3>
              <ul className="footer-list">
                <li><Link to="/projects">{t('المشاريع العقارية', 'Projects')}</Link></li>
                <li><Link to="/units">{t('استكشاف الوحدات', 'Explore Residences')}</Link></li>
                <li><Link to="/masterplan">{t('المخطط العام التفاعلي', 'Interactive Masterplan')}</Link></li>
                <li><Link to="/virtual-tour">{t('الجولة الافتراضية', 'Virtual Tour')}</Link></li>
                <li><Link to="/amenities">{t('المرافق ونمط الحياة', 'Amenities & Lifestyle')}</Link></li>
              </ul>
            </div>

            <div>
              <h3 className="footer-heading">{t('الدراسة والتواصل', 'Advisory')}</h3>
              <ul className="footer-list">
                <li><Link to="/about">{t('عن مَقَام', 'About MAQAM')}</Link></li>
                <li><Link to="/investment">{t('الاستثمار العقاري', 'Investment Brief')}</Link></li>
                <li><Link to="/book-tour">{t('طلب حجز جولة خاصة', 'Book Private Tour')}</Link></li>
                <li><Link to="/contact">{t('تواصل معنا', 'Contact')}</Link></li>
                <li><Link to="/favorites">{t('المفضلة والمقارنة', 'Favorites & Compare')}</Link></li>
              </ul>
            </div>

            <div>
              <h3 className="footer-heading">{t('الإدارة والقانوني', 'Governance')}</h3>
              <ul className="footer-list">
                <li><Link to="/download">{t('مركز تحميل التطبيق', 'Download App Center')}</Link></li>
                <li><Link to="/privacy">{t('سياسة الخصوصية', 'Privacy Policy')}</Link></li>
                <li><Link to="/terms">{t('شروط الاستخدام', 'Terms of Use')}</Link></li>
                <li><Link to="/admin">{t('لوحة إدارة المحتوى (CMS)', 'Admin Console (CMS)')}</Link></li>
              </ul>
            </div>
          </div>

          <div className="footer-bottom">
            <span>© 2026 مَقَام | MAQAM — {t('نموذج استوديو عقاري سينمائي تصوري', 'Conceptual Cinematic Real Estate Studio Showcase')}</span>
            <span className="tabular">AR · EN · RTL/LTR</span>
          </div>
        </div>
      </footer>

      {compareList.length > 0 && location.pathname !== '/favorites' && (
        <div className="compare-bar" role="status" aria-live="polite">
          <Scale size={17} color="#D8BC8E" />
          <span style={{ fontSize: '0.84rem' }}>
            {t(`مقارنة (${compareList.length}/3)`, `Compare (${compareList.length}/3)`)}
          </span>
          <Link to="/favorites#compare" className="btn btn-primary btn-sm">
            {t('اعرض المقارنة', 'View Compare')}
          </Link>
        </div>
      )}

      {toast && (
        <div className="toast" role="status" aria-live="polite">
          {toast}
        </div>
      )}
    </>
  );
};
