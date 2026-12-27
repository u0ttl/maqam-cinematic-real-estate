#!/usr/bin/env node
/**
 * Explicit, idempotent, versioned Firestore catalog seed CLI.
 * Safe to re-run: never overwrites existing documents or resets inquiry/tour counters.
 * Usage: node scripts/seed_firestore.mjs
 */
import { DATABASE_ID, PROJECT_ID, SCHEMA_VERSION, runExplicitSeed } from '../server/firestore.mjs';

const result = await runExplicitSeed({ targetVersion: SCHEMA_VERSION });
console.log(JSON.stringify({ projectId: PROJECT_ID, databaseId: DATABASE_ID, ...result }));
