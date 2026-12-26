import { DatabaseSync } from 'node:sqlite';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DB_PATH = path.join(__dirname, 'maqam.sqlite');
const SCHEMA_PATH = path.join(__dirname, 'schema.sql');

export function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${hash}`;
}

export function initDatabase() {
  const db = new DatabaseSync(DB_PATH);
  const schema = fs.readFileSync(SCHEMA_PATH, 'utf8');
  db.exec(schema);

  const countProjects = db.prepare('SELECT COUNT(*) as c FROM projects').get().c;
  if (countProjects > 0) {
    return db;
  }

  // Seed admin account — require explicit env credentials in production
  const isProd = process.env.NODE_ENV === 'production';
  const adminUser = process.env.MAQAM_ADMIN_USER || (isProd ? '' : 'admin');
  const adminPass = process.env.MAQAM_ADMIN_PASS || (isProd ? '' : 'MaqamStudio2026!');
  if (adminUser && adminPass) {
    db.prepare(
      'INSERT OR IGNORE INTO admin_users (username, password_hash, role) VALUES (?, ?, ?)'
    ).run(adminUser, hashPassword(adminPass), 'admin');
  } else if (isProd) {
    console.warn('SECURITY: Skipping default admin seed in production because MAQAM_ADMIN_USER / MAQAM_ADMIN_PASS are unset.');
  }

  // Seed Projects
  const insertProject = db.prepare(`
    INSERT INTO projects (
      slug, name_ar, name_en, tagline_ar, tagline_en, description_ar, description_en,
      location_ar, location_en, architecture_style_ar, architecture_style_en,
      total_units, floors_label_ar, floors_label_en, completion_year, starting_price,
      hero_image, gallery_json, highlights_json, masterplan_x, masterplan_y, sort_order
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const p1 = insertProject.run(
    'cliff-pavilions',
    'أجنحة الجرف',
    'Cliff Pavilions',
    'ملاذات معلّقة فوق صخر البازلت وأفق البحر',
    'Cantilevered sanctuaries poised above basalt rock and horizon',
    'مجموعة محدودة من ١٢ فيلا كابولية مستقلة صُممت لتعانق حافة الجرف الصخري مباشرة. تلتقي ألواح الترافرتين الروماني المصقول مع قواعد خرسانية بازلتية داكنة، وتنفتح الواجهات الزجاجية كاملة على مسابح مرايا لا متناهية تعكس هدوء الخليج.',
    'An intimate collection of 12 standalone cantilevered villas sculpted directly along the cliff edge. Honed Roman travertine slabs meet board-formed charcoal basalt plinths, opening seamlessly onto dark-slate mirror infinity pools above the bay.',
    'الحافة الجنوبية — رأس السَّديم (موقع تصوري)',
    'Southern Rim — Ras Al-Sadeem (Conceptual)',
    'حداثة جرفية كابولية (ترافرتين وبازلت)',
    'Cantilevered Cliffside Modernism',
    12,
    '٢ – ٣ مستويات متدرجة',
    '2–3 Stepped Levels',
    '2028 (تصوري)',
    4850000,
    '/images/hero-golden-hour.webp',
    JSON.stringify([
      '/images/hero-golden-hour.webp',
      '/images/ext-cliff-profile.webp',
      '/images/ext-entrance-approach.webp',
      '/images/ext-pool-noon.webp',
      '/images/int-living-gallery.webp',
      '/images/int-kitchen-dining.webp',
    ]),
    JSON.stringify([
      { ar: 'مسابح مرايا لا متناهية خاصة بعمق ٢٢ متراً', en: 'Private 22m dark-slate mirror infinity pools' },
      { ar: 'بروز كابولي معماري بمسافة ٤.٨ أمتار فوق البحر', en: '4.8m architectural cantilever projecting toward the sea' },
      { ar: 'مدخل خاص مسوّر بأشجار الزيتون المعمّر', en: 'Secluded arrival court framed by ancient olive trees' },
    ]),
    32,
    68,
    1
  ).lastInsertRowid;

  const p2 = insertProject.run(
    'light-terraces',
    'تراسات الضوء',
    'Light Terraces',
    'أربع طبقات متدرجة تتنفس الضوء الطبيعي والسكينة',
    'Four cascading tiers shaped around daylight and stillness',
    '٢٤ مسكناً متدرجاً تنساب على منحدر الهضبة البازلتية كمدرّجات حجرية هادئة. توفر شرائح البرونز المعتّق خصوصية تامة وتصفّي أشعة الشمس إلى خطوط ضوئية متبدلة طوال اليوم داخل الصالات والحدائق الخاصة.',
    'Twenty-four terraced residences cascading naturally down the basalt slope like quiet stone amphitheaters. Vertical fluted aged-bronze brise-soleil screens filter coastal light into rhythmic linear shadows across private gardens and lounges.',
    'المنحدر الأوسط — رأس السَّديم (موقع تصوري)',
    'Mid-Slope — Ras Al-Sadeem (Conceptual)',
    'مدرّجات معمارية متداخلة مع الحدائق',
    'Stepped Courtyard Architecture',
    24,
    '٤ مستويات متدرجة',
    '4 Terraced Levels',
    '2028 (تصوري)',
    2650000,
    '/images/ext-light-terraces.webp',
    JSON.stringify([
      '/images/ext-light-terraces.webp',
      '/images/hero-dawn-aerial.webp',
      '/images/int-master-suite.webp',
      '/images/int-spa-bathroom.webp',
      '/images/int-kitchen-dining.webp',
    ]),
    JSON.stringify([
      { ar: 'مسابح غاطسة خاصة وتراسات حجرية مزروعة', en: 'Private plunge pools and planted stone terraces' },
      { ar: 'شرائح برونز رأسية قابلة لتعديل الخصوصية والظل', en: 'Fluted bronze louvers calibrated for privacy and shade' },
      { ar: 'اتصال مباشر بممرات الحدائق والمجمع الصحي', en: 'Direct pedestrian link to olive groves and wellness spa' },
    ]),
    56,
    48,
    2
  ).lastInsertRowid;

  const p3 = insertProject.run(
    'panorama-crown',
    'دار البانوراما',
    'Panorama Crown',
    'تاج شبه الجزيرة وإطلالة ٢٧٠ درجة على الأفق المفتوح',
    'The crest of the headland with 270-degree horizon vistas',
    'ثماني وحدات بنتهاوس نادرة تتوّج أعلى نقطة في مَقَام بستة مستويات متراجعة نحو الخلف. صُممت بأسقف بلوط مدخّن مزدوجة الارتفاع ومواقد حجرية من البازلت وتراسات سماوية مجهزة لسهرات الغسق.',
    'Eight rare sky penthouses crowning the highest point of MAQAM across six setback levels. Defined by double-height smoked oak ceilings, monolithic basalt hearths, and expansive twilight sky terraces framing an unbroken horizon.',
    'القمة الغربية — رأس السَّديم (موقع تصوري)',
    'Western Crest — Ras Al-Sadeem (Conceptual)',
    'بنتهاوس بانورامي متراجع المستويات',
    'Setback Sky-Penthouse Architecture',
    8,
    '٦ مستويات متراجعة',
    '6 Setback Levels',
    '2029 (تصوري)',
    6400000,
    '/images/ext-panorama-crown.webp',
    JSON.stringify([
      '/images/ext-panorama-crown.webp',
      '/images/hero-twilight-blue.webp',
      '/images/ext-night-sanctuary.webp',
      '/images/int-living-gallery.webp',
      '/images/int-master-suite.webp',
    ]),
    JSON.stringify([
      { ar: 'إطلالات بانورامية مفتوحة ٢٧٠ درجة على البحر والمنحدر', en: 'Uninterrupted 270-degree sea and cliffside panoramas' },
      { ar: 'مصاعد خاصة تفتح مباشرة على ردهة الوصول', en: 'Key-locked private elevators opening into stone foyers' },
      { ar: 'تراسات سماوية واسعة بمساحات تتجاوز ١٩٠ م²', en: 'Expansive sky terraces exceeding 190 sqm' },
    ]),
    76,
    29,
    3
  ).lastInsertRowid;

  // Seed Units (9 realistic curated demo units across projects)
  const insertUnit = db.prepare(`
    INSERT INTO units (
      code, project_id, title_ar, title_en, type, status, price, area_sqm, terrace_sqm,
      bedrooms, bathrooms, floor, orientation_ar, orientation_en, view_ar, view_en,
      summary_ar, summary_en, hero_image, gallery_json, features_json, model_zone
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const units = [
    [
      'CP-01', p1, 'جناح الكابولي الشرقي', 'Eastern Cantilever Pavilion', 'villa', 'available',
      5950000, 680, 240, 5, 6, 1, 'جنوب شرق', 'South-East', 'إطلالة مفتوحة على الخليج والجرف', 'Direct Bay & Cliff Panorama',
      'فيلا رئيسية من ثلاثة مستويات تتدلى فوق المنحدر مع مسبح مرآة لا متناهي بطول ٢٢ متراً وصالة مزدوجة الارتفاع.',
      'Signature three-level cliffside villa poised directly above the basalt drop with a 22m infinity pool and double-height living gallery.',
      '/images/hero-golden-hour.webp',
      JSON.stringify(['/images/hero-golden-hour.webp', '/images/int-living-gallery.webp', '/images/int-kitchen-dining.webp', '/images/int-spa-bathroom.webp']),
      JSON.stringify([
        { ar: 'مسبح لا متناهي مدفأ من الأردواز الداكن', en: 'Heated dark-slate infinity pool' },
        { ar: 'صالة معيشة بارتفاع مزدوج وموقد بازلتي', en: 'Double-height salon with basalt hearth' },
        { ar: 'مطبخ عرض مفتوح بجزيرة ترافرتين بطول ٥م', en: 'Show kitchen with 5m monolithic travertine island' },
        { ar: 'فناء زيتون خاص وغرفة تأمل', en: 'Private olive courtyard & meditation room' },
      ]),
      'cliff-east'
    ],
    [
      'CP-02', p1, 'جناح الغسق الغربي', 'West Dusk Pavilion', 'villa', 'available',
      5420000, 610, 210, 4, 5, 1, 'غرب', 'West', 'إطلالة غروب مباشرة على البحر', 'Direct Sunset Horizon',
      'مسكن مستقل يتميز بتراس غربي عميق مغطى بأخشاب البلوط المدخّن وواجهة برونزية تحجب وهج الظهيرة.',
      'Standalone residence featuring a deep smoked-oak covered sunset terrace and vertical bronze louvers calibrated against midday glare.',
      '/images/ext-cliff-profile.webp',
      JSON.stringify(['/images/ext-cliff-profile.webp', '/images/hero-twilight-blue.webp', '/images/int-master-suite.webp', '/images/int-spa-bathroom.webp']),
      JSON.stringify([
        { ar: 'مسبح مرآة بعرض ١٨ متراً', en: '18m mirror infinity pool' },
        { ar: 'جناح رئيسي معلّق بزاوية زجاجية', en: 'Cantilevered corner-glass master suite' },
        { ar: 'مدخل حجري مستقل بمظلة ترافرتين', en: 'Private travertine-canopy arrival court' },
      ]),
      'cliff-west'
    ],
    [
      'CP-04', p1, 'جناح الأفق الكبير', 'Grand Horizon Villa', 'villa', 'reserved',
      6850000, 790, 290, 6, 7, 1, 'جنوب غرب', 'South-West', 'إطلالة ٣٠٠° على الرأس الصخري', '300° Headland Panorama',
      'أكبر فيلات أجنحة الجرف بمساحات ضيافة منفصلة ومجلس خارجي غائر وحديقة صخرية محيطة.',
      'The largest pavilion on the headland featuring separate guest quarters, a sunken fire terrace, and wrap-around dry-stone gardens.',
      '/images/ext-pool-noon.webp',
      JSON.stringify(['/images/ext-pool-noon.webp', '/images/ext-entrance-approach.webp', '/images/int-living-gallery.webp', '/images/int-kitchen-dining.webp']),
      JSON.stringify([
        { ar: 'جناح ضيوف مستقل بمدخل جانبي', en: 'Detached guest pavilion' },
        { ar: 'جلسة نار غائرة من البازلت', en: 'Sunken basalt fire lounge' },
        { ar: 'موقف مغطى تحت الأرض لأربع سيارات', en: 'Subterranean 4-car stone gallery garage' },
      ]),
      'cliff-crest'
    ],
    [
      'LT-101', p2, 'تراس الزيتون', 'Olive Grove Terrace', 'residence', 'available',
      2680000, 285, 95, 2, 3, 1, 'جنوب', 'South', 'الحديقة الصخرية ومجرى البحر', 'Stone Gardens & Sea Channel',
      'مسكن أرضي متدرج يمتزج بحديقة زيتون خاصة مع مسبح غاطس من حجر الأردواز ومطبخ بلوط مدخّن.',
      'Garden-level stepped residence opening into an ancient olive court with a private slate plunge pool and smoked-oak kitchen.',
      '/images/ext-light-terraces.webp',
      JSON.stringify(['/images/ext-light-terraces.webp', '/images/int-kitchen-dining.webp', '/images/int-master-suite.webp']),
      JSON.stringify([
        { ar: 'حديقة زيتون خاصة مسوّرة بالحجر', en: 'Private dry-stone olive garden' },
        { ar: 'مسبح غاطس خاص بطول ٧م', en: '7m private slate plunge pool' },
        { ar: 'تشطيبات ترافرتين مطفأ وبرونز معتّق', en: 'Honed travertine & aged bronze finishes' },
      ]),
      'terrace-1'
    ],
    [
      'LT-204', p2, 'تراس الظل الذهبي', 'Golden Shadow Terrace', 'residence', 'available',
      3240000, 355, 120, 3, 4, 2, 'جنوب شرق', 'South-East', 'إطلالة مرتفعة على الخليج والمدرجات', 'Elevated Bay & Terraces',
      'مسكن في المستوى الثاني يتمتع بتكوين ضوئي مذهل عبر الشرائح البرونزية وحمام رئيسي بحوض ترافرتين منحوت.',
      'Second-tier residence showcasing dramatic filtered light through bronze louvers and a sculpted freestanding travertine soaking tub.',
      '/images/int-spa-bathroom.webp',
      JSON.stringify(['/images/int-spa-bathroom.webp', '/images/ext-light-terraces.webp', '/images/int-living-gallery.webp']),
      JSON.stringify([
        { ar: 'حوض استحمام منحوت من قطعة ترافرتين واحدة', en: 'Monolithic carved travertine tub' },
        { ar: 'تراس واسع بمساحة ١٢٠ م²', en: '120 sqm shaded loggia terrace' },
        { ar: 'نظام تحكم ذكي بالإضاءة والتكييف', en: 'Integrated architectural lighting & climate' },
      ]),
      'terrace-2'
    ],
    [
      'LT-308', p2, 'تراس النسيم العالي', 'High Breeze Residence', 'residence', 'sold',
      3890000, 420, 145, 4, 5, 3, 'جنوب غرب', 'South-West', 'إطلالة ساحلية مفتوحة', 'Unobstructed Coastal Vista',
      'وحدة زاوية فسيحة في الطبقة الثالثة من التراسات مع جدار زجاجي متصل يفتح الصالة بالكامل على النسيم البحري.',
      'Corner residence on tier three with pocket glass sliders uniting the interior salon with the elevated coastal deck.',
      '/images/int-kitchen-dining.webp',
      JSON.stringify(['/images/int-kitchen-dining.webp', '/images/ext-light-terraces.webp', '/images/int-master-suite.webp']),
      JSON.stringify([
        { ar: 'إطلالة زاوية مزدوجة', en: 'Dual-aspect corner sea exposure' },
        { ar: 'غرفة طعام تتسع لعشرة ضيوف', en: 'Ten-seat smoked oak dining gallery' },
      ]),
      'terrace-3'
    ],
    [
      'PC-401', p3, 'بنتهاوس الشفق', 'Twilight Crown Penthouse', 'penthouse', 'available',
      6400000, 540, 195, 4, 5, 4, 'غرب', 'West', 'بانوراما غروب ٢٧٠ درجة', '270° Sunset Horizon',
      'بنتهاوس استثنائي على المستوى الرابع من دار البانوراما يضم تراساً سماوياً يحيط بالصالة الرئيسية ومسبحاً معلقاً.',
      'Rare sky penthouse on level four wrapped by a 195 sqm stone sky terrace and suspended dark-slate lap pool.',
      '/images/ext-panorama-crown.webp',
      JSON.stringify(['/images/ext-panorama-crown.webp', '/images/hero-twilight-blue.webp', '/images/int-living-gallery.webp', '/images/int-master-suite.webp']),
      JSON.stringify([
        { ar: 'مصعد خاص إلى الردهة الحجرية', en: 'Private elevator landing' },
        { ar: 'تراس سماوي بمساحة ١٩٥ م²', en: '195 sqm panoramic sky terrace' },
        { ar: 'مسبح معلق مطل على البحر', en: 'Cantilevered sky lap pool' },
      ]),
      'crown-4'
    ],
    [
      'PC-502', p3, 'بنتهاوس السماء الصافية', 'Clear Sky Penthouse', 'penthouse', 'reserved',
      7250000, 620, 230, 5, 6, 5, 'جنوب غرب', 'South-West', 'إطلالة شاملة على شبه الجزيرة والبحر', 'Full Peninsula & Sea View',
      'جناح علوي متراجع الخصوصية صُمم لهواة الهدوء والعمارة الصامتة مع مكتبة خاصة وإضاءة نهارية علوية.',
      'Setback upper residence crafted for collectors of quiet architecture with a smoked-oak library and gallery skylight.',
      '/images/ext-night-sanctuary.webp',
      JSON.stringify(['/images/ext-night-sanctuary.webp', '/images/ext-panorama-crown.webp', '/images/int-master-suite.webp']),
      JSON.stringify([
        { ar: 'ارتفاع سقف ٣.٨ أمتار', en: '3.8m clear ceiling height' },
        { ar: 'جناح رئيسي بحمام سبا مزدوج', en: 'Master suite with dual stone spa bath' },
      ]),
      'crown-5'
    ],
    [
      'PC-601', p3, 'تاج مَقَام الملكي', 'The MAQAM Apex Crown', 'penthouse', 'available',
      9800000, 840, 340, 5, 7, 6, 'بانورامي ٣٦٠°', '360° Panoramic', 'الإطلالة الأعلى في كامل المشروع', 'Highest Vantage Across MAQAM',
      'قمة المشروع بأكمله؛ بنتهاوس وحيد يشغل المستوى السادس كاملاً مع فناء مفتوح للسماء ومسبح لا متناهي وخدمة ضيافة خاصة.',
      'The singular apex residence occupying the entire sixth level with an open-air sky atrium, mirror infinity pool, and discreet private concierge.',
      '/images/hero-twilight-blue.webp',
      JSON.stringify(['/images/hero-twilight-blue.webp', '/images/ext-panorama-crown.webp', '/images/int-living-gallery.webp', '/images/int-kitchen-dining.webp', '/images/int-spa-bathroom.webp']),
      JSON.stringify([
        { ar: 'يشغل الطابق السادس بالكامل', en: 'Full-floor singular crest residence' },
        { ar: 'تراس علوي بمساحة ٣٤٠ م²', en: '340 sqm wrap-around horizon terrace' },
        { ar: 'مسبح لا متناهي وردهة استقبال خاصة', en: 'Infinity pool & private arrival lounge' },
        { ar: 'تخصيص كامل للخامات مع المعماري', en: 'Bespoke material curation with architects' },
      ]),
      'crown-apex'
    ],
  ];

  for (const u of units) {
    insertUnit.run(...u);
  }

  // Seed Amenities
  const insertAmenity = db.prepare(`
    INSERT INTO amenities (slug, category_ar, category_en, title_ar, title_en, description_ar, description_en, hours_ar, hours_en, image, sort_order)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const amenitiesData = [
    [
      'horizon-pool', 'المياه والاسترخاء', 'Water & Stillness',
      'مسبح الأفق البازلتي', 'Basalt Horizon Pool',
      'مسبح مرآة مشترك بطول ٤٢ متراً محفور على حافة المنحدر ومبطّن بحجر الأردواز الداكن، تحيط به أسرة استرخاء من الساج والكتان الطبيعي.',
      'A 42-meter shared cliff-edge mirror pool lined in dark volcanic slate, bordered by understated teak and raw-linen loungers.',
      'يومياً ٠٦:٠٠ – ٢٣:٠٠', 'Daily 06:00 – 23:00',
      '/images/amenity-infinity-pool.webp', 1
    ],
    [
      'stone-spa', 'العافية والسكينة', 'Wellness & Ritual',
      'الملاذ الصحي الحجري', 'Monolithic Stone Spa',
      'أجنحة استحمام وعلاج محفورة في الترافرتين الدافئ والبازلت الرطب، تضم أحواضاً حجرية منحوتة، ساونا بلوط مدخّن، وفناء زيتون صامتاً.',
      'Thermal suites carved from warm travertine and honed basalt featuring monolithic soaking vessels, smoked-oak saunas, and silent olive courts.',
      'يومياً ٠٨:٠٠ – ٢٢:٠٠', 'Daily 08:00 – 22:00',
      '/images/amenity-private-spa.webp', 2
    ],
    [
      'olive-promenade', 'الطبيعة والممرات', 'Landscape & Paths',
      'ممرات الزيتون الصخرية', 'Cliffside Olive Promenade',
      'شبكة مشاة خالية من المركبات تربط جميع الأجنحة والتراسات وسط أشجار الزيتون المعمّر والنباتات البرية وجدران الحجر الجاف.',
      'Car-free limestone paths weaving between residences through mature olive groves, wild rosemary, and hand-stacked dry-stone walls.',
      'مفتوح على مدار الساعة', 'Open 24 Hours',
      '/images/amenity-estate-promenade.webp', 3
    ],
    [
      'private-salon', 'الضيافة الخاصة', 'Private Hospitality',
      'صالون الغسق ومكتبة العمارة', 'Dusk Lounge & Monograph Library',
      'مساحة التقاء هادئة للسكان والضيوف تطل على الخليج عبر شرائح برونزية دافئة، وتضم موقداً بازلتياً وخدمة ضيافة انتقائية.',
      'An intimate resident salon framing the bay through fluted bronze screens, complete with a basalt hearth and curated architectural library.',
      'يومياً ١٠:٠٠ – ٠٠:٠٠', 'Daily 10:00 – 00:00',
      '/images/amenity-lounge-terrace.webp', 4
    ],
  ];
  for (const a of amenitiesData) insertAmenity.run(...a);

  // Seed Materials
  const insertMaterial = db.prepare(`
    INSERT INTO materials (slug, name_ar, name_en, origin_ar, origin_en, finish_ar, finish_en, application_ar, application_en, swatch_hex, image, sort_order)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const materialsData = [
    [
      'roman-travertine', 'ترافرتين روماني مصقول', 'Honed Roman Travertine',
      'محاجر تيفولي (تصوري للمواصفات)', 'Tivoli Quarries (Spec Reference)',
      'قصّ عرضي مطفأ مع فواصل ظل غائرة ٨ مم', 'Cross-cut matte honed with 8mm shadow reveals',
      'الواجهات الكابولية، الجدران الداخلية، وجزر المطابخ المنحوتة', 'Cantilevered facades, interior walls & sculptural kitchen islands',
      '#D6C9B6', '/images/mat-travertine-detail.webp', 1
    ],
    [
      'aged-bronze', 'برونز معتّق ومضلع', 'Fluted Aged Bronze',
      'ألمنيوم مؤكسد بدرجة برونزية عميقة', 'Deep-anodized architectural aluminum-bronze',
      'سحب رأسي مطفأ مقاوم للأملاح الساحلية', 'Marine-grade vertical fluted satin patina',
      'شرائح كسر الشمس (Brise-Soleil) وإطارات الزجاج النحيفة', 'Brise-soleil privacy screens & ultra-slim glazing mullions',
      '#6E5739', '/images/mat-bronze-louvers.webp', 2
    ],
    [
      'smoked-oak', 'بلوط أوروبي مدخّن', 'Smoked European Oak',
      'أخشاب معتمدة مستدامة', 'FSC-certified kiln-smoked timber',
      'شرائح صوتية طبيعية بزيت غير لامع', 'Natural matte-oil acoustic slatted profile',
      'الأسقف الغائرة الممتدة للخارج، بوابة الوصول الرئيسية، والخزائن', 'Continuous soffit ceilings, pivot entrance door & millwork',
      '#4A3829', '/images/mat-smoked-oak.webp', 3
    ],
    [
      'charcoal-basalt', 'بازلت وأردواز بركاني داكن', 'Charcoal Basalt & Dark Slate',
      'صخر طبيعي متوافق مع تضاريس الجرف', 'Natural dark volcanic stone & slate',
      'خرسانة مدموكة بألواح خشبية / حجر مصقول مائي', 'Board-formed concrete / water-honed slate',
      'القواعد الإنشائية، أحواض السباحة المرايا، ومواقد النار', 'Structural plinths, mirror infinity pools & hearth bases',
      '#2B2B29', '/images/mat-basalt-water.webp', 4
    ],
  ];
  for (const m of materialsData) insertMaterial.run(...m);

  // Seed Editable Site Content
  const insertContent = db.prepare('INSERT INTO site_content (key, value_ar, value_en) VALUES (?, ?, ?)');
  const contentEntries = [
    ['hero_title', 'حيث يسكن الضوء في الحجر', 'Where Light Inhabits Stone'],
    ['hero_subtitle', '٤٤ مسكناً معمارياً نادراً منحوتاً فوق جرف بازلتي يطل على الأفق المفتوح', 'Forty-four architectural residences poised above volcanic basalt and open sea'],
    ['hero_cta_primary', 'استكشف المساكن', 'Explore Residences'],
    ['hero_cta_secondary', 'احجز جولة خاصة', 'Book Private Tour'],
    ['demo_notice', 'مشروع تجريبي تصوري: جميع العقارات والأسعار والمخططات والصور نموذج عرض رقمي وليست عروضاً عقارية حقيقية للبيع.', 'Conceptual Showcase: All properties, prices, plans, and visuals are fictional demonstration assets, not live real estate offerings.'],
    ['philosophy_lead', 'لا نضيف مبنى فوق الأرض، بل نستخرج مساحة سكنية صامتة من خط الأفق والصخر.', 'We do not place a building on land; we carve a silent vessel for living out of rock and horizon.'],
    ['contact_email', 'concierge@maqam-showcase.example', 'concierge@maqam-showcase.example'],
    ['contact_phone', '+00 000 000 0000 (بيانات تجريبية)', '+00 000 000 0000 (Demo Placeholder)'],
  ];
  for (const c of contentEntries) insertContent.run(...c);

  // Seed 2 clearly labeled fictional demo inquiries/tours for CMS demonstration
  db.prepare(
    `INSERT INTO inquiries (full_name, email, phone, topic, unit_code, message, status)
     VALUES (?, ?, ?, ?, ?, ?, ?)`
  ).run(
    'زائر تجريبي — استفسار أولي',
    'demo.visitor@example.com',
    '+000000000',
    'residence',
    'CP-01',
    'رسالة تجريبية لاختبار تدفق لوحة التحكم وإدارة استفسارات العملاء.',
    'new'
  );

  db.prepare(
    `INSERT INTO tour_requests (full_name, email, phone, tour_type, preferred_date, preferred_time, project_slug, unit_code, notes, status)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    'نموذج حجز جولة تجريبي',
    'demo.tour@example.com',
    '+000000001',
    'virtual',
    '2027-01-15',
    '16:30',
    'cliff-pavilions',
    'CP-01',
    'طلب تجريبي مسبق في قاعدة البيانات لشرح حالة التأكيد داخل لوحة الإدارة.',
    'confirmed'
  );

  return db;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const db = initDatabase();
  console.log('MAQAM SQLite database initialized and seeded at:', DB_PATH);
  db.close();
}
