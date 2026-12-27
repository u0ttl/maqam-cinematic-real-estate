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
export const SCHEMA_VERSION = '2026.12.1';

const app =
  getApps().length > 0
    ? getApps()[0]
    : initializeApp({
        credential: applicationDefault(),
        projectId: PROJECT_ID,
      });

export const db = getFirestore(app, DATABASE_ID);
export const adminAuth = getAuth(app);

/**
 * Explicit, versioned, idempotent catalog seed & metadata initialization.
 * NEVER called from GET/POST request handlers, and NEVER resets existing inquiry/tour counters
 * or overwrites existing user submissions/units.
 */
export async function runExplicitSeed({ database = db, targetVersion = SCHEMA_VERSION } = {}) {
  const migrationRef = database.collection('meta').doc('schema');
  const migrationSnap = await migrationRef.get();
  const existingVersion = migrationSnap.exists ? migrationSnap.data()?.version : null;

  const batch = database.batch();
  let seededDocs = 0;

  // Insert-only for catalog documents (skip if already present)
  for (const p of PROJECTS_SEED) {
    const ref = database.collection('projects').doc(p.slug);
    const snap = await ref.get();
    if (!snap.exists) {
      batch.set(ref, p);
      seededDocs++;
    }
  }
  for (const u of UNITS_SEED) {
    const ref = database.collection('units').doc(u.code);
    const snap = await ref.get();
    if (!snap.exists) {
      batch.set(ref, u);
      seededDocs++;
    }
  }
  for (const a of AMENITIES_SEED) {
    const ref = database.collection('amenities').doc(a.slug);
    const snap = await ref.get();
    if (!snap.exists) {
      batch.set(ref, a);
      seededDocs++;
    }
  }
  for (const m of MATERIALS_SEED) {
    const ref = database.collection('materials').doc(m.slug);
    const snap = await ref.get();
    if (!snap.exists) {
      batch.set(ref, m);
      seededDocs++;
    }
  }
  const now = new Date().toISOString();
  for (const c of SITE_CONTENT_SEED) {
    const ref = database.collection('site_content').doc(c.key);
    const snap = await ref.get();
    if (!snap.exists) {
      batch.set(ref, { ...c, updated_at: now });
      seededDocs++;
    }
  }

  // Never reset existing inquiries/tours counters!
  const countersRef = database.collection('meta').doc('counters');
  const countersSnap = await countersRef.get();
  if (!countersSnap.exists) {
    batch.set(countersRef, {
      units: UNITS_SEED.length,
      inquiries: 0,
      tours: 0,
    });
  } else {
    const c = countersSnap.data() || {};
    batch.set(
      countersRef,
      {
        units: Math.max(Number(c.units || 0), UNITS_SEED.length),
        inquiries: Number(c.inquiries || 0),
        tours: Number(c.tours || 0),
      },
      { merge: true }
    );
  }

  batch.set(
    migrationRef,
    {
      version: targetVersion,
      previousVersion: existingVersion,
      updatedAt: now,
    },
    { merge: true }
  );

  await batch.commit();
  return { ok: true, version: targetVersion, seededDocs };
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
