import React, { Suspense, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Compass, Eye } from 'lucide-react';
import { api } from '../api';
import type { MaterialItem, Project, Unit } from '../types';
import { useApp } from '../context/AppContext';
import { UnitCard } from '../components/UnitCard';

const LazyMaqam3D = React.lazy(() =>
  import('../components/Maqam3DScene').then((m) => ({ default: m.Maqam3DScene }))
);

const HERO_FRAMES = [
  {
    id: 'golden',
    src: '/images/hero-golden-hour.webp',
    srcMobile: '/images/hero-golden-hour-800.webp',
    labelAr: 'الغروب الذهبي',
    labelEn: 'Golden Hour',
  },
  {
    id: 'twilight',
    src: '/images/hero-twilight-blue.webp',
    srcMobile: '/images/hero-twilight-blue-800.webp',
    labelAr: 'ساعة الغسق',
    labelEn: 'Blue Hour',
  },
  {
    id: 'dawn',
    src: '/images/hero-dawn-aerial.webp',
    srcMobile: '/images/hero-dawn-aerial-800.webp',
    labelAr: 'مشهد الفجر الجوي',
    labelEn: 'Dawn Aerial',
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
    area: '85 m²',
  },
  {
    id: 'kitchen',
    titleAr: 'المطبخ والطعام',
    titleEn: 'Kitchen & Dining',
    descAr: 'جزيرة مطبخ منحوتة من قطعة ترافرتين بطول ٥ أمتار مع خزائن بلوط مدخّن تخفي الأجهزة بالكامل.',
    descEn: 'A sculpted 5-meter monolithic travertine island paired with smoked-oak pocket millwork and sea-facing dining.',
    img: '/images/int-kitchen-dining.webp',
    area: '58 m²',
  },
  {
    id: 'master',
    titleAr: 'الجناح الرئيسي',
    titleEn: 'Master Suite',
    descAr: 'غرفة نوم معلّقة بواجهة زجاجية زاوية تمتد نحو البحر المفتوح مع سقف بلوط مدخّن وشرائح برونز للخصوصية.',
    descEn: 'A cantilevered corner-glass suite poised above the cliff with smoked-oak soffits and bronze privacy louvers.',
    img: '/images/int-master-suite.webp',
    area: '64 m²',
  },
  {
    id: 'spa',
    titleAr: 'حمام السبا الحجري',
    titleEn: 'Stone Spa Bath',
    descAr: 'حوض استحمام منحوت من الترافرتين يطل مباشرة على فناء زيتون خاص والبحر في هدوء تام.',
    descEn: 'A freestanding carved travertine soaking vessel oriented toward a secluded olive courtyard and coastal mist.',
    img: '/images/int-spa-bathroom.webp',
    area: '36 m²',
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
  const [mount3D, setMount3D] = useState(false);

  // Quick tour form
  const [qName, setQName] = useState('');
  const [qEmail, setQEmail] = useState('');
  const [qPhone, setQPhone] = useState('');
  const [qDate, setQDate] = useState('2027-02-10');
  const [qStatus, setQStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [qError, setQError] = useState('');

  const scene3DRef = useRef<HTMLDivElement | null>(null);
  const pageRef = useRef<HTMLDivElement | null>(null);
  const Arrow = lang === 'ar' ? ArrowLeft : ArrowRight;

  useEffect(() => {
    document.title = t(
      'مَقَام | MAQAM — حيث يسكن الضوء في الحجر',
      'MAQAM | مَقَام — Where Light Inhabits Stone'
    );
    Promise.all([api.getProjects(), api.getUnits({ status: 'available' }), api.getMaterials()])
      .then(([p, u, m]) => {
        setProjects(p);
        setFeaturedUnits(u.slice(0, 3));
        setMaterials(m);
      })
      .catch(() => {});
  }, [lang]);

  // Lazy mount 3D engine only when scrolled near Scene 07
  useEffect(() => {
    const el = scene3DRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setMount3D(true);
          io.disconnect();
        }
      },
      { rootMargin: '250px' }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Scroll-triggered reveals with IntersectionObserver (respects reduced motion)
  useEffect(() => {
    const root = pageRef.current;
    if (!root) return;
    const targets = root.querySelectorAll('.reveal');
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add('in-view');
            io.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.12 }
    );
    targets.forEach((node) => io.observe(node));
    return () => io.disconnect();
  }, [projects, materials, featuredUnits]);

  const activeFrame = HERO_FRAMES[heroIdx];
  const heroTitle = content.hero_title?.[lang] || t('حيث يسكن الضوء في الحجر', 'Where Light Inhabits Stone');
  const heroSubtitle =
    content.hero_subtitle?.[lang] ||
    t(
      '٤٤ مسكناً معمارياً نادراً منحوتاً فوق جرف بازلتي يطل على الأفق المفتوح',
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
        notes: 'Submitted via homepage Scene 09 quick concierge form',
      });
      setQStatus('success');
      setQName('');
      setQEmail('');
      setQPhone('');
      showToast(t('تم تسجيل طلب الجولة بنجاح', 'Tour request recorded successfully'));
    } catch (err) {
      setQStatus('error');
      setQError(err instanceof Error ? err.message : t('تعذر إرسال الطلب', 'Submission failed'));
    }
  };

  return (
    <div ref={pageRef}>
      {/* ================= SCENE 01: CINEMATIC HERO ================= */}
      <section className="hero-cinematic" aria-label={t('الافتتاحية السينمائية', 'Cinematic Hero')}>
        <div className="hero-media">
          <picture>
            <source media="(max-width: 768px)" srcSet={activeFrame.srcMobile} type="image/webp" />
            <img
              key={activeFrame.id}
              src={activeFrame.src}
              alt={t('مجمع مَقَام المعماري على الجرف البازلتي', 'MAQAM cantilevered cliffside residence')}
              fetchPriority="high"
            />
          </picture>
        </div>
        <div className="hero-scrim" />

        <div className="container hero-content">
          <span className="eyebrow">
            {t('رأس السَّديم · مشروع معماري تصوري تجريبي', 'Ras Al-Sadeem · Conceptual Architectural Showcase')}
          </span>
          <h1 className="hero-title">{heroTitle}</h1>
          <p className="hero-subtitle">{heroSubtitle}</p>

          <div className="hero-actions">
            <Link to="/units" className="btn btn-primary" id="hero-explore-cta">
              <span>{t('استكشف المساكن', 'Explore Residences')}</span>
              <Arrow size={17} />
            </Link>
            <Link to="/book-tour" className="btn btn-outline" id="hero-tour-cta">
              {t('احجز جولة خاصة', 'Book Private Tour')}
            </Link>
            <Link to="/virtual-tour" className="btn btn-ghost">
              <Eye size={16} />
              <span>{t('الجولة الافتراضية', 'Virtual Tour')}</span>
            </Link>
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

          <div className="hero-meta-strip">
            <div className="hero-meta-item">
              <strong className="tabular">44</strong>
              <span>{t('وحدة سكنية محدودة (تصورية)', 'Limited Conceptual Residences')}</span>
            </div>
            <div className="hero-meta-item">
              <strong className="tabular">285–840 m²</strong>
              <span>{t('نطاق المساحات الداخلية', 'Interior Floor Area Range')}</span>
            </div>
            <div className="hero-meta-item">
              <strong className="tabular">270°</strong>
              <span>{t('إطلالة بحرية مفتوحة', 'Open Horizon Exposure')}</span>
            </div>
            <div className="hero-meta-item">
              <strong>{t('ترافرتين وبازلت', 'Travertine & Basalt')}</strong>
              <span>{t('لغة مواد موحدة بالكامل', 'Monolithic Material Language')}</span>
            </div>
          </div>
        </div>
      </section>

      {/* ================= SCENE 02: CARVING STONE INTO CLIFF ================= */}
      <section className="section section-basalt hairline-b">
        <div className="container split-grid">
          <div className="stack-md reveal">
            <span className="eyebrow">{t('الفصل ٠٢ · الفلسفة المعمارية', 'Chapter 02 · Architectural Ethos')}</span>
            <h2 style={{ fontSize: 'clamp(2.1rem, 4vw, 3.6rem)' }}>
              {t('نحت الكتلة الأفقية في قلب الجرف', 'Carving Horizontal Stillness into Rock')}
            </h2>
            <p className="muted" style={{ maxWidth: '52ch', margin: 0 }}>
              {content.philosophy_lead?.[lang] ||
                t(
                  'لا نضيف مبنى فوق الأرض، بل نستخرج مساحة سكنية صامتة من خط الأفق والصخر.',
                  'We do not place a building on land; we carve a silent vessel for living out of rock and horizon.'
                )}
            </p>
            <p className="muted" style={{ maxWidth: '52ch', margin: 0 }}>
              {t(
                'ترتكز المستويات الثلاثة الكابولية على قاعدة من الخرسانة البازلتية الداكنة، وتحتمي بشرائح برونزية رأسية تعكس إيقاع الظل والضوء على جدران الترافرتين المصقول من شروق الفجر حتى سكون الليل.',
                'Three cantilevered travertine planes anchor deep into a charcoal basalt plinth, shielded by fluted aged-bronze louvers that translate coastal sun into quiet linear shadows across every interior.'
              )}
            </p>
            <div>
              <Link to="/about" className="link-editorial">
                <span>{t('اقرأ رؤية الاستوديو والمعماري', 'Read the Architectural Manifesto')}</span>
                <Arrow size={16} />
              </Link>
            </div>
          </div>

          <div className="media-frame aspect-16-10 reveal">
            <img
              src="/images/ext-cliff-profile.webp"
              alt={t('الواجهة الجانبية الكابولية لمجمع مَقَام فوق الجرف', 'Dramatic cantilevered side profile above the sea cliff')}
              loading="lazy"
            />
          </div>
        </div>
      </section>

      {/* ================= SCENE 03: CROSSING THE THRESHOLD ================= */}
      <section className="section hairline-b">
        <div className="container split-grid reverse">
          <div className="media-frame aspect-16-10 reveal">
            <img
              src="/images/ext-entrance-approach.webp"
              alt={t('فناء الوصول الرئيسي وبوابة البلوط المدخّن', 'Arrival courtyard and pivoted smoked-oak entrance')}
              loading="lazy"
            />
          </div>

          <div className="stack-md reveal">
            <span className="eyebrow">{t('الفصل ٠٣ · لحظة الوصول', 'Chapter 03 · The Threshold')}</span>
            <h2 style={{ fontSize: 'clamp(2rem, 3.6vw, 3.2rem)' }}>
              {t('من صخب العالم إلى سكون الفناء الداخلي', 'From Open Horizon to Sheltered Sanctuary')}
            </h2>
            <p className="muted" style={{ maxWidth: '50ch', margin: 0 }}>
              {t(
                'يقودك ممر حجري هادئ بين أشجار الزيتون المعمّر إلى مظلة ترافرتين منخفضة وبوابة محورية من البلوط المدخّن، لتعبر بعدها مباشرة إلى صالة زجاجية ينفتح فيها البحر أمامك بلا عوائق.',
                'Stepping-stones wind past ancient olive trees beneath a low travertine canopy, giving way through a monumental smoked-oak pivot door directly to an unbroken view of the sea.'
              )}
            </p>
            <div className="flex-row" style={{ gap: '1.5rem', paddingTop: '0.5rem' }}>
              <div>
                <div className="tabular" style={{ fontSize: '1.35rem', color: 'var(--accent-champagne)' }}>4.8 m</div>
                <div className="muted" style={{ fontSize: '0.78rem' }}>{t('بروز كابولي حر', 'Cantilever Span')}</div>
              </div>
              <div style={{ width: '1px', height: '34px', background: 'var(--line-dark)' }} />
              <div>
                <div className="tabular" style={{ fontSize: '1.35rem', color: 'var(--accent-champagne)' }}>2700 K</div>
                <div className="muted" style={{ fontSize: '0.78rem' }}>{t('إضاءة معمارية دافئة', 'Architectural Glow')}</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================= SCENE 04: ASYMMETRIC PORTFOLIO ================= */}
      <section className="section section-basalt hairline-b">
        <div className="container">
          <div className="flex-between mb-4 reveal" style={{ alignItems: 'flex-end' }}>
            <div className="stack-xs">
              <span className="eyebrow">{t('الفصل ٠٤ · المحفظة العقارية', 'Chapter 04 · The Collection')}</span>
              <h2 style={{ fontSize: 'clamp(2.1rem, 4vw, 3.6rem)' }}>
                {t('ثلاثة أنماط سكنية بهوية واحدة', 'Three Expressions of One Language')}
              </h2>
            </div>
            <Link to="/projects" className="link-editorial">
              <span>{t('عرض جميع المشاريع', 'View All Projects')}</span>
              <Arrow size={16} />
            </Link>
          </div>

          <div className="portfolio-grid">
            {projects.map((p, idx) => (
              <Link
                key={p.id}
                to={`/projects/${p.slug}`}
                className={`project-editorial-card portfolio-item-${idx} reveal`}
              >
                <div className={`media-frame ${idx === 1 ? 'aspect-4-3' : 'aspect-16-10'}`}>
                  <img src={p.hero_image} alt={lang === 'ar' ? p.name_ar : p.name_en} loading="lazy" />
                </div>
                <div className="project-editorial-meta">
                  <div>
                    <span className="muted tabular" style={{ fontSize: '0.78rem' }}>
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
                      {t('تبدأ من (تصوري)', 'From (Indicative)')}
                    </span>
                    <strong className="tabular" style={{ color: 'var(--accent-champagne)', fontWeight: 500 }}>
                      {formatPrice(p.starting_price)}
                    </strong>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ================= SCENE 05: INSIDE THE RESIDENCE ================= */}
      <section className="section hairline-b">
        <div className="container">
          <div className="flex-between mb-3 reveal" style={{ alignItems: 'flex-end' }}>
            <div className="stack-xs">
              <span className="eyebrow">{t('الفصل ٠٥ · داخل المسكن', 'Chapter 05 · Spatial Interiors')}</span>
              <h2 style={{ fontSize: 'clamp(2rem, 3.8vw, 3.4rem)' }}>
                {t('رحلة في هدوء الفراغ الداخلي', 'Measured Quiet in Every Room')}
              </h2>
            </div>
            <Link to="/virtual-tour" className="btn btn-outline btn-sm">
              <Eye size={15} />
              <span>{t('افتح الجولة الافتراضية', 'Launch Virtual Tour')}</span>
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
                {lang === 'ar' ? s.titleAr : s.titleEn}
              </button>
            ))}
          </div>

          <div className="split-grid reveal">
            <div className="media-frame aspect-16-9">
              <img
                src={INTERIOR_SCENES[activeInterior].img}
                alt={lang === 'ar' ? INTERIOR_SCENES[activeInterior].titleAr : INTERIOR_SCENES[activeInterior].titleEn}
                loading="lazy"
              />
            </div>
            <div className="stack-md">
              <span className="tabular" style={{ color: 'var(--accent-champagne)', fontSize: '0.88rem' }}>
                0{activeInterior + 1} / 04 · {INTERIOR_SCENES[activeInterior].area}
              </span>
              <h3 style={{ fontSize: 'clamp(1.8rem, 3vw, 2.75rem)' }}>
                {lang === 'ar' ? INTERIOR_SCENES[activeInterior].titleAr : INTERIOR_SCENES[activeInterior].titleEn}
              </h3>
              <p className="muted" style={{ maxWidth: '46ch', margin: 0 }}>
                {lang === 'ar' ? INTERIOR_SCENES[activeInterior].descAr : INTERIOR_SCENES[activeInterior].descEn}
              </p>
              <Link to="/units" className="link-editorial">
                <span>{t('استعرض الوحدات والمخططات', 'Explore Units & Floor Plans')}</span>
                <Arrow size={16} />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ================= SCENE 06: MATERIALS (LIGHT TRAVERTINE CONTRAST) ================= */}
      <section className="section section-travertine">
        <div className="container">
          <div className="stack-xs mb-4 reveal">
            <span className="eyebrow eyebrow-dark">{t('الفصل ٠٦ · حوار الخامات', 'Chapter 06 · Materiality')}</span>
            <h2 style={{ fontSize: 'clamp(2.1rem, 4vw, 3.6rem)', color: 'var(--ink-dark)' }}>
              {t('أربع خامات صادقة تتقادم بجمال', 'Four Honest Materials Built to Age')}
            </h2>
          </div>

          {materials.length > 0 && (
            <div className="materials-layout reveal">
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
                    <span className="tabular" style={{ fontSize: '0.78rem', color: '#7c5f31' }}>
                      0{i + 1}
                    </span>
                  </button>
                ))}
              </div>

              <div className="stack-sm">
                <div className="media-frame aspect-4-3" style={{ background: '#e3dacd' }}>
                  <img
                    src={materials[activeMaterial].image}
                    alt={lang === 'ar' ? materials[activeMaterial].name_ar : materials[activeMaterial].name_en}
                    loading="lazy"
                  />
                </div>
                <div className="flex-between" style={{ paddingTop: '0.4rem' }}>
                  <div>
                    <strong style={{ color: 'var(--ink-dark)', fontSize: '0.92rem' }}>
                      {t('موضع الاستخدام:', 'Application:')}{' '}
                    </strong>
                    <span style={{ color: 'var(--ink-dark-muted)', fontSize: '0.9rem' }}>
                      {lang === 'ar' ? materials[activeMaterial].application_ar : materials[activeMaterial].application_en}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* ================= SCENE 07: INTERACTIVE 3D DAY/NIGHT ENGINE ================= */}
      <section className="section section-basalt hairline-b" ref={scene3DRef}>
        <div className="container">
          <div className="flex-between mb-3 reveal" style={{ alignItems: 'flex-end' }}>
            <div className="stack-xs">
              <span className="eyebrow">{t('الفصل ٠٧ · من الفجر إلى الليل', 'Chapter 07 · Daylight to Night')}</span>
              <h2 style={{ fontSize: 'clamp(2.1rem, 4vw, 3.6rem)' }}>
                {t('تحكّم في الشمس واستكشف المجسم ثلاثي الأبعاد', 'Orbit the Architecture Across Four Hours')}
              </h2>
              <p className="muted" style={{ maxWidth: '58ch', margin: '0.3rem 0 0' }}>
                {t(
                  'انتقل فعلياً بين الفجر والظهيرة والغروب والليل لمتابعة تغير زاوية الشمس والظلال وتوهج النوافذ الداخلية، أو فعّل وضع تفكيك الطوابق.',
                  'Shift sun elevation, sky gradient, shadows, and 2700K interior lighting in real time, or toggle the exploded architectural view.'
                )}
              </p>
            </div>
            <Link to="/masterplan" className="btn btn-outline btn-sm">
              <Compass size={15} />
              <span>{t('المخطط العام الكامل', 'Full Masterplan')}</span>
            </Link>
          </div>

          {mount3D ? (
            <Suspense
              fallback={
                <div className="viewer-3d-shell" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <span className="muted">{t('جاري تحميل محرك Three.js...', 'Loading Three.js engine...')}</span>
                </div>
              }
            >
              <LazyMaqam3D initialTime="sunset" compact />
            </Suspense>
          ) : (
            <div className="viewer-3d-shell">
              <img
                src="/images/hero-golden-hour.webp"
                alt={t('معاينة مجسم مَقَام', 'MAQAM 3D preview poster')}
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
            </div>
          )}
        </div>
      </section>

      {/* ================= SCENE 08: MASTERPLAN & FEATURED UNITS ================= */}
      <section className="section hairline-b">
        <div className="container">
          <div className="flex-between mb-4 reveal" style={{ alignItems: 'flex-end' }}>
            <div className="stack-xs">
              <span className="eyebrow">{t('الفصل ٠٨ · الوحدات المتاحة', 'Chapter 08 · Available Residences')}</span>
              <h2 style={{ fontSize: 'clamp(2rem, 3.8vw, 3.4rem)' }}>
                {t('مساكن مختارة جاهزة للاستكشاف', 'Selected Residences for Inspection')}
              </h2>
            </div>
            <Link to="/units" className="link-editorial">
              <span>{t('تصفية ومقارنة جميع الوحدات', 'Filter & Compare All Units')}</span>
              <Arrow size={16} />
            </Link>
          </div>

          <div className="units-grid reveal">
            {featuredUnits.map((u) => (
              <UnitCard key={u.id} unit={u} />
            ))}
          </div>
        </div>
      </section>

      {/* ================= SCENE 09: NIGHT SANCTUARY & PRIVATE TOUR CONVERSION ================= */}
      <section className="section" style={{ position: 'relative', overflow: 'hidden' }}>
        <div
          style={{
            position: 'absolute',
            inset: 0,
            backgroundImage: 'url(/images/ext-night-sanctuary.webp)',
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            opacity: 0.28,
            pointerEvents: 'none',
          }}
        />
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: 'linear-gradient(to top, rgba(14,14,13,0.96) 0%, rgba(14,14,13,0.72) 55%, rgba(14,14,13,0.92) 100%)',
            pointerEvents: 'none',
          }}
        />

        <div className="container split-grid" style={{ position: 'relative', zIndex: 2 }}>
          <div className="stack-md reveal">
            <span className="eyebrow">{t('الفصل ٠٩ · زيارة خاصة', 'Chapter 09 · Private Viewing')}</span>
            <h2 style={{ fontSize: 'clamp(2.2rem, 4.2vw, 3.8rem)' }}>
              {t('احجز جولتك المعمارية الخاصة', 'Arrange a Private Architectural Viewing')}
            </h2>
            <p className="muted" style={{ maxWidth: '48ch', margin: 0 }}>
              {t(
                'سواء كنت تفضل جلسة استعراض افتراضية أو اختبار تدفق الحجز التجريبي، يُحفظ طلبك مباشرة في قاعدة البيانات وتظهر حالته داخل لوحة الإدارة.',
                'Schedule a conceptual virtual briefing or test our live booking pipeline — submissions persist directly into SQLite and appear inside the CMS console.'
              )}
            </p>
            <div className="concept-notice" style={{ maxWidth: '48ch' }}>
              {t(
                'لا تُستخدم بيانات شخصية حقيقية أثناء التجربة — هذا نموذج عرض تقني.',
                'Please use demo details when testing — this is a showcase environment.'
              )}
            </div>
          </div>

          <form
            onSubmit={handleQuickTour}
            className="reveal"
            style={{
              padding: 'clamp(1.5rem, 3vw, 2.25rem)',
              background: 'rgba(22, 21, 19, 0.86)',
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
                  placeholder={t('مثال: كريم المنصور (تجريبي)', 'e.g., Karim Mansour (Demo)')}
                />
              </div>
              <div className="form-grid-2">
                <div className="field">
                  <label htmlFor="qt-email">{t('البريد الإلكتروني', 'Email')}</label>
                  <input
                    id="qt-email"
                    type="email"
                    className="input"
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
                    className="input"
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
                  className="input tabular"
                  required
                  value={qDate}
                  onChange={(e) => setQDate(e.target.value)}
                />
              </div>

              {qStatus === 'success' && (
                <div className="alert-success">
                  {t('تم حفظ طلب الجولة بنجاح في قاعدة البيانات التجريبية.', 'Tour request saved to the demonstration database.')}
                </div>
              )}
              {qStatus === 'error' && <div className="alert-error">{qError}</div>}

              <button type="submit" className="btn btn-primary" disabled={qStatus === 'submitting'}>
                {qStatus === 'submitting'
                  ? t('جاري الإرسال...', 'Submitting...')
                  : t('تأكيد طلب الجولة', 'Request Private Viewing')}
              </button>
            </div>
          </form>
        </div>
      </section>
    </div>
  );
};
