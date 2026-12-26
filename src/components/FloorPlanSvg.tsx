import React, { useState } from 'react';
import type { Unit } from '../types';
import { useApp } from '../context/AppContext';

interface RoomDef {
  id: string;
  labelAr: string;
  labelEn: string;
  dim: string;
  x: number;
  y: number;
  w: number;
  h: number;
  noteAr: string;
  noteEn: string;
}

function roomsForType(type: Unit['type']): RoomDef[] {
  if (type === 'villa') {
    return [
      { id: 'foyer', labelAr: 'ردهة الوصول', labelEn: 'Arrival Foyer', dim: '6.2 × 4.0 m', x: 60, y: 20, w: 170, h: 110, noteAr: 'باب بلوط مدخّن محوري تحت كوة ضوء خطية', noteEn: 'Pivoted smoked-oak door beneath a linear skylight' },
      { id: 'salon', labelAr: 'الصالة الرئيسية', labelEn: 'Living Gallery', dim: '11.4 × 7.5 m', x: 240, y: 20, w: 300, h: 170, noteAr: 'ارتفاع مزدوج مع موقد بازلتي وإطلالة بحرية كاملة', noteEn: 'Double-height salon with basalt hearth & sea wall' },
      { id: 'kitchen', labelAr: 'المطبخ والطعام', labelEn: 'Kitchen & Dining', dim: '8.2 × 5.2 m', x: 60, y: 140, w: 170, h: 140, noteAr: 'جزيرة ترافرتين مصقولة بطول ٥ أمتار', noteEn: '5-meter monolithic honed travertine island' },
      { id: 'master', labelAr: 'الجناح الرئيسي', labelEn: 'Master Suite', dim: '7.8 × 6.0 m', x: 550, y: 20, w: 190, h: 170, noteAr: 'زاوية زجاجية كابولية مفتوحة على الأفق', noteEn: 'Cantilevered corner glazing above the horizon' },
      { id: 'spa', labelAr: 'حمام السبا', labelEn: 'Stone Spa Bath', dim: '5.4 × 4.4 m', x: 550, y: 200, w: 190, h: 80, noteAr: 'حوض استحمام منحوت من الترافرتين يطل على الزيتون', noteEn: 'Carved travertine soaking tub facing olive court' },
      { id: 'pool', labelAr: 'مسبح المرآة والتراس', labelEn: 'Infinity Pool & Deck', dim: '22.0 × 4.6 m', x: 60, y: 292, w: 680, h: 88, noteAr: 'مسبح مبطّن بحجر الأردواز الداكن على حافة الجرف', noteEn: 'Dark-slate mirror infinity pool along cliff rim' },
    ];
  }
  return [
    { id: 'foyer', labelAr: 'المدخل', labelEn: 'Foyer', dim: '4.4 × 3.2 m', x: 60, y: 30, w: 140, h: 100, noteAr: 'خزائن مخفية من البلوط المدخّن وإضاءة خافتة', noteEn: 'Concealed smoked-oak joinery & soft lighting' },
    { id: 'salon', labelAr: 'مجلس المعيشة', labelEn: 'Main Salon', dim: '9.2 × 6.1 m', x: 210, y: 30, w: 300, h: 165, noteAr: 'انفتاح مباشر على التراس المظلل بشرائح البرونز', noteEn: 'Opens onto bronze-louvered loggia terrace' },
    { id: 'master', labelAr: 'الجناح الرئيسي', labelEn: 'Master Suite', dim: '6.4 × 4.8 m', x: 520, y: 30, w: 220, h: 165, noteAr: 'شرفة خاصة وإطلالة غروب جانبية', noteEn: 'Private terrace with sunset exposure' },
    { id: 'kitchen', labelAr: 'المطبخ المفتوح', labelEn: 'Open Kitchen', dim: '5.8 × 4.0 m', x: 60, y: 140, w: 140, h: 140, noteAr: 'أسطح ترافرتين مطفأ وأجهزة مدمجة بالكامل', noteEn: 'Honed travertine surfaces & integrated appliances' },
    { id: 'suites', labelAr: 'أجنحة الضيوف', labelEn: 'Guest Suites', dim: '8.5 × 4.2 m', x: 210, y: 205, w: 300, h: 75, noteAr: 'خصوصية تامة مع حمامات حجرية داخلية', noteEn: 'En-suite stone baths & acoustic privacy' },
    { id: 'spa', labelAr: 'حمام رئيسي', labelEn: 'Primary Bath', dim: '4.8 × 3.4 m', x: 520, y: 205, w: 220, h: 75, noteAr: 'تجهيزات برونز معتّق وإضاءة طبيعية ناعمة', noteEn: 'Aged bronze fixtures & diffused daylight' },
    { id: 'terrace', labelAr: 'التراس البانورامي', labelEn: 'Horizon Terrace', dim: '18.5 × 3.6 m', x: 60, y: 292, w: 680, h: 86, noteAr: 'إطلالة مفتوحة مع درابزين زجاجي دون إطارات', noteEn: 'Frameless glass balustrade overlooking the sea' },
  ];
}

export const FloorPlanSvg: React.FC<{ unit: Unit }> = ({ unit }) => {
  const { lang, t } = useApp();
  const rooms = roomsForType(unit.type);
  const [selected, setSelected] = useState<RoomDef>(rooms[1]);

  return (
    <div style={{ border: '1px solid var(--line-dark)', background: 'var(--bg-basalt)', borderRadius: '2px', overflow: 'hidden' }}>
      <div className="flex-between" style={{ padding: '1rem 1.25rem', borderBottom: '1px solid var(--line-dark)' }}>
        <div>
          <span className="eyebrow">{t('مخطط معماري تفاعلي تصوري', 'Conceptual Interactive Floor Plan')}</span>
          <div style={{ fontSize: '0.82rem', color: 'var(--ink-light-muted)', marginTop: '0.2rem' }}>
            {t('اضغط على أي فراغ معماري لاستعراض أبعاده وتفاصيله', 'Select any architectural zone to inspect dimensions & finish notes')}
          </div>
        </div>
        <span className="tabular" style={{ fontSize: '0.84rem', color: 'var(--accent-champagne)' }}>
          {unit.area_sqm} m² + {unit.terrace_sqm} m²
        </span>
      </div>

      <div style={{ padding: '1rem', overflowX: 'auto' }}>
        <svg
          viewBox="0 0 800 410"
          style={{ width: '100%', minWidth: '520px', display: 'block' }}
          role="img"
          aria-label={t(`مخطط الوحدة ${unit.code}`, `Floor plan for unit ${unit.code}`)}
        >
          {/* Architectural drafting border & compass */}
          <rect x="42" y="10" width="716" height="384" fill="#12110f" stroke="rgba(244,239,230,0.18)" strokeWidth="1" />
          {/* North arrow */}
          <g transform="translate(772, 42)" fill="none" stroke="#B8935A" strokeWidth="1.2">
            <circle cx="0" cy="0" r="14" strokeOpacity="0.5" />
            <path d="M0 -10 L4 4 L0 1 L-4 4 Z" fill="#B8935A" />
            <text x="0" y="27" textAnchor="middle" fill="#A9A094" fontSize="9" stroke="none">N</text>
          </g>

          {rooms.map((room) => {
            const active = selected.id === room.id;
            const isPool = room.id === 'pool' || room.id === 'terrace';
            return (
              <g
                key={room.id}
                onClick={() => setSelected(room)}
                style={{ cursor: 'pointer' }}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => e.key === 'Enter' && setSelected(room)}
              >
                <rect
                  x={room.x}
                  y={room.y}
                  width={room.w}
                  height={room.h}
                  fill={
                    active
                      ? 'rgba(184,147,90,0.22)'
                      : isPool
                      ? 'rgba(46,79,88,0.28)'
                      : 'rgba(244,239,230,0.03)'
                  }
                  stroke={active ? '#D8BC8E' : 'rgba(244,239,230,0.28)'}
                  strokeWidth={active ? 1.8 : 1}
                />
                <text
                  x={room.x + room.w / 2}
                  y={room.y + room.h / 2 - 4}
                  textAnchor="middle"
                  fill={active ? '#F4EFE6' : '#D5CDC0'}
                  fontSize="13"
                  fontFamily="IBM Plex Sans Arabic, Plus Jakarta Sans, sans-serif"
                >
                  {lang === 'ar' ? room.labelAr : room.labelEn}
                </text>
                <text
                  x={room.x + room.w / 2}
                  y={room.y + room.h / 2 + 15}
                  textAnchor="middle"
                  fill="#B8935A"
                  fontSize="10.5"
                  fontFamily="Plus Jakarta Sans, sans-serif"
                >
                  {room.dim}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      <div
        className="flex-between"
        style={{
          padding: '1rem 1.25rem',
          borderTop: '1px solid var(--line-dark)',
          background: 'rgba(244,239,230,0.02)',
        }}
      >
        <div>
          <strong style={{ color: 'var(--ink-light)', fontSize: '1rem', fontWeight: 500 }}>
            {lang === 'ar' ? selected.labelAr : selected.labelEn}
          </strong>
          <p className="muted" style={{ margin: '0.2rem 0 0', fontSize: '0.86rem' }}>
            {lang === 'ar' ? selected.noteAr : selected.noteEn}
          </p>
        </div>
        <span className="tabular" style={{ color: 'var(--accent-champagne)', fontSize: '0.9rem' }}>
          {selected.dim}
        </span>
      </div>
    </div>
  );
};
