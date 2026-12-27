import express from 'express';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { z } from 'zod';
import { ADMIN_EMAIL, DATABASE_ID, PROJECT_ID, adminAuth, db, ensureSeeded, nextCounter } from './firestore.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(__dirname, '..');
const DIST = path.join(ROOT, 'dist');
const isProd = process.env.NODE_ENV === 'production';
const PORT = Number(process.env.PORT || 8080);

const app = express();

app.disable('x-powered-by');
app.set('trust proxy', 1);

app.use(
  helmet({
    hsts: isProd ? { maxAge: 31536000, includeSubDomains: true } : false,
    crossOriginOpenerPolicy: { policy: 'same-origin-allow-popups' },
    crossOriginEmbedderPolicy: false,
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'", "'unsafe-inline'", 'https://apis.google.com', 'https://www.gstatic.com'],
        styleSrc: ["'self'", "'unsafe-inline'"],
        fontSrc: ["'self'", 'data:'],
        imgSrc: ["'self'", 'data:', 'blob:', 'https://lh3.googleusercontent.com', 'https://www.gstatic.com'],
        mediaSrc: ["'self'", 'blob:'],
        frameSrc: ["'self'", 'https://*.firebaseapp.com', 'https://accounts.google.com'],
        connectSrc: [
          "'self'",
          'https://*.googleapis.com',
          'https://*.firebaseio.com',
          'https://*.firebaseapp.com',
          'https://identitytoolkit.googleapis.com',
          'https://securetoken.googleapis.com',
          'https://www.googleapis.com',
        ],
        frameAncestors: ["'none'"],
        baseUri: ["'self'"],
        formAction: ["'self'"],
        upgradeInsecureRequests: isProd ? [] : null,
      },
    },
  })
);

app.use(express.json({ limit: '100kb' }));

// Allowlist Capacitor native WebView origins (Android: https://localhost, iOS: capacitor://localhost)
const ALLOWED_NATIVE_ORIGINS = new Set([
  'https://localhost',
  'capacitor://localhost',
  'http://localhost',
]);

app.use('/api', (req, res, next) => {
  const origin = req.headers.origin;
  if (origin && ALLOWED_NATIVE_ORIGINS.has(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
    res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PATCH,DELETE,OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');
    if (req.method === 'OPTIONS') return res.status(204).end();
    return next();
  }
  if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) return next();
  const referer = req.headers.referer;
  const host = req.headers.host;
  if (origin) {
    try {
      const originHost = new URL(origin).host;
      if (originHost !== host) {
        return res.status(403).json({ error: 'Cross-origin request rejected' });
      }
    } catch {
      return res.status(403).json({ error: 'Invalid Origin header' });
    }
  } else if (referer) {
    try {
      const refHost = new URL(referer).host;
      if (refHost !== host) {
        return res.status(403).json({ error: 'Cross-origin referer rejected' });
      }
    } catch {
      return res.status(403).json({ error: 'Invalid Referer header' });
    }
  }
  next();
});

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 400,
  standardHeaders: true,
  legacyHeaders: false,
});

const submitLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many requests, please wait a few minutes.' },
});

app.use('/api', apiLimiter);

// --- Firebase Auth Admin verification ---
async function verifyBearerToken(req) {
  const authHeader = req.headers.authorization || '';
  if (!authHeader.startsWith('Bearer ')) return null;
  const token = authHeader.slice(7).trim();
  if (!token) return null;
  try {
    return await adminAuth.verifyIdToken(token);
  } catch {
    return null;
  }
}

async function requireAdmin(req, res, next) {
  const decoded = await verifyBearerToken(req);
  if (!decoded) {
    return res.status(401).json({ error: 'Authentication required' });
  }
  const email = (decoded.email || '').toLowerCase();
  if (email !== ADMIN_EMAIL || decoded.email_verified !== true) {
    return res.status(403).json({ error: 'Admin access denied for this account' });
  }
  req.admin = { uid: decoded.uid, email, name: decoded.name || email, role: 'admin' };
  next();
}

const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

// --- Public API ---
app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'MAQAM Showcase API',
    backend: 'firestore-enterprise',
    projectId: PROJECT_ID,
    databaseId: DATABASE_ID,
    conceptualDemo: true,
  });
});

app.get(
  '/api/projects',
  asyncHandler(async (_req, res) => {
    await ensureSeeded();
    const snap = await db.collection('projects').orderBy('sort_order', 'asc').get();
    res.json(snap.docs.map((d) => d.data()));
  })
);

app.get(
  '/api/projects/:slug',
  asyncHandler(async (req, res) => {
    await ensureSeeded();
    const doc = await db.collection('projects').doc(req.params.slug).get();
    if (!doc.exists) return res.status(404).json({ error: 'Project not found' });
    const project = doc.data();
    const unitsSnap = await db.collection('units').where('project_id', '==', project.id).get();
    const units = unitsSnap.docs
      .map((d) => d.data())
      .sort((a, b) => a.floor - b.floor || a.price - b.price);
    res.json({ ...project, units });
  })
);

app.get(
  '/api/units',
  asyncHandler(async (req, res) => {
    await ensureSeeded();
    const { project, type, status, minPrice, maxPrice, minArea, bedrooms, q, sort } = req.query;
    const snap = await db.collection('units').get();
    let rows = snap.docs.map((d) => d.data());

    if (project && typeof project === 'string' && project !== 'all') {
      rows = rows.filter((u) => u.project_slug === project);
    }
    if (type && typeof type === 'string' && ['villa', 'residence', 'penthouse'].includes(type)) {
      rows = rows.filter((u) => u.type === type);
    }
    if (status && typeof status === 'string' && ['available', 'reserved', 'sold'].includes(status)) {
      rows = rows.filter((u) => u.status === status);
    }
    if (minPrice && Number.isFinite(Number(minPrice))) {
      rows = rows.filter((u) => u.price >= Number(minPrice));
    }
    if (maxPrice && Number.isFinite(Number(maxPrice))) {
      rows = rows.filter((u) => u.price <= Number(maxPrice));
    }
    if (minArea && Number.isFinite(Number(minArea))) {
      rows = rows.filter((u) => u.area_sqm >= Number(minArea));
    }
    if (bedrooms && Number.isFinite(Number(bedrooms)) && Number(bedrooms) > 0) {
      rows = rows.filter((u) => u.bedrooms >= Number(bedrooms));
    }
    if (q && typeof q === 'string' && q.trim().length > 0) {
      const needle = q.trim().slice(0, 80).toLowerCase();
      rows = rows.filter(
        (u) =>
          (u.title_ar || '').toLowerCase().includes(needle) ||
          (u.title_en || '').toLowerCase().includes(needle) ||
          (u.code || '').toLowerCase().includes(needle) ||
          (u.project_name_ar || '').toLowerCase().includes(needle) ||
          (u.project_name_en || '').toLowerCase().includes(needle)
      );
    }

    if (sort === 'price_desc') rows.sort((a, b) => b.price - a.price);
    else if (sort === 'area_desc') rows.sort((a, b) => b.area_sqm - a.area_sqm);
    else if (sort === 'area_asc') rows.sort((a, b) => a.area_sqm - b.area_sqm);
    else if (sort === 'bedrooms_desc') rows.sort((a, b) => b.bedrooms - a.bedrooms);
    else if (sort === 'newest') rows.sort((a, b) => b.id - a.id);
    else rows.sort((a, b) => a.price - b.price);

    res.json(rows);
  })
);

app.get(
  '/api/units/:idOrCode',
  asyncHandler(async (req, res) => {
    await ensureSeeded();
    const key = req.params.idOrCode;
    if (/^\d+$/.test(key)) {
      const snap = await db.collection('units').where('id', '==', Number(key)).limit(1).get();
      if (snap.empty) return res.status(404).json({ error: 'Unit not found' });
      return res.json(snap.docs[0].data());
    }
    const doc = await db.collection('units').doc(key.toUpperCase()).get();
    if (!doc.exists) return res.status(404).json({ error: 'Unit not found' });
    res.json(doc.data());
  })
);

app.get(
  '/api/amenities',
  asyncHandler(async (_req, res) => {
    await ensureSeeded();
    const snap = await db.collection('amenities').orderBy('sort_order', 'asc').get();
    res.json(snap.docs.map((d) => d.data()));
  })
);

app.get(
  '/api/materials',
  asyncHandler(async (_req, res) => {
    await ensureSeeded();
    const snap = await db.collection('materials').orderBy('sort_order', 'asc').get();
    res.json(snap.docs.map((d) => d.data()));
  })
);

app.get(
  '/api/content',
  asyncHandler(async (_req, res) => {
    await ensureSeeded();
    const snap = await db.collection('site_content').get();
    const out = {};
    for (const d of snap.docs) {
      const r = d.data();
      out[r.key || d.id] = { ar: r.value_ar, en: r.value_en };
    }
    res.json(out);
  })
);

const inquirySchema = z.object({
  full_name: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(160),
  phone: z.string().trim().max(40).optional().default(''),
  topic: z.enum(['general', 'residence', 'investment', 'press', 'studio']).optional().default('general'),
  unit_code: z.string().trim().max(32).optional().default(''),
  message: z.string().trim().min(8).max(2000),
});

app.post(
  '/api/inquiries',
  submitLimiter,
  asyncHandler(async (req, res) => {
    await ensureSeeded();
    const parsed = inquirySchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Invalid input', details: parsed.error.flatten().fieldErrors });
    }
    const id = await nextCounter('inquiries');
    const doc = {
      id,
      ...parsed.data,
      status: 'new',
      created_at: new Date().toISOString(),
    };
    await db.collection('inquiries').doc(String(id)).set(doc);
    res.status(201).json({ id, status: 'new' });
  })
);

const tourSchema = z.object({
  full_name: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(160),
  phone: z.string().trim().min(5).max(40),
  tour_type: z.enum(['private', 'virtual', 'architectural']),
  preferred_date: z.string().trim().regex(/^\d{4}-\d{2}-\d{2}$/),
  preferred_time: z.string().trim().min(3).max(20),
  project_slug: z.string().trim().max(64).optional().default(''),
  unit_code: z.string().trim().max(32).optional().default(''),
  notes: z.string().trim().max(1500).optional().default(''),
});

app.post(
  '/api/tours',
  submitLimiter,
  asyncHandler(async (req, res) => {
    await ensureSeeded();
    const parsed = tourSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Invalid input', details: parsed.error.flatten().fieldErrors });
    }
    const id = await nextCounter('tours');
    const doc = {
      id,
      ...parsed.data,
      status: 'pending',
      created_at: new Date().toISOString(),
    };
    await db.collection('tour_requests').doc(String(id)).set(doc);
    res.status(201).json({ id, status: 'pending' });
  })
);

// --- Auth session check (Firebase ID token) ---
app.get(
  '/api/auth/me',
  requireAdmin,
  asyncHandler(async (req, res) => {
    res.json({ user: req.admin });
  })
);

// --- Admin CMS API (Protected by verified Firebase Google ID token) ---
app.get(
  '/api/admin/overview',
  requireAdmin,
  asyncHandler(async (_req, res) => {
    await ensureSeeded();
    const [projectsSnap, unitsSnap, inquiriesSnap, toursSnap] = await Promise.all([
      db.collection('projects').get(),
      db.collection('units').get(),
      db.collection('inquiries').get(),
      db.collection('tour_requests').get(),
    ]);
    const availableCount = unitsSnap.docs.filter((d) => d.data().status === 'available').length;
    res.json({
      projectsCount: projectsSnap.size,
      unitsCount: unitsSnap.size,
      availableCount,
      inquiriesCount: inquiriesSnap.size,
      toursCount: toursSnap.size,
    });
  })
);

const adminUnitPatchSchema = z.object({
  title_ar: z.string().trim().min(2).max(160).optional(),
  title_en: z.string().trim().min(2).max(160).optional(),
  status: z.enum(['available', 'reserved', 'sold']).optional(),
  price: z.number().int().min(100000).max(500000000).optional(),
  area_sqm: z.number().int().min(30).max(10000).optional(),
  bedrooms: z.number().int().min(1).max(20).optional(),
});

app.patch(
  '/api/admin/units/:id',
  requireAdmin,
  asyncHandler(async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) return res.status(400).json({ error: 'Invalid id' });
    const parsed = adminUnitPatchSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: 'Invalid update', details: parsed.error.flatten().fieldErrors });
    const snap = await db.collection('units').where('id', '==', id).limit(1).get();
    if (snap.empty) return res.status(404).json({ error: 'Unit not found' });
    const ref = snap.docs[0].ref;
    await ref.update(parsed.data);
    const updated = await ref.get();
    res.json(updated.data());
  })
);

const adminUnitCreateSchema = z.object({
  code: z.string().trim().min(2).max(32).regex(/^[A-Za-z0-9-]+$/),
  project_id: z.number().int().positive(),
  title_ar: z.string().trim().min(2).max(160),
  title_en: z.string().trim().min(2).max(160),
  type: z.enum(['villa', 'residence', 'penthouse']),
  status: z.enum(['available', 'reserved', 'sold']).default('available'),
  price: z.number().int().min(100000).max(500000000),
  area_sqm: z.number().int().min(30).max(10000),
  terrace_sqm: z.number().int().min(0).max(10000).default(0),
  bedrooms: z.number().int().min(1).max(20),
  bathrooms: z.number().int().min(1).max(20),
  floor: z.number().int().min(0).max(100),
});

app.post(
  '/api/admin/units',
  requireAdmin,
  asyncHandler(async (req, res) => {
    await ensureSeeded();
    const parsed = adminUnitCreateSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: 'Invalid unit payload', details: parsed.error.flatten().fieldErrors });
    const d = parsed.data;
    const code = d.code.toUpperCase();
    const existing = await db.collection('units').doc(code).get();
    if (existing.exists) return res.status(409).json({ error: 'Unit code already exists' });

    const projSnap = await db.collection('projects').where('id', '==', d.project_id).limit(1).get();
    if (projSnap.empty) return res.status(400).json({ error: 'Invalid project reference' });
    const proj = projSnap.docs[0].data();

    const id = await nextCounter('units');
    const unitDoc = {
      id,
      code,
      project_id: d.project_id,
      project_slug: proj.slug,
      project_name_ar: proj.name_ar,
      project_name_en: proj.name_en,
      title_ar: d.title_ar,
      title_en: d.title_en,
      type: d.type,
      status: d.status,
      price: d.price,
      area_sqm: d.area_sqm,
      terrace_sqm: d.terrace_sqm,
      bedrooms: d.bedrooms,
      bathrooms: d.bathrooms,
      floor: d.floor,
      orientation_ar: 'جنوب غرب',
      orientation_en: 'South-West',
      view_ar: 'إطلالة بحرية مفتوحة',
      view_en: 'Open Sea Vista',
      summary_ar: 'وحدة مضافة عبر لوحة إدارة المحتوى العقارية التجريبية.',
      summary_en: 'Unit added via the conceptual CMS admin console.',
      hero_image: '/images/hero-golden-hour.webp',
      gallery: ['/images/hero-golden-hour.webp', '/images/int-living-gallery.webp'],
      features: [{ ar: 'تشطيبات ترافرتين وبرونز معتّق', en: 'Honed travertine & aged bronze finishes' }],
      model_zone: 'custom-unit',
    };
    await db.collection('units').doc(code).set(unitDoc);
    res.status(201).json(unitDoc);
  })
);

app.delete(
  '/api/admin/units/:id',
  requireAdmin,
  asyncHandler(async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) return res.status(400).json({ error: 'Invalid id' });
    const snap = await db.collection('units').where('id', '==', id).limit(1).get();
    if (snap.empty) return res.status(404).json({ error: 'Unit not found' });
    await snap.docs[0].ref.delete();
    res.json({ ok: true });
  })
);

app.get(
  '/api/admin/inquiries',
  requireAdmin,
  asyncHandler(async (_req, res) => {
    const snap = await db.collection('inquiries').get();
    const rows = snap.docs.map((d) => d.data()).sort((a, b) => Number(b.id || 0) - Number(a.id || 0));
    res.json(rows);
  })
);

app.patch(
  '/api/admin/inquiries/:id',
  requireAdmin,
  asyncHandler(async (req, res) => {
    const status = z.enum(['new', 'contacted', 'archived']).safeParse(req.body?.status);
    if (!status.success) return res.status(400).json({ error: 'Invalid status' });
    const ref = db.collection('inquiries').doc(String(Number(req.params.id)));
    const snap = await ref.get();
    if (!snap.exists) return res.status(404).json({ error: 'Inquiry not found' });
    await ref.update({ status: status.data });
    res.json({ ok: true });
  })
);

app.get(
  '/api/admin/tours',
  requireAdmin,
  asyncHandler(async (_req, res) => {
    const snap = await db.collection('tour_requests').get();
    const rows = snap.docs.map((d) => d.data()).sort((a, b) => Number(b.id || 0) - Number(a.id || 0));
    res.json(rows);
  })
);

app.patch(
  '/api/admin/tours/:id',
  requireAdmin,
  asyncHandler(async (req, res) => {
    const status = z.enum(['pending', 'confirmed', 'completed', 'cancelled']).safeParse(req.body?.status);
    if (!status.success) return res.status(400).json({ error: 'Invalid status' });
    const ref = db.collection('tour_requests').doc(String(Number(req.params.id)));
    const snap = await ref.get();
    if (!snap.exists) return res.status(404).json({ error: 'Tour request not found' });
    await ref.update({ status: status.data });
    res.json({ ok: true });
  })
);

app.patch(
  '/api/admin/content/:key',
  requireAdmin,
  asyncHandler(async (req, res) => {
    const key = req.params.key;
    if (!/^[a-z0-9_]{1,80}$/.test(key)) return res.status(400).json({ error: 'Invalid content key' });
    const parsed = z
      .object({ value_ar: z.string().trim().min(1).max(600), value_en: z.string().trim().min(1).max(600) })
      .safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: 'Invalid content payload' });
    await db
      .collection('site_content')
      .doc(key)
      .set(
        {
          key,
          value_ar: parsed.data.value_ar,
          value_en: parsed.data.value_en,
          updated_at: new Date().toISOString(),
        },
        { merge: true }
      );
    res.json({ ok: true });
  })
);

// --- Serve production build ---
if (fs.existsSync(DIST)) {
  app.use(
    express.static(DIST, {
      maxAge: '7d',
      index: false,
      setHeaders: (res, filePath) => {
        if (filePath.endsWith('sw.js')) {
          res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
        } else if (filePath.endsWith('manifest.webmanifest')) {
          res.setHeader('Content-Type', 'application/manifest+json; charset=utf-8');
          res.setHeader('Cache-Control', 'no-cache');
        } else if (filePath.endsWith('release.json')) {
          res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
        }
      },
    })
  );
  app.get('/{*splat}', (req, res, next) => {
    if (req.path.startsWith('/api/')) return next();
    res.setHeader('Cache-Control', 'no-cache');
    res.sendFile(path.join(DIST, 'index.html'));
  });
}

app.use((err, _req, res, _next) => {
  console.error('Server error:', err?.message || err);
  res.status(500).json({ error: 'Internal server error' });
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`MAQAM Cloud server running on port ${PORT} (project: ${PROJECT_ID}, db: ${DATABASE_ID})`);
});
