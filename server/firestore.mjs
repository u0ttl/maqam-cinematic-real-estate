import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { initializeApp, getApps, applicationDefault } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import { getAuth } from 'firebase-admin/auth';
import {
  AMENITIES_SEED,
  MATERIALS_SEED,
  PROJECTS_SEED,
  SITE_CONTENT_SEED,
  UNITS_SEED,
} from './firestore-data.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const CONFIG_PATH = path.join(__dirname, '..', 'firebase-applet-config.json');

const rawConfig = JSON.parse(fs.readFileSync(CONFIG_PATH, 'utf8'));
export const PROJECT_ID = rawConfig.projectId;
export const DATABASE_ID = rawConfig.firestoreDatabaseId;
export const ADMIN_EMAIL = (process.env.MAQAM_ADMIN_EMAIL || 'alfotaih2005@gmail.com').toLowerCase();

const app =
  getApps().length > 0
    ? getApps()[0]
    : initializeApp({
        credential: applicationDefault(),
        projectId: PROJECT_ID,
      });

export const db = getFirestore(app, DATABASE_ID);
export const adminAuth = getAuth(app);

let seedPromise = null;

export async function ensureSeeded() {
  if (seedPromise) return seedPromise;
  seedPromise = (async () => {
    try {
      const snap = await db.collection('projects').limit(1).get();
      if (!snap.empty) return true;

      const batch = db.batch();
      for (const p of PROJECTS_SEED) {
        batch.set(db.collection('projects').doc(p.slug), p);
      }
      for (const u of UNITS_SEED) {
        batch.set(db.collection('units').doc(u.code), u);
      }
      for (const a of AMENITIES_SEED) {
        batch.set(db.collection('amenities').doc(a.slug), a);
      }
      for (const m of MATERIALS_SEED) {
        batch.set(db.collection('materials').doc(m.slug), m);
      }
      const now = new Date().toISOString();
      for (const c of SITE_CONTENT_SEED) {
        batch.set(db.collection('site_content').doc(c.key), { ...c, updated_at: now });
      }
      batch.set(db.collection('meta').doc('counters'), {
        units: UNITS_SEED.length,
        inquiries: 0,
        tours: 0,
      });
      await batch.commit();
      console.log(`Seeded Firestore database ${DATABASE_ID} on project ${PROJECT_ID}`);
      return true;
    } catch (err) {
      seedPromise = null;
      throw err;
    }
  })();
  return seedPromise;
}

export async function nextCounter(counterKey) {
  const ref = db.collection('meta').doc('counters');
  return db.runTransaction(async (tx) => {
    const snap = await tx.get(ref);
    const data = snap.exists ? snap.data() || {} : {};
    const current = Number(data[counterKey] || 0);
    const next = current + 1;
    tx.set(ref, { ...data, [counterKey]: next }, { merge: true });
    return next;
  });
}
