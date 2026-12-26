import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, MoveHorizontal } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { gsap, prefersReducedMotion, MAQAM_EASE } from '../lib/motion';

interface TourHotspot {
  x: number;
  y: number;
  labelAr: string;
  labelEn: string;
  detailAr: string;
  detailEn: string;
  targetRoom?: string;
}

interface TourRoom {
  id: string;
  nameAr: string;
  nameEn: string;
  captionAr: string;
  captionEn: string;
  img: string;
  hotspots: TourHotspot[];
}

const ROOMS: TourRoom[] = [
  {
    id: 'entrance',
    nameAr: 'فناء الوصول والمدخل',
    nameEn: 'Arrival Courtyard',
    captionAr: 'بوابة محورية من البلوط المدخّن تحت مظلة ترافرتين كابولية تحيط بها أشجار الزيتون.',
    captionEn: 'Monumental pivoted smoked-oak door beneath a cantilevered travertine canopy framed by olive trees.',
    img: '/images/ext-entrance-approach.webp',
    hotspots: [
      {
        x: 39,
        y: 56,
        labelAr: 'بوابة البلوط المدخّن',
        labelEn: 'Smoked Oak Pivot Door',
        detailAr: 'خشب بلوط أوروبي مدخّن بزيت طبيعي مطفأ مقاوم للمناخ الساحلي.',
        detailEn: 'Kiln-smoked European oak finished in matte coastal-grade oil.',
      },
      {
        x: 62,
        y: 35,
        labelAr: 'مظلة الترافرتين الكابولية',
        labelEn: 'Travertine Canopy',
        detailAr: 'ألواح ترافرتين روماني مصقول بفواصل ظل غائرة ٨ مم.',
        detailEn: 'Cross-cut honed Roman travertine with 8mm shadow reveals.',
        targetRoom: 'living',
      },
    ],
  },
  {
    id: 'living',
    nameAr: 'الصالة الرئيسية المزدوجة',
    nameEn: 'Living Gallery',
    captionAr: 'ارتفاع مزدوج يجمع بين الحجر والبلوط المدخّن وإطلالة مباشرة على مسبح المرآة والبحر.',
    captionEn: 'Double-height salon uniting warm stone and smoked oak with uninterrupted sea views.',
    img: '/images/int-living-gallery.webp',
    hotspots: [
      {
        x: 68,
        y: 62,
        labelAr: 'مدفأة البازلت والترافرتين',
        labelEn: 'Monolithic Hearth',
        detailAr: 'كتلة ترافرتين كاملة تستند إلى قاعدة من البازلت البركاني الداكن.',
        detailEn: 'Full-height travertine chimney breast resting on a dark basalt plinth.',
      },
      {
        x: 24,
        y: 74,
        labelAr: 'مسبح المرآة اللا متناهي',
        labelEn: 'Mirror Infinity Pool',
        detailAr: 'مسبح مبطّن بحجر الأردواز الداكن يعكس لون السماء والأفق.',
        detailEn: 'Dark volcanic slate basin designed for calm mirror reflections.',
        targetRoom: 'terrace',
      },
      {
        x: 56,
        y: 12,
        labelAr: 'سقف الشرائح الخشبية',
        labelEn: 'Acoustic Oak Ceiling',
        detailAr: 'شرائح بلوط مدخّن تمتص الصدى وتمتد نحو الخارج دون انقطاع.',
        detailEn: 'Acoustic slatted smoked-oak soffit flowing smoothly to the terrace.',
      },
    ],
  },
  {
    id: 'kitchen',
    nameAr: 'المطبخ وغرفة الطعام',
    nameEn: 'Kitchen & Dining',
    captionAr: 'جزيرة ترافرتين منحوتة بطول ٥ أمتار وطاولة طعام من البلوط المدخّن تواجه البحر.',
    captionEn: 'Five-meter waterfall travertine island and smoked-oak dining gallery facing the horizon.',
    img: '/images/int-kitchen-dining.webp',
    hotspots: [
      {
        x: 44,
        y: 62,
        labelAr: 'جزيرة الترافرتين المنحوتة',
        labelEn: 'Travertine Island',
        detailAr: 'حواف مائلة متصلة وتجهيزات مطبخ مخفية بالبرونز المعتّق.',
        detailEn: 'Mitered waterfall travertine stone paired with aged-bronze faucet.',
      },
      {
        x: 72,
        y: 55,
        labelAr: 'الواجهة الزجاجية المنفتحة',
        labelEn: 'Pocket Sea Glazing',
        detailAr: 'زجاج منخفض الحديد شديد الصفاء ينفتح نحو الحديقة الصخرية.',
        detailEn: 'Low-iron sliding glass panels opening directly onto olive terraces.',
        targetRoom: 'master',
      },
    ],
  },
  {
    id: 'master',
    nameAr: 'الجناح الرئيسي',
    nameEn: 'Master Suite',
    captionAr: 'غرفة نوم هادئة معلّقة عند حافة المنحدر بإطلالة بحرية زاوية مزدوجة.',
    captionEn: 'Cantilevered primary suite poised above the cliff with dual-aspect sea exposure.',
    img: '/images/int-master-suite.webp',
    hotspots: [
      {
        x: 41,
        y: 44,
        labelAr: 'شرائح الخصوصية البرونزية',
        labelEn: 'Bronze Louver Screen',
        detailAr: 'شرائح رأسية دقيقة تصفّي الضوء الطبيعي وتحافظ على السكون والخصوصية.',
        detailEn: 'Slender vertical anodized bronze fins filtering harsh coastal glare.',
      },
      {
        x: 68,
        y: 52,
        labelAr: 'الزاوية البانورامية',
        labelEn: 'Corner Horizon Glass',
        detailAr: 'إطلالة مفتوحة بلا أعمدة ثقيلة تعانق خط الأفق البحري.',
        detailEn: 'Minimal mullion corner glazing framing endless water and twilight.',
        targetRoom: 'spa',
      },
    ],
  },
  {
    id: 'spa',
    nameAr: 'حمام السبا الحجري',
    nameEn: 'Stone Spa Bath',
    captionAr: 'حوض استحمام منحوت من الترافرتين يواجه فناءً خاصاً بأشجار الزيتون والبحر.',
    captionEn: 'Sculpted travertine soaking tub aligned with a private olive courtyard and calm sea.',
    img: '/images/int-spa-bathroom.webp',
    hotspots: [
      {
        x: 34,
        y: 72,
        labelAr: 'حوض الترافرتين المنحوت',
        labelEn: 'Carved Stone Tub',
        detailAr: 'قطعة حجرية متجانسة غير لامعة بصنبور أرضي من البرونز المعتّق.',
        detailEn: 'Freestanding matte honed travertine vessel with bronze floor filler.',
      },
      {
        x: 78,
        y: 62,
        labelAr: 'مغاسل البازلت المزدوجة',
        labelEn: 'Basalt Double Vanity',
        detailAr: 'أسطح من حجر البازلت الداكن المصقول مع أرفف بلوط مدخّن.',
        detailEn: 'Honed dark basalt double basin suspended above smoked-oak shelving.',
      },
    ],
  },
  {
    id: 'terrace',
    nameAr: 'المسبح والشرفة الخارجية',
    nameEn: 'Pool & Cliff Terrace',
    captionAr: 'لقاء الماء والسماء في ساعة الغسق عبر مسبح الأردواز الداكن والإضاءة المعمارية الخافتة.',
    captionEn: 'Water meets twilight across dark volcanic slate under restrained 2700K uplighting.',
    img: '/images/hero-twilight-blue.webp',
    hotspots: [
      {
        x: 56,
        y: 32,
        labelAr: 'الواجهة البرونزية المضاءة',
        labelEn: 'Illuminated Louvers',
        detailAr: 'إضاءة مخفية بدرجة 2700K تبرز إيقاع الشرائح الرأسية ليلاً.',
        detailEn: 'Concealed 2700K grazing highlights the bronze screen rhythm after dusk.',
      },
      {
        x: 42,
        y: 72,
        labelAr: 'سطح الأردواز المائي',
        labelEn: 'Dark Slate Reflection',
        detailAr: 'يعكس توهج المبنى الدافئ وألوان السماء الزرقاء كالمرآة.',
        detailEn: 'Dark slate lining transforms the basin into an architectural mirror.',
      },
    ],
  },
];

export const VirtualTourPage: React.FC = () => {
  const { lang, t } = useApp();
  const [roomId, setRoomId] = useState<string>('living');
  const [activeSpot, setActiveSpot] = useState<TourHotspot | null>(null);
  const [panPct, setPanPct] = useState(50);
  const dragRef = useRef<{ active: boolean; startX: number; startPan: number }>({
    active: false,
    startX: 0,
    startPan: 50,
  });

  const room = ROOMS.find((r) => r.id === roomId) || ROOMS[0];
  const roomImgRef = useRef<HTMLImageElement | null>(null);
  const Arrow = lang === 'ar' ? ArrowLeft : ArrowRight;

  useEffect(() => {
    document.title = t('الجولة الافتراضية | مَقَام', 'Virtual Tour | MAQAM');
  }, [lang]);

  useEffect(() => {
    setActiveSpot(null);
    setPanPct(50);
    if (roomImgRef.current && !prefersReducedMotion()) {
      gsap.fromTo(
        roomImgRef.current,
        { opacity: 0.35, scale: 1.03 },
        { opacity: 1, scale: 1, duration: 0.65, ease: MAQAM_EASE }
      );
    }
  }, [roomId]);

  const onPointerDown = (e: React.PointerEvent) => {
    dragRef.current = { active: true, startX: e.clientX, startPan: panPct };
  };
  const onPointerMove = (e: React.PointerEvent) => {
    if (!dragRef.current.active) return;
    const dx = e.clientX - dragRef.current.startX;
    const next = Math.max(0, Math.min(100, dragRef.current.startPan - dx * 0.16));
    setPanPct(next);
  };
  const onPointerUp = () => {
    dragRef.current.active = false;
  };

  return (
    <>
      <section className="page-hero">
        <div className="page-hero-bg">
          <img src="/images/int-living-gallery.webp" alt="" />
        </div>
        <div className="page-hero-scrim" />
        <div className="container page-hero-inner stack-xs">
          <span className="eyebrow">{t('استكشاف داخلي تفاعلي', 'Interactive Multi-Node Tour')}</span>
          <h1 className="page-title">{t('الجولة المعمارية داخل المسكن', 'Interactive Interior Walkthrough')}</h1>
          <p className="muted" style={{ maxWidth: '60ch', margin: 0 }}>
            {t(
              'استكشف ستة فراغات داخلية وخارجية مترابطة بالتحريك البانورامي الأفقي والنقر على نقاط التفاصيل المعمارية.',
              'Explore six connected interior and terrace spaces with smooth horizontal pan and architectural material hotspots.'
            )}
          </p>
        </div>
      </section>

      <section className="section">
        <div className="container stack-md">
          <div className="interior-tabs" role="tablist" aria-label={t('غرف الجولة', 'Tour rooms')}>
            {ROOMS.map((r, i) => (
              <button
                key={r.id}
                role="tab"
                aria-selected={r.id === roomId}
                type="button"
                className={`interior-tab ${r.id === roomId ? 'active' : ''}`}
                onClick={() => setRoomId(r.id)}
              >
                <span className="tabular" style={{ marginInlineEnd: '0.5rem', opacity: 0.72, display: 'inline-block' }}>0{i + 1}</span>
                <span>{lang === 'ar' ? r.nameAr : r.nameEn}</span>
              </button>
            ))}
          </div>

          <div
            className="tour-stage"
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerLeave={onPointerUp}
            role="region"
            aria-label={lang === 'ar' ? room.nameAr : room.nameEn}
          >
            <img
              ref={roomImgRef}
              src={room.img}
              alt={lang === 'ar' ? room.nameAr : room.nameEn}
              style={{ left: `${-panPct * 0.28}%` }}
              draggable={false}
            />

            {room.hotspots.map((spot, idx) => (
              <button
                key={idx}
                type="button"
                className={`hotspot-pin ${activeSpot === spot ? 'active' : ''}`}
                style={{ left: `${spot.x}%`, top: `${spot.y}%` }}
                onClick={(e) => {
                  e.stopPropagation();
                  setActiveSpot(spot);
                }}
                aria-label={lang === 'ar' ? spot.labelAr : spot.labelEn}
              >
                {idx + 1}
              </button>
            ))}

            <div className="viewer-3d-badge" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem' }}>
              <MoveHorizontal size={14} />
              <span>{t('اسحب أفقياً للاستعراض أو اضغط على النقاط المرقّمة', 'Drag horizontally to pan or tap numbered hotspots')}</span>
            </div>

            {activeSpot && (
              <div className="viewer-info-drawer" style={{ top: 'auto', bottom: '1.15rem' }}>
                <div className="flex-between" style={{ marginBottom: '0.35rem' }}>
                  <strong style={{ color: 'var(--accent-champagne)', fontSize: '0.96rem' }}>
                    {lang === 'ar' ? activeSpot.labelAr : activeSpot.labelEn}
                  </strong>
                  <button
                    type="button"
                    className="viewer-btn"
                    style={{ padding: '0.1rem 0.4rem' }}
                    onClick={() => setActiveSpot(null)}
                  >
                    ×
                  </button>
                </div>
                <p className="muted" style={{ fontSize: '0.84rem', margin: '0 0 0.65rem' }}>
                  {lang === 'ar' ? activeSpot.detailAr : activeSpot.detailEn}
                </p>
                {activeSpot.targetRoom && (
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={() => setRoomId(activeSpot.targetRoom!)}
                  >
                    <span>{t('الانتقال إلى الغرفة المجاورة', 'Move to Adjacent Space')}</span>
                    <Arrow size={14} />
                  </button>
                )}
              </div>
            )}
          </div>

          <div className="flex-between" style={{ paddingTop: '0.75rem', borderTop: '1px solid var(--line-dark)' }}>
            <div>
              <h2 style={{ fontSize: '1.75rem' }}>{lang === 'ar' ? room.nameAr : room.nameEn}</h2>
              <p className="muted" style={{ margin: '0.25rem 0 0' }}>
                {lang === 'ar' ? room.captionAr : room.captionEn}
              </p>
            </div>
            <Link to="/book-tour" className="btn btn-primary">
              {t('احجز جولة خاصة', 'Schedule Private Tour')}
            </Link>
          </div>
        </div>
      </section>
    </>
  );
};
