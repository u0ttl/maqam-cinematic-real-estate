import express from 'express';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import crypto from 'node:crypto';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { z } from 'zod';
import { initDatabase } from '../database/seed.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(__dirname, '..');
const DIST = path.join(ROOT, 'dist');
const isProd = process.env.NODE_ENV === 'production';
const PORT = Number(process.env.PORT || 3001);
if (isProd && (!process.env.SESSION_SECRET || process.env.SESSION_SECRET.length < 24)) {
  console.warn('WARNING: SESSION_SECRET missing or short in production; generating ephemeral secret (sessions will reset on restart).');
}
const SESSION_SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');
const COOKIE_NAME = 'maqam_session';

const db = initDatabase();
const app = express();

app.disable('x-powered-by');
app.set('trust proxy', 1);

app.use(
  helmet({
    hsts: isProd ? { maxAge: 31536000, includeSubDomains: true } : false,
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'", "'unsafe-inline'"],
        styleSrc: ["'self'", "'unsafe-inline'"],
        fontSrc: ["'self'", 'data:'],
        imgSrc: ["'self'", 'data:', 'blob:'],
        mediaSrc: ["'self'", 'blob:'],
        connectSrc: ["'self'"],
        frameAncestors: ["'none'"],
        baseUri: ["'self'"],
        formAction: ["'self'"],
        upgradeInsecureRequests: isProd ? [] : null,
      },
    },
    crossOriginEmbedderPolicy: false,
  })
);

app.use(express.json({ limit: '100kb' }));

// CSRF protection: verify Origin/Referer matches Host on state-changing API requests
app.use('/api', (req, res, next) => {
  if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) return next();
  const origin = req.headers.origin;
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

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 15,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many login attempts. Please try again later.' },
});

app.use('/api', apiLimiter);

// --- Signed HttpOnly session helpers ---
function signToken(payload) {
  const data = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(data).digest('base64url');
  return `${data}.${sig}`;
}

function verifyToken(token) {
  if (!token || !token.includes('.')) return null;
  const [data, sig] = token.split('.');
  const expected = crypto.createHmac('sha256', SESSION_SECRET).update(data).digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expected);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) return null;
  try {
    const parsed = JSON.parse(Buffer.from(data, 'base64url').toString('utf8'));
    if (!parsed.exp || Date.now() > parsed.exp) return null;
    return parsed;
  } catch {
    return null;
  }
}

function parseCookies(req) {
  const header = req.headers.cookie || '';
  const map = {};
  for (const part of header.split(';')) {
    const idx = part.indexOf('=');
    if (idx > 0) {
      const k = part.slice(0, idx).trim();
      const v = part.slice(idx + 1).trim();
      map[k] = decodeURIComponent(v);
    }
  }
  return map;
}

function verifyPassword(password, stored) {
  const [salt, keyHex] = (stored || '').split(':');
  if (!salt || !keyHex) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const keyBuf = Buffer.from(keyHex, 'hex');
  if (derived.length !== keyBuf.length) return false;
  return crypto.timingSafeEqual(derived, keyBuf);
}

function requireAdmin(req, res, next) {
  const cookies = parseCookies(req);
  const session = verifyToken(cookies[COOKIE_NAME]);
  if (!session || session.role !== 'admin') {
    return res.status(401).json({ error: 'Authentication required' });
  }
  req.admin = session;
  next();
}

function parseProject(row) {
  if (!row) return null;
  return {
    ...row,
    gallery: safeJson(row.gallery_json, []),
    highlights: safeJson(row.highlights_json, []),
  };
}

function parseUnit(row) {
  if (!row) return null;
  return {
    ...row,
    gallery: safeJson(row.gallery_json, []),
    features: safeJson(row.features_json, []),
  };
}

function safeJson(str, fallback) {
  try {
    return JSON.parse(str);
  } catch {
    return fallback;
  }
}

// --- Public API ---
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', service: 'MAQAM Showcase API', conceptualDemo: true });
});

app.get('/api/projects', (_req, res) => {
  const rows = db.prepare('SELECT * FROM projects ORDER BY sort_order ASC, id ASC').all();
  res.json(rows.map(parseProject));
});

app.get('/api/projects/:slug', (req, res) => {
  const row = db.prepare('SELECT * FROM projects WHERE slug = ?').get(req.params.slug);
  if (!row) return res.status(404).json({ error: 'Project not found' });
  const units = db
    .prepare('SELECT * FROM units WHERE project_id = ? ORDER BY floor ASC, price ASC')
    .all(row.id)
    .map(parseUnit);
  res.json({ ...parseProject(row), units });
});

app.get('/api/units', (req, res) => {
  const { project, type, status, minPrice, maxPrice, minArea, bedrooms, q, sort } = req.query;
  const clauses = [];
  const params = [];

  if (project && typeof project === 'string' && project !== 'all') {
    clauses.push('p.slug = ?');
    params.push(project);
  }
  if (type && typeof type === 'string' && ['villa', 'residence', 'penthouse'].includes(type)) {
    clauses.push('u.type = ?');
    params.push(type);
  }
  if (status && typeof status === 'string' && ['available', 'reserved', 'sold'].includes(status)) {
    clauses.push('u.status = ?');
    params.push(status);
  }
  if (minPrice && Number.isFinite(Number(minPrice))) {
    clauses.push('u.price >= ?');
    params.push(Number(minPrice));
  }
  if (maxPrice && Number.isFinite(Number(maxPrice))) {
    clauses.push('u.price <= ?');
    params.push(Number(maxPrice));
  }
  if (minArea && Number.isFinite(Number(minArea))) {
    clauses.push('u.area_sqm >= ?');
    params.push(Number(minArea));
  }
  if (bedrooms && Number.isFinite(Number(bedrooms)) && Number(bedrooms) > 0) {
    clauses.push('u.bedrooms >= ?');
    params.push(Number(bedrooms));
  }
  if (q && typeof q === 'string' && q.trim().length > 0) {
    const like = `%${q.trim().slice(0, 80)}%`;
    clauses.push('(u.title_ar LIKE ? OR u.title_en LIKE ? OR u.code LIKE ? OR p.name_ar LIKE ? OR p.name_en LIKE ?)');
    params.push(like, like, like, like, like);
  }

  let orderBy = 'u.price ASC';
  if (sort === 'price_desc') orderBy = 'u.price DESC';
  else if (sort === 'area_desc') orderBy = 'u.area_sqm DESC';
  else if (sort === 'area_asc') orderBy = 'u.area_sqm ASC';
  else if (sort === 'bedrooms_desc') orderBy = 'u.bedrooms DESC';
  else if (sort === 'newest') orderBy = 'u.id DESC';

  const whereSql = clauses.length ? `WHERE ${clauses.join(' AND ')}` : '';
  const rows = db
    .prepare(
      `SELECT u.*, p.slug as project_slug, p.name_ar as project_name_ar, p.name_en as project_name_en
       FROM units u
       JOIN projects p ON u.project_id = p.id
       ${whereSql}
       ORDER BY ${orderBy}`
    )
    .all(...params);

  res.json(rows.map(parseUnit));
});

app.get('/api/units/:idOrCode', (req, res) => {
  const key = req.params.idOrCode;
  const isNum = /^\d+$/.test(key);
  const row = isNum
    ? db
        .prepare(
          `SELECT u.*, p.slug as project_slug, p.name_ar as project_name_ar, p.name_en as project_name_en
           FROM units u JOIN projects p ON u.project_id = p.id WHERE u.id = ?`
        )
        .get(Number(key))
    : db
        .prepare(
          `SELECT u.*, p.slug as project_slug, p.name_ar as project_name_ar, p.name_en as project_name_en
           FROM units u JOIN projects p ON u.project_id = p.id WHERE UPPER(u.code) = UPPER(?)`
        )
        .get(key);
  if (!row) return res.status(404).json({ error: 'Unit not found' });
  res.json(parseUnit(row));
});

app.get('/api/amenities', (_req, res) => {
  res.json(db.prepare('SELECT * FROM amenities ORDER BY sort_order ASC').all());
});

app.get('/api/materials', (_req, res) => {
  res.json(db.prepare('SELECT * FROM materials ORDER BY sort_order ASC').all());
});

app.get('/api/content', (_req, res) => {
  const rows = db.prepare('SELECT key, value_ar, value_en FROM site_content').all();
  const out = {};
  for (const r of rows) out[r.key] = { ar: r.value_ar, en: r.value_en };
  res.json(out);
});

const inquirySchema = z.object({
  full_name: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(160),
  phone: z.string().trim().max(40).optional().default(''),
  topic: z.enum(['general', 'residence', 'investment', 'press', 'studio']).optional().default('general'),
  unit_code: z.string().trim().max(32).optional().default(''),
  message: z.string().trim().min(8).max(2000),
});

app.post('/api/inquiries', submitLimiter, (req, res) => {
  const parsed = inquirySchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: 'Invalid input', details: parsed.error.flatten().fieldErrors });
  }
  const d = parsed.data;
  const info = db
    .prepare(
      'INSERT INTO inquiries (full_name, email, phone, topic, unit_code, message) VALUES (?, ?, ?, ?, ?, ?)'
    )
    .run(d.full_name, d.email, d.phone, d.topic, d.unit_code, d.message);
  res.status(201).json({ id: Number(info.lastInsertRowid), status: 'new' });
});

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

app.post('/api/tours', submitLimiter, (req, res) => {
  const parsed = tourSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: 'Invalid input', details: parsed.error.flatten().fieldErrors });
  }
  const d = parsed.data;
  const info = db
    .prepare(
      `INSERT INTO tour_requests (full_name, email, phone, tour_type, preferred_date, preferred_time, project_slug, unit_code, notes)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(d.full_name, d.email, d.phone, d.tour_type, d.preferred_date, d.preferred_time, d.project_slug, d.unit_code, d.notes);
  res.status(201).json({ id: Number(info.lastInsertRowid), status: 'pending' });
});

// --- Auth API ---
const loginSchema = z.object({
  username: z.string().trim().min(1).max(64),
  password: z.string().min(1).max(128),
});

app.post('/api/auth/login', loginLimiter, (req, res) => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Invalid credentials format' });
  const user = db
    .prepare('SELECT id, username, password_hash, role FROM admin_users WHERE username = ?')
    .get(parsed.data.username);
  if (!user || !verifyPassword(parsed.data.password, user.password_hash)) {
    return res.status(401).json({ error: 'Invalid username or password' });
  }
  const token = signToken({ sub: user.id, username: user.username, role: user.role, exp: Date.now() + 12 * 3600 * 1000 });
  const secureFlag = process.env.NODE_ENV === 'production' && req.secure ? '; Secure' : '';
  res.setHeader(
    'Set-Cookie',
    `${COOKIE_NAME}=${encodeURIComponent(token)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=43200${secureFlag}`
  );
  res.json({ user: { id: user.id, username: user.username, role: user.role } });
});

app.post('/api/auth/logout', (_req, res) => {
  res.setHeader('Set-Cookie', `${COOKIE_NAME}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0`);
  res.json({ ok: true });
});

app.get('/api/auth/me', (req, res) => {
  const cookies = parseCookies(req);
  const session = verifyToken(cookies[COOKIE_NAME]);
  if (!session) return res.status(401).json({ error: 'Unauthenticated' });
  res.json({ user: { id: session.sub, username: session.username, role: session.role } });
});

// --- Admin CMS API (Protected) ---
app.get('/api/admin/overview', requireAdmin, (_req, res) => {
  const projectsCount = db.prepare('SELECT COUNT(*) as c FROM projects').get().c;
  const unitsCount = db.prepare('SELECT COUNT(*) as c FROM units').get().c;
  const availableCount = db.prepare("SELECT COUNT(*) as c FROM units WHERE status = 'available'").get().c;
  const inquiriesCount = db.prepare('SELECT COUNT(*) as c FROM inquiries').get().c;
  const toursCount = db.prepare('SELECT COUNT(*) as c FROM tour_requests').get().c;
  res.json({ projectsCount, unitsCount, availableCount, inquiriesCount, toursCount });
});

const adminUnitPatchSchema = z.object({
  title_ar: z.string().trim().min(2).max(160).optional(),
  title_en: z.string().trim().min(2).max(160).optional(),
  status: z.enum(['available', 'reserved', 'sold']).optional(),
  price: z.number().int().min(100000).max(500000000).optional(),
  area_sqm: z.number().int().min(30).max(10000).optional(),
  bedrooms: z.number().int().min(1).max(20).optional(),
});

app.patch('/api/admin/units/:id', requireAdmin, (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) return res.status(400).json({ error: 'Invalid id' });
  const parsed = adminUnitPatchSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Invalid update', details: parsed.error.flatten().fieldErrors });
  const d = parsed.data;
  const sets = [];
  const params = [];
  for (const [k, v] of Object.entries(d)) {
    if (v !== undefined) {
      sets.push(`${k} = ?`);
      params.push(v);
    }
  }
  if (!sets.length) return res.status(400).json({ error: 'No fields provided' });
  params.push(id);
  const r = db.prepare(`UPDATE units SET ${sets.join(', ')} WHERE id = ?`).run(...params);
  if (!r.changes) return res.status(404).json({ error: 'Unit not found' });
  const updated = db.prepare('SELECT * FROM units WHERE id = ?').get(id);
  res.json(parseUnit(updated));
});

const adminUnitCreateSchema = z.object({
  code: z.string().trim().min(2).max(24),
  project_id: z.number().int().positive(),
  title_ar: z.string().trim().min(2).max(160),
  title_en: z.string().trim().min(2).max(160),
  type: z.enum(['villa', 'residence', 'penthouse']),
  status: z.enum(['available', 'reserved', 'sold']).default('available'),
  price: z.number().int().min(100000),
  area_sqm: z.number().int().min(30),
  terrace_sqm: z.number().int().min(0).default(0),
  bedrooms: z.number().int().min(1).max(20),
  bathrooms: z.number().int().min(1).max(20),
  floor: z.number().int().min(0).max(100),
});

app.post('/api/admin/units', requireAdmin, (req, res) => {
  const parsed = adminUnitCreateSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Invalid unit payload', details: parsed.error.flatten().fieldErrors });
  const d = parsed.data;
  try {
    const info = db
      .prepare(
        `INSERT INTO units (
          code, project_id, title_ar, title_en, type, status, price, area_sqm, terrace_sqm,
          bedrooms, bathrooms, floor, orientation_ar, orientation_en, view_ar, view_en,
          summary_ar, summary_en, hero_image, gallery_json, features_json, model_zone
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        d.code, d.project_id, d.title_ar, d.title_en, d.type, d.status, d.price, d.area_sqm, d.terrace_sqm,
        d.bedrooms, d.bathrooms, d.floor,
        'جنوب غرب', 'South-West', 'إطلالة بحرية مفتوحة', 'Open Sea Vista',
        'وحدة مضافة عبر لوحة إدارة المحتوى العقارية التجريبية.', 'Unit added via the conceptual CMS admin console.',
        '/images/hero-golden-hour.webp',
        JSON.stringify(['/images/hero-golden-hour.webp', '/images/int-living-gallery.webp']),
        JSON.stringify([{ ar: 'تشطيبات ترافرتين وبرونز معتّق', en: 'Honed travertine & aged bronze finishes' }]),
        'custom-unit'
      );
    const created = db.prepare('SELECT * FROM units WHERE id = ?').get(info.lastInsertRowid);
    res.status(201).json(parseUnit(created));
  } catch (err) {
    res.status(409).json({ error: 'Unit code already exists or invalid project reference' });
  }
});

app.delete('/api/admin/units/:id', requireAdmin, (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) return res.status(400).json({ error: 'Invalid id' });
  const r = db.prepare('DELETE FROM units WHERE id = ?').run(id);
  if (!r.changes) return res.status(404).json({ error: 'Unit not found' });
  res.json({ ok: true });
});

app.get('/api/admin/inquiries', requireAdmin, (_req, res) => {
  res.json(db.prepare('SELECT * FROM inquiries ORDER BY id DESC').all());
});

app.patch('/api/admin/inquiries/:id', requireAdmin, (req, res) => {
  const status = z.enum(['new', 'contacted', 'archived']).safeParse(req.body?.status);
  if (!status.success) return res.status(400).json({ error: 'Invalid status' });
  db.prepare('UPDATE inquiries SET status = ? WHERE id = ?').run(status.data, Number(req.params.id));
  res.json({ ok: true });
});

app.get('/api/admin/tours', requireAdmin, (_req, res) => {
  res.json(db.prepare('SELECT * FROM tour_requests ORDER BY id DESC').all());
});

app.patch('/api/admin/tours/:id', requireAdmin, (req, res) => {
  const status = z.enum(['pending', 'confirmed', 'completed', 'cancelled']).safeParse(req.body?.status);
  if (!status.success) return res.status(400).json({ error: 'Invalid status' });
  db.prepare('UPDATE tour_requests SET status = ? WHERE id = ?').run(status.data, Number(req.params.id));
  res.json({ ok: true });
});

app.patch('/api/admin/content/:key', requireAdmin, (req, res) => {
  const parsed = z
    .object({ value_ar: z.string().trim().min(1).max(600), value_en: z.string().trim().min(1).max(600) })
    .safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Invalid content payload' });
  db.prepare(
    'UPDATE site_content SET value_ar = ?, value_en = ?, updated_at = CURRENT_TIMESTAMP WHERE key = ?'
  ).run(parsed.data.value_ar, parsed.data.value_en, req.params.key);
  res.json({ ok: true });
});

// --- Serve production build ---
if (fs.existsSync(DIST)) {
  app.use(express.static(DIST, { maxAge: '7d', index: false }));
  app.get('/{*splat}', (req, res, next) => {
    if (req.path.startsWith('/api/')) return next();
    res.sendFile(path.join(DIST, 'index.html'));
  });
}

app.use((err, _req, res, _next) => {
  console.error('Server error:', err);
  res.status(500).json({ error: 'Internal server error' });
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`MAQAM server running at http://localhost:${PORT}`);
});
