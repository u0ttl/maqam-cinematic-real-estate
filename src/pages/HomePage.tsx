import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Compass, Eye, Film, X } from 'lucide-react';
import { api } from '../api';
import type { MaterialItem, Project, Unit } from '../types';
import { useApp } from '../context/AppContext';
import { UnitCard } from '../components/UnitCard';
import { DaylightStage } from '../components/DaylightStage';
import { gsap, ScrollTrigger, MOTION_MEDIA, MAQAM_CINEMATIC, MAQAM_EASE, splitEditorialLines } from '../lib/motion';

const HERO_FRAMES = [
  {
    id: 'golden',
    src: '/images/hero-golden-hour.webp',
    srcMobile: '/images/hero-golden-hour-800.webp',
    labelAr: 'الغروب',
    labelEn: 'Golden Hour',
  },
  {
    id: 'twilight',
    src: '/images/hero-twilight-blue.webp',
    srcMobile: '/images/hero-twilight-blue-800.webp',
    labelAr: 'الغسق',
    labelEn: 'Blue Hour',
  },
  {
    id: 'dawn',
    src: '/images/hero-dawn-aerial.webp',
    srcMobile: '/images/hero-dawn-aerial-800.webp',
    labelAr: 'الفجر',
    labelEn: 'Dawn',
  },
];

const INTERIOR_SCENES = [
  {
    id: 'living',
    titleAr: 'الصالة المزدوجة',
    titleEn: 'Living Gallery',
    descAr: 'جدران ترافرتين مصقولة بارتفاع مزدوج وموقد بازلتي ينفتحان مباشرة على مسبح المرآة والأفق البحري.',
    descEn: 'Double-height honed travertine walls and a dark basalt hearth opening directly onto the infinity pool and sea horizon.',
    img: '/images/int-living-gallery.webp',
    areaAr: '85 م²',
    areaEn: '85 m²',
  },
  {
    id: 'kitchen',
    titleAr: 'المطبخ والطعام',
    titleEn: 'Kitchen & Dining',
    descAr: 'جزيرة مطبخ منحوتة من قطعة ترافرتين بطول 5 أمتار مع خزائن بلوط مدخّن تخفي الأجهزة بالكامل.',
    descEn: 'A sculpted 5-meter monolithic travertine island paired with smoked-oak pocket millwork and sea-facing dining.',
    img: '/images/int-kitchen-dining.webp',
    areaAr: '58 م²',
    areaEn: '58 m²',
  },
  {
    id: 'master',
    titleAr: 'الجناح الرئيسي',
    titleEn: 'Master Suite',
    descAr: 'غرفة نوم معلّقة بواجهة زجاجية زاوية تمتد نحو البحر المفتوح مع سقف بلوط مدخّن وشرائح برونز للخصوصية.',
    descEn: 'A cantilevered corner-glass suite poised above the cliff with smoked-oak soffits and bronze privacy louvers.',
    img: '/images/int-master-suite.webp',
    areaAr: '64 م²',
    areaEn: '64 m²',
  },
  {
    id: 'spa',
    titleAr: 'حمام السبا الحجري',
    titleEn: 'Stone Spa Bath',
    descAr: 'حوض استحمام منحوت من الترافرتين يطل مباشرة على فناء زيتون خاص والبحر في هدوء تام.',
    descEn: 'A freestanding carved travertine soaking vessel oriented toward a secluded olive courtyard and coastal mist.',
    img: '/images/int-spa-bathroom.webp',
    areaAr: '36 م²',
    areaEn: '36 m²',
  },
];

export const HomePage: React.FC = () => {
  const { lang, t, content, formatPrice, showToast } = useApp();
  const [heroIdx, setHeroIdx] = useState(0);
  const [projects, setProjects] = useState<Project[]>([]);
  const [featuredUnits, setFeaturedUnits] = useState<Unit[]>([]);
  const [materials, setMaterials] = useState<MaterialItem[]>([]);
  const [activeInterior, setActiveInterior] = useState(0);
  const [activeMaterial, setActiveMaterial] = useState(0);
  const [reelOpen, setReelOpen] = useState(false);

  const [qName, setQName] = useState('');
  const [qEmail, setQEmail] = useState('');
  const [qPhone, setQPhone] = useState('');
  const [qDate, setQDate] = useState('2027-02-10');
  const [qStatus, setQStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [qError, setQError] = useState('');

  const pageRef = useRef<HTMLDivElement | null>(null);
  const heroTitleRef = useRef<HTMLHeadingElement | null>(null);
  const heroMediaRef = useRef<HTMLDivElement | null>(null);
  const interiorImgRef = useRef<HTMLImageElement | null>(null);
  const materialImgRef = useRef<HTMLImageElement | null>(null);
  const reelBtnRef = useRef<HTMLButtonElement | null>(null);
  const reelCloseRef = useRef<HTMLButtonElement | null>(null);
  const Arrow = lang === 'ar' ? ArrowLeft : ArrowRight;

  const [sectionErrors, setSectionErrors] = useState<{ projects?: boolean; units?: boolean; materials?: boolean }>({});

  const loadHomeSections = () => {
    let cancelled = false;
    setSectionErrors({});
    Promise.allSettled([api.getProjects(), api.getUnits({ status: 'available' }), api.getMaterials()]).then(
      ([pRes, uRes, mRes]) => {
        if (cancelled) return;
        const nextErrors: { projects?: boolean; units?: boolean; materials?: boolean } = {};
        if (pRes.status === 'fulfilled') setProjects(pRes.value);
        else nextErrors.projects = true;
        if (uRes.status === 'fulfilled') setFeaturedUnits(uRes.value.slice(0, 3));
        else nextErrors.units = true;
        if (mRes.status === 'fulfilled') setMaterials(mRes.value);
        else nextErrors.materials = true;
        setSectionErrors(nextErrors);
      }
    );
    return () => {
      cancelled = true;
    };
  };

  useEffect(() => {
    document.title = t('مَقَام | MAQAM — حيث يسكن الضوء في الحجر', 'MAQAM | مَقَام — Where Light Inhabits Stone');
    return loadHomeSections();
  }, [lang]);

  // Unified GSAP Cinematic Choreography (matchMedia for Desktop / Mobile / Reduced Motion)
  useEffect(() => {
    const root = pageRef.current;
    if (!root) return;

    const mm = gsap.matchMedia();

    // Shared desktop cinematic storytelling
    mm.add(MOTION_MEDIA.desktop, () => {
      // Scene 01 Hero — keep H1 immediately legible (LCP-safe), gentle subtle depth settle
      const heroTl = gsap.timeline({ defaults: { ease: MAQAM_CINEMATIC } });
      heroTl
        .fromTo(
          '.hero-media img',
          { scale: 1.07 },
          { scale: 1.01, duration: 1.6, ease: 'power2.out' },
          0
        )
        .fromTo(
          '.hero-eyebrow-anim, .hero-actions, .hero-frame-switcher',
          { y: 16, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.75, stagger: 0.08, clearProps: 'transform' },
          0.08
        );

      // Scene 01 Scroll-linked parallax depth on hero photograph
      gsap.to('.hero-media', {
        yPercent: 12,
        ease: 'none',
        scrollTrigger: {
          trigger: '.hero-cinematic',
          start: 'top top',
          end: 'bottom top',
          scrub: 0.6,
        },
      });

      // Subtle pointer depth via gsap.quickTo (desktop fine pointer only, zero React re-renders)
      if (heroMediaRef.current) {
        const qx = gsap.quickTo(heroMediaRef.current, 'x', { duration: 0.9, ease: 'power3.out' });
        const qy = gsap.quickTo(heroMediaRef.current, 'y', { duration: 0.9, ease: 'power3.out' });
        const onMove = (e: PointerEvent) => {
          const rx = (e.clientX / window.innerWidth - 0.5) * -14;
          const ry = (e.clientY / window.innerHeight - 0.5) * -8;
          qx(rx);
          qy(ry);
        };
        window.addEventListener('pointermove', onMove, { passive: true });
        return () => window.removeEventListener('pointermove', onMove);
      }
    });

    // Cross-device subtle ScrollTrigger scenes
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      // Scene 02 Ethos — Arabic-safe SplitText by lines + clip-path aperture plate
      const ethosTitle = root.querySelector('.ethos-title');
      const split = splitEditorialLines(ethosTitle, lang);
      if (split) {
        gsap.from(split.targets, {
          yPercent: 105,
          opacity: 0,
          duration: 0.85,
          stagger: 0.09,
          ease: MAQAM_CINEMATIC,
          scrollTrigger: {
            trigger: ethosTitle,
            start: 'top 84%',
            once: true,
          },
        });
      }

      gsap.fromTo(
        '.full-bleed-plate',
        { clipPath: 'inset(6% 4% 6% 4%)' },
        {
          clipPath: 'inset(0% 0% 0% 0%)',
          ease: 'none',
          scrollTrigger: {
            trigger: '.full-bleed-plate',
            start: 'top 90%',
            end: 'center 52%',
            scrub: 0.5,
          },
        }
      );

      gsap.fromTo(
        '.full-bleed-plate img',
        { scale: 1.08, yPercent: -4 },
        {
          scale: 1.01,
          yPercent: 4,
          ease: 'none',
          scrollTrigger: {
            trigger: '.full-bleed-plate',
            start: 'top bottom',
            end: 'bottom top',
            scrub: 0.5,
          },
        }
      );

      // Scene 03–09 Architectural editorial reveals (once, GPU transform + opacity only)
      ScrollTrigger.batch('.gs-reveal', {
        start: 'top 86%',
        once: true,
        onEnter: (batch) => {
          gsap.fromTo(
            batch,
            { y: 26, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: 0.85,
              stagger: 0.1,
              ease: MAQAM_EASE,
              clearProps: 'transform',
            }
          );
        },
      });

      // Scene 04 Desktop asymmetric parallax differential across portfolio columns
      if (window.matchMedia('(min-width: 1024px)').matches) {
        const p1 = root.querySelector('.portfolio-item-1');
        if (p1) {
          gsap.fromTo(
            p1,
            { y: 36 },
            {
              y: -28,
              ease: 'none',
              scrollTrigger: {
                trigger: '.portfolio-grid',
                start: 'top bottom',
                end: 'bottom top',
                scrub: 0.6,
              },
            }
          );
        }
      }

      // Scene 09 Atmospheric depth backdrop parallax
      const nightBg = root.querySelector('.closing-backdrop');
      if (nightBg) {
        gsap.fromTo(
          nightBg,
          { yPercent: -8 },
          {
            yPercent: 8,
            ease: 'none',
            scrollTrigger: {
              trigger: '.closing-scene',
              start: 'top bottom',
              end: 'bottom top',
              scrub: 0.5,
            },
          }
        );
      }

      return () => {
        split?.revert();
      };
    });

    // Reduced motion: guarantee crisp immediate visibility
    mm.add(MOTION_MEDIA.reduced, () => {
      gsap.set('.gs-reveal, .hero-eyebrow-anim, .hero-actions, .hero-frame-switcher', {
        opacity: 1,
        y: 0,
        clearProps: 'all',
      });
      gsap.set('.full-bleed-plate', { clipPath: 'none' });
    });

    return () => mm.revert();
  }, [lang, projects.length, featuredUnits.length, materials.length]);

  // Smooth GSAP image reveal when switching Interior Room tab
  useEffect(() => {
    if (!interiorImgRef.current || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    gsap.fromTo(
      interiorImgRef.current,
      { opacity: 0.35, scale: 1.035 },
      { opacity: 1, scale: 1, duration: 0.65, ease: MAQAM_EASE }
    );
  }, [activeInterior]);

  // Smooth GSAP tactile reveal when switching Material swatch
  useEffect(() => {
    if (!materialImgRef.current || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    gsap.fromTo(
      materialImgRef.current,
      { opacity: 0.4, scale: 1.03 },
      { opacity: 1, scale: 1, duration: 0.55, ease: MAQAM_EASE }
    );
  }, [activeMaterial]);

  // Accessible Escape key, Tab focus trap & focus restore for Film Reel Modal
  useEffect(() => {
    if (!reelOpen) return;
    reelCloseRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setReelOpen(false);
        reelBtnRef.current?.focus();
        return;
      }
      if (e.key === 'Tab') {
        const modal = document.querySelector('.reel-modal');
        if (!modal) return;
        const focusables = Array.from(
          modal.querySelectorAll<HTMLElement>('button:not([disabled]), video, [href], input:not([disabled]), [tabindex]:not([tabindex="-1"])')
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [reelOpen]);

  const activeFrame = HERO_FRAMES[heroIdx];
  const heroTitle = content.hero_title?.[lang] || t('حيث يسكن الضوء في الحجر', 'Where Light Inhabits Stone');
  // Consistent numerals before & after API fetch to eliminate mobile CLS
  const heroSubtitle = t(
    '44 مسكناً معمارياً نادراً منحوتاً فوق جرف بازلتي يطل على الأفق المفتوح',
    'Forty-four architectural residences poised above volcanic basalt and open sea'
  );

  const handleQuickTour = async (e: React.FormEvent) => {
    e.preventDefault();
    setQStatus('submitting');
    setQError('');
    try {
      await api.submitTour({
        full_name: qName,
        email: qEmail,
        phone: qPhone,
        tour_type: 'private',
        preferred_date: qDate,
        preferred_time: '16:30',
        project_slug: 'cliff-pavilions',
        notes: 'Submitted via homepage concierge form',
      });
      setQStatus('success');
      setQName('');
      setQEmail('');
      setQPhone('');
      showToast(t('تم تسجيل طلب الزيارة الخاصة بنجاح', 'Private viewing request confirmed'));
    } catch (err) {
      setQStatus('error');
      setQError(err instanceof Error ? err.message : t('تعذر إرسال الطلب', 'Submission failed'));
    }
  };

  return (
    <div ref={pageRef}>
      {/* ================= SCENE 01: RESTRAINED CINEMATIC HERO ================= */}
      <section className="hero-cinematic" aria-label={t('الافتتاحية السينمائية', 'Cinematic Hero')}>
        <div className="hero-media" ref={heroMediaRef}>
          <picture>
            <source media="(max-width: 768px)" srcSet={activeFrame.srcMobile} type="image/webp" />
            <img
              key={activeFrame.id}
              src={activeFrame.src}
              alt={t('مجمع مَقَام المعماري على الجرف البازلتي', 'MAQAM cantilevered cliffside residence')}
              fetchPriority="high"
              width={1344}
              height={756}
            />
          </picture>
        </div>
        <div className="hero-scrim" />

        <div className="container hero-content">
          <div className="hero-text-block">
            <span className="eyebrow hero-eyebrow-anim">
              {t('رأس السَّديم · مساكن الجرف الساحلي', 'Ras Al-Sadeem · Cliffside Sanctuary')}
            </span>
            <h1 className="hero-title" ref={heroTitleRef}>{heroTitle}</h1>
            <p className="hero-subtitle">{heroSubtitle}</p>

            <div className="hero-actions">
              <Link to="/units" className="btn btn-primary" id="hero-explore-cta">
                <span>{t('استكشف المساكن', 'Explore Residences')}</span>
                <Arrow size={17} />
              </Link>
              <button
                ref={reelBtnRef}
                type="button"
                className="btn btn-outline"
                id="hero-film-cta"
                onClick={() => setReelOpen(true)}
              >
                <Film size={16} />
                <span>{t('الفيلم المعماري', 'Watch Reel')}</span>
              </button>
            </div>
          </div>

          <div className="hero-frame-switcher" role="group" aria-label={t('إضاءة المشهد الرئيسي', 'Hero lighting view')}>
            {HERO_FRAMES.map((frame, i) => (
              <button
                key={frame.id}
                type="button"
                className={`hero-frame-btn ${heroIdx === i ? 'active' : ''}`}
                onClick={() => setHeroIdx(i)}
              >
                {lang === 'ar' ? frame.labelAr : frame.labelEn}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Quiet Architectural Key Figures Band */}
      <section className="hero-metrics-band hairline-b">
        <div className="container hero-meta-strip">
          <div className="hero-meta-item">
            <strong className="metric-value">44</strong>
            <span>{t('مسكناً محدوداً', 'Limited Residences')}</span>
          </div>
          <div className="hero-meta-item">
            <strong className="metric-value">285–840 {t('م²', 'm²')}</strong>
            <span>{t('نطاق المساحات الداخلية', 'Interior Floor Area')}</span>
          </div>
          <div className="hero-meta-item">
            <strong className="metric-value">270°</strong>
            <span>{t('إطلالة بحرية مفتوحة', 'Open Horizon Exposure')}</span>
          </div>
          <div className="hero-meta-item">
            <strong className="metric-value">{t('ترافرتين وبازلت', 'Travertine & Basalt')}</strong>
            <span>{t('لغة مواد موحدة بالكامل', 'Monolithic Material Language')}</span>
          </div>
        </div>
      </section>

      {/* ================= SCENE 02: EDITORIAL STATEMENT + FULL-BLEED 21:9 PLATE ================= */}
      <section className="section section-basalt hairline-b" style={{ paddingBottom: 0 }}>
        <div className="container" style={{ maxWidth: '880px', textAlign: 'center', marginBottom: 'clamp(2.5rem, 5vw, 4rem)' }}>
          <span className="eyebrow" style={{ justifyContent: 'center' }}>
            {t('الفصل 02 · الفلسفة المعمارية', 'Chapter 02 · Architectural Ethos')}
          </span>
          <h2 className="ethos-title" style={{ fontSize: 'clamp(2.2rem, 4.5vw, 4rem)', marginBlock: '1rem 1.25rem' }}>
            {content.philosophy_lead?.[lang] ||
              t(
                'لا نضيف مبنى فوق الأرض، بل نستخرج مساحة سكنية صامتة من خط الأفق والصخر.',
                'We do not place a building on land; we carve a silent vessel for living out of rock and horizon.'
              )}
          </h2>
          <Link to="/about" className="link-editorial">
            <span>{t('اقرأ البيان المعماري', 'Read the Architectural Manifesto')}</span>
            <Arrow size={16} />
          </Link>
        </div>

        <div className="full-bleed-plate">
          <img
            src="/images/ext-cliff-profile.webp"
            alt={t('الواجهة الجانبية الكابولية لمجمع مَقَام فوق الجرف', 'Dramatic cantilevered side profile above the sea cliff')}
            loading="lazy"
            width={1344}
            height={756}
          />
        </div>
      </section>

      {/* ================= SCENE 03: CROSSING THE THRESHOLD ================= */}
      <section className="section hairline-b">
        <div className="container threshold-layout">
          <div className="threshold-copy stack-md gs-reveal">
            <span className="eyebrow">{t('الفصل 03 · لحظة الوصول', 'Chapter 03 · The Threshold')}</span>
            <h2 style={{ fontSize: 'clamp(2rem, 3.6vw, 3.2rem)' }}>
              {t('من الأفق المفتوح إلى سكون الفناء الداخلي', 'From Open Horizon to Sheltered Sanctuary')}
            </h2>
            <p className="muted" style={{ maxWidth: '42ch', margin: 0 }}>
              {t(
                'يقودك ممر حجري هادئ بين أشجار الزيتون المعمّر إلى مظلة ترافرتين منخفضة وبوابة محورية من البلوط المدخّن، لتعبر بعدها مباشرة إلى صالة زجاجية ينفتح فيها البحر أمامك بلا عوائق.',
                'Stepping-stones wind past ancient olive trees beneath a low travertine canopy, giving way through a monumental smoked-oak pivot door directly to an unbroken view of the sea.'
              )}
            </p>
            <div className="threshold-specs">
              <div>
                <span className="metric-value-sm" dir="ltr" style={{ display: 'inline-block' }}>4.8 m</span>
                <span className="muted" style={{ fontSize: '0.78rem', display: 'block' }}>{t('بروز كابولي حر', 'Cantilever Span')}</span>
              </div>
              <div>
                <span className="metric-value-sm" dir="ltr" style={{ display: 'inline-block' }}>2700 K</span>
                <span className="muted" style={{ fontSize: '0.78rem', display: 'block' }}>{t('إنارة معمارية دافئة', 'Architectural Glow')}</span>
              </div>
            </div>
          </div>

          <div className="media-frame aspect-16-10 gs-reveal">
            <img
              src="/images/ext-entrance-approach.webp"
              alt={t('فناء الوصول الرئيسي وبوابة البلوط المدخّن', 'Arrival courtyard and pivoted smoked-oak entrance')}
              loading="lazy"
              width={1344}
              height={756}
            />
          </div>
        </div>
      </section>

      {/* ================= SCENE 04: ASYMMETRIC MONOGRAPH PORTFOLIO ================= */}
      <section className="section section-basalt hairline-b">
        <div className="container">
          <div className="flex-between mb-4 gs-reveal" style={{ alignItems: 'flex-end' }}>
            <div className="stack-xs">
              <span className="eyebrow">{t('الفصل 04 · المحفظة العقارية', 'Chapter 04 · The Collection')}</span>
              <h2 style={{ fontSize: 'clamp(2.1rem, 4vw, 3.6rem)' }}>
                {t('ثلاثة أنماط سكنية بهوية واحدة', 'Three Expressions of One Language')}
              </h2>
            </div>
            <Link to="/projects" className="link-editorial">
              <span>{t('عرض جميع المشاريع', 'View All Projects')}</span>
              <Arrow size={16} />
            </Link>
          </div>

          {sectionErrors.projects && (
            <div className="alert-error" style={{ marginBottom: '1.25rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem' }}>
              <span>{t('تعذر تحميل قائمة المشاريع حالياً.', 'Could not load projects right now.')}</span>
              <button type="button" className="btn btn-outline btn-sm" onClick={() => loadHomeSections()}>
                {t('إعادة المحاولة', 'Retry')}
              </button>
            </div>
          )}

          <div className="portfolio-grid">
            {projects.map((p, idx) => (
              <Link
                key={p.id}
                to={`/projects/${p.slug}`}
                className={`project-editorial-card portfolio-item-${idx} gs-reveal`}
              >
                <div className={`media-frame ${idx === 1 ? 'aspect-4-3' : 'aspect-16-10'}`}>
                  <img src={p.hero_image} alt={lang === 'ar' ? p.name_ar : p.name_en} loading="lazy" />
                </div>
                <div className="project-editorial-meta">
                  <div>
                    <span className="muted" style={{ fontSize: '0.78rem', display: 'block' }}>
                      0{idx + 1} · {p.total_units} {t('وحدة', 'units')}
                    </span>
                    <h3 style={{ fontSize: 'clamp(1.5rem, 2.4vw, 2.15rem)', marginTop: '0.2rem' }}>
                      {lang === 'ar' ? p.name_ar : p.name_en}
                    </h3>
                    <p className="muted" style={{ margin: '0.3rem 0 0', fontSize: '0.9rem' }}>
                      {lang === 'ar' ? p.tagline_ar : p.tagline_en}
                    </p>
                  </div>
                  <div style={{ textAlign: 'end', flexShrink: 0 }}>
                    <span className="muted" style={{ fontSize: '0.72rem', display: 'block' }}>
                      {t('تبدأ من', 'Starting From')}
                    </span>
                    <strong className="metric-value-sm" style={{ color: 'var(--accent-champagne)' }}>
                      {formatPrice(p.starting_price)}
                    </strong>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ================= SCENE 05: FULL-WIDTH INTERIOR GALLERY ================= */}
      <section className="section hairline-b">
        <div className="container">
          <div className="flex-between mb-3 gs-reveal" style={{ alignItems: 'flex-end' }}>
            <div className="stack-xs">
              <span className="eyebrow">{t('الفصل 05 · داخل المسكن', 'Chapter 05 · Spatial Interiors')}</span>
              <h2 style={{ fontSize: 'clamp(2rem, 3.8vw, 3.4rem)' }}>
                {t('رحلة في هدوء الفراغ الداخلي', 'Measured Quiet in Every Room')}
              </h2>
            </div>
            <Link to="/virtual-tour" className="btn btn-outline btn-sm">
              <Eye size={15} />
              <span>{t('الجولة التفاعلية', 'Interactive Tour')}</span>
            </Link>
          </div>

          <div className="interior-tabs" role="tablist" aria-label={t('فراغات المسكن', 'Interior spaces')}>
            {INTERIOR_SCENES.map((s, i) => (
              <button
                key={s.id}
                role="tab"
                aria-selected={activeInterior === i}
                type="button"
                className={`interior-tab ${activeInterior === i ? 'active' : ''}`}
                onClick={() => setActiveInterior(i)}
              >
                <span style={{ opacity: 0.65 }}>0{i + 1}</span>
                <span>{lang === 'ar' ? s.titleAr : s.titleEn}</span>
              </button>
            ))}
          </div>

          <div className="interior-showcase-frame gs-reveal">
            <img
              ref={interiorImgRef}
              src={INTERIOR_SCENES[activeInterior].img}
              alt={lang === 'ar' ? INTERIOR_SCENES[activeInterior].titleAr : INTERIOR_SCENES[activeInterior].titleEn}
              loading="lazy"
            />
            <div className="interior-showcase-scrim" />
            <div className="interior-showcase-caption">
              <span style={{ color: 'var(--accent-champagne)', fontSize: '0.84rem' }}>
                0{activeInterior + 1} / 04 · {lang === 'ar' ? INTERIOR_SCENES[activeInterior].areaAr : INTERIOR_SCENES[activeInterior].areaEn}
              </span>
              <h3 style={{ fontSize: 'clamp(1.65rem, 2.8vw, 2.5rem)', marginBlock: '0.2rem 0.45rem' }}>
                {lang === 'ar' ? INTERIOR_SCENES[activeInterior].titleAr : INTERIOR_SCENES[activeInterior].titleEn}
              </h3>
              <p className="muted" style={{ margin: 0, maxWidth: '50ch', fontSize: '0.92rem' }}>
                {lang === 'ar' ? INTERIOR_SCENES[activeInterior].descAr : INTERIOR_SCENES[activeInterior].descEn}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ================= SCENE 06: MATERIALS (LIGHT TRAVERTINE CONTRAST) ================= */}
      <section className="section section-travertine">
        <div className="container">
          <div className="stack-xs mb-4 gs-reveal">
            <span className="eyebrow eyebrow-dark">{t('الفصل 06 · حوار الخامات', 'Chapter 06 · Materiality')}</span>
            <h2 style={{ fontSize: 'clamp(2.1rem, 4vw, 3.6rem)', color: 'var(--ink-dark)' }}>
              {t('أربع خامات صادقة تتقادم بجمال', 'Four Honest Materials Built to Age')}
            </h2>
          </div>

          {materials.length > 0 && (
            <div className="materials-layout gs-reveal">
              <div>
                {materials.map((m, i) => (
                  <button
                    key={m.id}
                    type="button"
                    className={`material-row ${activeMaterial === i ? 'active' : ''}`}
                    onClick={() => setActiveMaterial(i)}
                  >
                    <span className="material-swatch" style={{ backgroundColor: m.swatch_hex }} />
                    <div style={{ flex: 1 }}>
                      <strong style={{ display: 'block', fontFamily: 'var(--font-display)', fontSize: '1.35rem', fontWeight: 400 }}>
                        {lang === 'ar' ? m.name_ar : m.name_en}
                      </strong>
                      <span style={{ fontSize: '0.82rem', color: 'var(--ink-dark-muted)' }}>
                        {lang === 'ar' ? m.finish_ar : m.finish_en}
                      </span>
                    </div>
                    <span style={{ fontSize: '0.78rem', color: '#7c5f31' }}>0{i + 1}</span>
                  </button>
                ))}
              </div>

              <div className="stack-sm">
                <div className="media-frame aspect-4-3" style={{ background: '#e3dacd' }}>
                  <img
                    ref={materialImgRef}
                    src={materials[activeMaterial].image}
                    alt={lang === 'ar' ? materials[activeMaterial].name_ar : materials[activeMaterial].name_en}
                    loading="lazy"
                  />
                </div>
                <div style={{ paddingTop: '0.4rem', borderTop: '1px solid var(--line-light)' }}>
                  <strong style={{ color: 'var(--ink-dark)', fontSize: '0.9rem' }}>
                    {t('موضع الاستخدام:', 'Application:')}{' '}
                  </strong>
                  <span style={{ color: 'var(--ink-dark-muted)', fontSize: '0.9rem' }}>
                    {lang === 'ar' ? materials[activeMaterial].application_ar : materials[activeMaterial].application_en}
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* ================= SCENE 07: PHOTOREALISTIC DAWN-TO-NIGHT SOLAR STAGE ================= */}
      <section className="section section-basalt hairline-b">
        <div className="container">
          <div className="flex-between mb-3 gs-reveal" style={{ alignItems: 'flex-end' }}>
            <div className="stack-xs">
              <span className="eyebrow">{t('الفصل 07 · من الفجر إلى الليل', 'Chapter 07 · Daylight to Night')}</span>
              <h2 style={{ fontSize: 'clamp(2.1rem, 4vw, 3.6rem)' }}>
                {t('إيقاع الضوء الطبيعي عبر ساعات اليوم', 'One Architecture Across Four Hours')}
              </h2>
              <p className="muted" style={{ maxWidth: '58ch', margin: '0.25rem 0 0' }}>
                {t(
                  'حرّك شريط الوقت للتنقل بسلاسة بين لقطات الفجر والظهيرة والغروب الذهبي وسكون الليل.',
                  'Scrub the solar timeline smoothly across matched dawn, noon, golden hour, and starry night frames.'
                )}
              </p>
            </div>
            <Link to="/masterplan" className="btn btn-outline btn-sm">
              <Compass size={15} />
              <span>{t('استكشف المخطط العام', 'Open Masterplan')}</span>
            </Link>
          </div>

          <div className="gs-reveal">
            <DaylightStage />
          </div>
        </div>
      </section>

      {/* ================= SCENE 08: SELECTED RESIDENCES ================= */}
      <section className="section hairline-b">
        <div className="container">
          <div className="flex-between mb-4 gs-reveal" style={{ alignItems: 'flex-end' }}>
            <div className="stack-xs">
              <span className="eyebrow">{t('الفصل 08 · الوحدات المتاحة', 'Chapter 08 · Available Residences')}</span>
              <h2 style={{ fontSize: 'clamp(2rem, 3.8vw, 3.4rem)' }}>
                {t('مساكن مختارة جاهزة للاستكشاف', 'Selected Residences')}
              </h2>
            </div>
            <Link to="/units" className="link-editorial">
              <span>{t('تصفية ومقارنة جميع الوحدات', 'Filter & Compare All Units')}</span>
              <Arrow size={16} />
            </Link>
          </div>

          {sectionErrors.units && (
            <div className="alert-error" style={{ marginBottom: '1.25rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem' }}>
              <span>{t('تعذر تحميل الوحدات المختارة حالياً.', 'Could not load featured residences right now.')}</span>
              <button type="button" className="btn btn-outline btn-sm" onClick={() => loadHomeSections()}>
                {t('إعادة المحاولة', 'Retry')}
              </button>
            </div>
          )}

          <div className="units-grid">
            {featuredUnits.map((u) => (
              <div key={u.id} className="gs-reveal">
                <UnitCard unit={u} />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ================= SCENE 09: PRIVATE VIEWING CONVERSION ================= */}
      <section className="section closing-scene" style={{ position: 'relative', overflow: 'hidden' }}>
        <div
          className="closing-backdrop"
          style={{
            position: 'absolute',
            inset: '-8% 0',
            backgroundImage: 'url(/images/ext-night-sanctuary.webp)',
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            opacity: 0.34,
            pointerEvents: 'none',
          }}
        />
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: 'linear-gradient(to top, rgba(14,14,13,0.96) 0%, rgba(14,14,13,0.68) 52%, rgba(14,14,13,0.92) 100%)',
            pointerEvents: 'none',
          }}
        />

        <div className="container split-grid" style={{ position: 'relative', zIndex: 2 }}>
          <div className="stack-md gs-reveal">
            <span className="eyebrow">{t('الفصل 09 · زيارة خاصة', 'Chapter 09 · Private Viewing')}</span>
            <h2 style={{ fontSize: 'clamp(2.2rem, 4.2vw, 3.8rem)' }}>
              {t('احجز جولتك المعمارية الخاصة', 'Arrange a Private Architectural Viewing')}
            </h2>
            <p className="muted" style={{ maxWidth: '46ch', margin: 0 }}>
              {t(
                'نسّق موعداً شخصياً أو جلسة استعراض افتراضية مع فريق مَقَام للتعرّف على المخططات التفصيلية وتشكيلة الخامات.',
                'Schedule an individual site visit or live virtual briefing with the MAQAM advisory team to review floor plans and materiality.'
              )}
            </p>
          </div>

          <form
            onSubmit={handleQuickTour}
            className="gs-reveal"
            style={{
              padding: 'clamp(1.5rem, 3vw, 2.25rem)',
              background: 'rgba(22, 21, 19, 0.88)',
              backdropFilter: 'blur(12px)',
              border: '1px solid var(--line-dark-strong)',
              borderRadius: '2px',
            }}
          >
            <div className="stack-sm">
              <div className="field">
                <label htmlFor="qt-name">{t('الاسم الكامل', 'Full Name')}</label>
                <input
                  id="qt-name"
                  className="input"
                  required
                  minLength={2}
                  value={qName}
                  onChange={(e) => setQName(e.target.value)}
                  placeholder={t('الاسم الأول والأخير', 'First and last name')}
                />
              </div>
              <div className="form-grid-2">
                <div className="field">
                  <label htmlFor="qt-email">{t('البريد الإلكتروني', 'Email')}</label>
                  <input
                    id="qt-email"
                    type="email"
                    dir="ltr"
                    className="input input-ltr"
                    required
                    value={qEmail}
                    onChange={(e) => setQEmail(e.target.value)}
                    placeholder="name@example.com"
                  />
                </div>
                <div className="field">
                  <label htmlFor="qt-phone">{t('الهاتف', 'Phone')}</label>
                  <input
                    id="qt-phone"
                    dir="ltr"
                    className="input input-ltr"
                    required
                    minLength={5}
                    value={qPhone}
                    onChange={(e) => setQPhone(e.target.value)}
                    placeholder="+00 000 0000"
                  />
                </div>
              </div>
              <div className="field">
                <label htmlFor="qt-date">{t('التاريخ المفضل', 'Preferred Date')}</label>
                <input
                  id="qt-date"
                  type="date"
                  dir="ltr"
                  className="input input-ltr"
                  required
                  value={qDate}
                  onChange={(e) => setQDate(e.target.value)}
                />
              </div>

              {qStatus === 'success' && (
                <div className="alert-success">
                  {t('تم استلام طلب الزيارة بنجاح. سنتواصل معك لتأكيد الموعد.', 'Your viewing request has been received.')}
                </div>
              )}
              {qStatus === 'error' && <div className="alert-error">{qError}</div>}

              <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={qStatus === 'submitting'}>
                {qStatus === 'submitting'
                  ? t('جاري الإرسال...', 'Submitting...')
                  : t('تأكيد طلب الجولة', 'Request Private Viewing')}
              </button>
            </div>
          </form>
        </div>
      </section>

      {/* Architectural Motion Reel Modal */}
      {reelOpen && (
        <div
          className="reel-modal"
          role="dialog"
          aria-modal="true"
          aria-label={t('الفيلم المعماري', 'Architectural motion reel')}
          onClick={() => {
            setReelOpen(false);
            reelBtnRef.current?.focus();
          }}
        >
          <div className="reel-modal-inner" onClick={(e) => e.stopPropagation()}>
            <div className="flex-between" style={{ marginBottom: '0.85rem' }}>
              <span className="eyebrow">
                {t('عرض حركي فوتوغرافي للمشاهد المعمارية', 'Architectural Photographic Motion Reel')}
              </span>
              <button
                ref={reelCloseRef}
                type="button"
                className="icon-btn"
                onClick={() => {
                  setReelOpen(false);
                  reelBtnRef.current?.focus();
                }}
                aria-label={t('إغلاق الفيديو', 'Close video')}
              >
                <X size={18} />
              </button>
            </div>
            <video
              src="/videos/maqam-motion-reel.mp4"
              poster="/images/hero-golden-hour.webp"
              controls
              autoPlay
              playsInline
              preload="metadata"
              style={{ width: '100%', aspectRatio: '16/9', background: '#000', borderRadius: '2px', display: 'block' }}
            />
            <p className="muted" style={{ fontSize: '0.8rem', margin: '0.65rem 0 0' }}>
              {t(
                'ملاحظة دقيقة: مقطع حركي (Ken Burns) مُركّب من الصور المعمارية الأصلية للمشروع وليس تصوير درون حي.',
                'Transparency note: Smooth photographic Ken Burns motion reel composed from project renders (not live-action drone footage).'
              )}
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
