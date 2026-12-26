import React, { useEffect, useState } from 'react';
import { Moon, Pause, Play, Sun, Sunrise, Sunset } from 'lucide-react';
import { useApp } from '../context/AppContext';

interface SolarFrame {
  id: 'dawn' | 'noon' | 'golden' | 'night';
  time: string;
  elevation: string;
  kelvin: string;
  labelAr: string;
  labelEn: string;
  captionAr: string;
  captionEn: string;
  img: string;
  pos: number;
  Icon: typeof Sun;
}

const FRAMES: SolarFrame[] = [
  {
    id: 'dawn',
    time: '06:15',
    elevation: '9°',
    kelvin: '4400 K',
    labelAr: 'الفجر',
    labelEn: 'Dawn',
    captionAr: 'ضباب صباحي خافت يعانق المنحدر البازلتي مع انعكاس وردي ناعم على الخليج.',
    captionEn: 'Soft coastal mist rising off dark basalt cliffs beneath a pale rose-gold horizon.',
    img: '/images/hero-dawn-aerial.webp',
    pos: 0,
    Icon: Sunrise,
  },
  {
    id: 'noon',
    time: '12:30',
    elevation: '64°',
    kelvin: '5600 K',
    labelAr: 'الظهيرة',
    labelEn: 'Noon',
    captionAr: 'ظلال هندسية حادة ترسمها الكوابيل فوق الترافرتين المصقول ومسبح الأردواز.',
    captionEn: 'Crisp geometric shadows cast by cantilevered overhangs across honed travertine and slate water.',
    img: '/images/ext-pool-noon.webp',
    pos: 33,
    Icon: Sun,
  },
  {
    id: 'golden',
    time: '17:45',
    elevation: '14°',
    kelvin: '3100 K',
    labelAr: 'الغروب الذهبي',
    labelEn: 'Golden Hour',
    captionAr: 'شمس منخفضة تحوّل الحجر الروماني إلى لون العسل وتوقظ توهج الشرائح البرونزية.',
    captionEn: 'Low grazing sun warms Roman travertine to honey while bronze louvers cast rhythmic lines.',
    img: '/images/hero-golden-hour.webp',
    pos: 67,
    Icon: Sunset,
  },
  {
    id: 'night',
    time: '21:30',
    elevation: '-18°',
    kelvin: '2700 K',
    labelAr: 'الليل',
    labelEn: 'Night',
    captionAr: 'سماء مخملية مرصّعة بالنجوم وإنارة داخلية خافتة تنعكس على سطح المسبح الساكن.',
    captionEn: 'Velvet indigo night balanced by discreet 2700K interior glow mirroring in the slate pool.',
    img: '/images/ext-night-sanctuary.webp',
    pos: 100,
    Icon: Moon,
  },
];

export const DaylightStage: React.FC = () => {
  const { lang, t } = useApp();
  const [sliderVal, setSliderVal] = useState<number>(67);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => {
      setSliderVal((v) => (v >= 100 ? 0 : +(v + 0.8).toFixed(1)));
    }, 60);
    return () => window.clearInterval(id);
  }, [playing]);

  // Compute smooth blend weights across the 4 frames
  const weights = FRAMES.map((f) => {
    const dist = Math.abs(sliderVal - f.pos);
    return Math.max(0, 1 - dist / 33.4);
  });

  const nearestIdx = sliderVal < 17 ? 0 : sliderVal < 50 ? 1 : sliderVal < 84 ? 2 : 3;
  const active = FRAMES[nearestIdx];

  return (
    <div className="daylight-stage">
      <div className="daylight-viewport">
        {FRAMES.map((f, i) => (
          <img
            key={f.id}
            src={f.img}
            alt={lang === 'ar' ? f.labelAr : f.labelEn}
            loading="lazy"
            style={{
              opacity: weights[i],
              transform: `scale(${1.02 + weights[i] * 0.02})`,
            }}
          />
        ))}
        <div className="daylight-scrim" />

        <div className="daylight-telemetry">
          <span className="tabular">{active.time}</span>
          <span>·</span>
          <span className="tabular">
            {t('زاوية الشمس', 'ALT')} {active.elevation}
          </span>
          <span>·</span>
          <span className="tabular">{active.kelvin}</span>
        </div>

        <div className="daylight-caption">
          <h3 style={{ fontSize: 'clamp(1.35rem, 2.4vw, 2rem)', marginBottom: '0.25rem' }}>
            {lang === 'ar' ? active.labelAr : active.labelEn}
          </h3>
          <p className="muted" style={{ margin: 0, maxWidth: '48ch', fontSize: '0.9rem' }}>
            {lang === 'ar' ? active.captionAr : active.captionEn}
          </p>
        </div>
      </div>

      <div className="daylight-controls">
        <div className="daylight-hours" role="tablist" aria-label={t('أوقات اليوم', 'Solar hours')}>
          {FRAMES.map((f) => {
            const Icon = f.Icon;
            const isActive = active.id === f.id;
            return (
              <button
                key={f.id}
                role="tab"
                aria-selected={isActive}
                type="button"
                className={`viewer-btn ${isActive ? 'active' : ''}`}
                id={`btn-solar-${f.id}`}
                onClick={() => {
                  setPlaying(false);
                  setSliderVal(f.pos);
                }}
              >
                <Icon size={14} />
                <span>{lang === 'ar' ? f.labelAr : f.labelEn}</span>
              </button>
            );
          })}
        </div>

        <div className="daylight-scrubber-wrap">
          <button
            type="button"
            className="icon-btn"
            style={{ width: '36px', height: '36px', flexShrink: 0 }}
            onClick={() => setPlaying((p) => !p)}
            aria-label={playing ? t('إيقاف العرض الزمني', 'Pause cycle') : t('تشغيل العرض الزمني', 'Play cycle')}
          >
            {playing ? <Pause size={14} /> : <Play size={14} />}
          </button>
          <input
            type="range"
            min={0}
            max={100}
            step={0.5}
            value={sliderVal}
            onChange={(e) => {
              setPlaying(false);
              setSliderVal(Number(e.target.value));
            }}
            aria-label={t('شريط توقيت الضوء الطبيعي', 'Daylight timeline scrubber')}
            className="daylight-range"
          />
        </div>
      </div>
    </div>
  );
};
