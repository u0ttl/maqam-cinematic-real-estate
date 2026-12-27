import crypto from 'node:crypto';

export const TOUR_TIMEZONE = 'Asia/Riyadh';
export const TOUR_TIMEZONE_OFFSET_MINUTES = 180; // UTC+3 (no DST)
export const IDEMPOTENCY_KEY_RE = /^[A-Za-z0-9._:-]{8,128}$/;

export function sha256Hex(input) {
  return crypto.createHash('sha256').update(String(input)).digest('hex');
}

/**
 * Deterministic JSON serialization (sorted object keys) so identical logical payloads
 * always yield the same SHA-256 hash regardless of client key ordering.
 */
export function canonicalizeValue(value) {
  if (Array.isArray(value)) {
    return `[${value.map((v) => canonicalizeValue(v)).join(',')}]`;
  }
  if (value && typeof value === 'object') {
    const keys = Object.keys(value).sort();
    return `{${keys
      .map((k) => `${JSON.stringify(k)}:${canonicalizeValue(value[k])}`)
      .join(',')}}`;
  }
  return JSON.stringify(value);
}

export function buildIdempotencyDocId(scope, key) {
  return sha256Hex(`${scope}|${key}`);
}

export function computePayloadHash(scope, payload) {
  return sha256Hex(`${scope}|${canonicalizeValue(payload)}`);
}

export function parseIdempotencyKey(headerValue) {
  if (headerValue === undefined || headerValue === null || headerValue === '') {
    return { present: false, valid: true, key: null };
  }
  if (typeof headerValue !== 'string') {
    return { present: true, valid: false, key: null };
  }
  const trimmed = headerValue.trim();
  if (!IDEMPOTENCY_KEY_RE.test(trimmed)) {
    return { present: true, valid: false, key: null };
  }
  return { present: true, valid: true, key: trimmed };
}

/**
 * Returns YYYY-MM-DD in Asia/Riyadh (UTC+3) for the given Date.
 */
export function formatDateInTourTimezone(date = new Date()) {
  const shifted = new Date(date.getTime() + TOUR_TIMEZONE_OFFSET_MINUTES * 60_000);
  const y = shifted.getUTCFullYear();
  const m = String(shifted.getUTCMonth() + 1).padStart(2, '0');
  const d = String(shifted.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/**
 * Validates that dateStr is a real Gregorian calendar date (e.g. rejects 2027-02-30)
 * and is today or in the future under Asia/Riyadh (UTC+3).
 */
export function validatePreferredDate(dateStr, now = new Date()) {
  if (typeof dateStr !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
    return { ok: false, reason: 'Expected YYYY-MM-DD format' };
  }
  const [y, m, d] = dateStr.split('-').map(Number);
  const check = new Date(Date.UTC(y, m - 1, d));
  if (
    check.getUTCFullYear() !== y ||
    check.getUTCMonth() !== m - 1 ||
    check.getUTCDate() !== d
  ) {
    return { ok: false, reason: 'Invalid calendar date' };
  }
  const todayStr = formatDateInTourTimezone(now);
  if (dateStr < todayStr) {
    return { ok: false, reason: `Date must be on or after ${todayStr} (${TOUR_TIMEZONE})` };
  }
  const maxYear = now.getUTCFullYear() + 2;
  if (y > maxYear) {
    return { ok: false, reason: `Date must be within ${maxYear}` };
  }
  return { ok: true, timezone: TOUR_TIMEZONE };
}

/**
 * Validates preferred tour time slot (24h HH:MM between 09:00 and 20:00, or standard AM/PM labels mapped cleanly).
 */
export function validatePreferredTime(timeStr) {
  if (typeof timeStr !== 'string') return { ok: false, reason: 'Invalid time string' };
  const t = timeStr.trim();
  const m24 = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(t);
  if (m24) {
    const hour = Number(m24[1]);
    if (hour < 8 || hour > 21) {
      return { ok: false, reason: 'Viewing hours are 08:00–21:00 (Asia/Riyadh)' };
    }
    return { ok: true, normalized: `${m24[1]}:${m24[2]}` };
  }
  // Allow existing friendly preset values used in UI while keeping bounded length
  const legacyAllowed = new Set(['morning', 'afternoon', 'sunset', '10:00 AM', '02:00 PM', '05:00 PM', 'صباحاً', 'ظهراً', 'عند الغروب']);
  if (legacyAllowed.has(t)) {
    return { ok: true, normalized: t };
  }
  return { ok: false, reason: 'Use HH:MM (08:00–21:00) or a valid viewing slot' };
}

/**
 * Structured logger helper that strips PII/secrets (email, phone, message, notes, token, authorization).
 */
export function redactForLog(record) {
  const REDACTED_KEYS = new Set([
    'email', 'phone', 'full_name', 'message', 'notes', 'authorization',
    'password', 'token', 'idtoken', 'cookie', 'secret',
  ]);
  const out = {};
  for (const [k, v] of Object.entries(record || {})) {
    if (REDACTED_KEYS.has(k.toLowerCase())) {
      out[k] = '[REDACTED]';
    } else {
      out[k] = v;
    }
  }
  return out;
}

/**
 * Atomic transactional creator with Idempotency-Key support.
 * - Same key + same payloadHash => returns stored result with deduplicated: true (HTTP 200)
 * - Same key + different payloadHash => HTTP 409 Conflict (IDEMPOTENCY_CONFLICT)
 * - Never resets counters when other collections are empty.
 * - Pure DB operations only inside transaction callback (no external side effects).
 */
export async function createWithIdempotency({
  db,
  collectionName,
  counterKey,
  scope,
  idempotencyKey,
  payload,
  buildDocument,
  buildResponse,
}) {
  const payloadHash = computePayloadHash(scope, payload);
  const idemRef = idempotencyKey
    ? db.collection('idempotency_keys').doc(buildIdempotencyDocId(scope, idempotencyKey))
    : null;
  const counterRef = db.collection('meta').doc('counters');
  const nowIso = new Date().toISOString();

  return db.runTransaction(async (tx) => {
    if (idemRef) {
      const existingIdem = await tx.get(idemRef);
      if (existingIdem.exists) {
        const stored = existingIdem.data() || {};
        if (stored.payload_hash !== payloadHash) {
          return {
            httpStatus: 409,
            conflict: true,
            body: {
              error: 'Idempotency-Key was already used with a different request payload',
              code: 'IDEMPOTENCY_CONFLICT',
            },
          };
        }
        return {
          httpStatus: 200,
          deduplicated: true,
          body: {
            ...(stored.response || {}),
            deduplicated: true,
          },
        };
      }
    }

    const counterSnap = await tx.get(counterRef);
    const counters = counterSnap.exists ? counterSnap.data() || {} : {};
    const nextId = Number(counters[counterKey] || 0) + 1;

    const docData = buildDocument(nextId, nowIso);
    const responseBody = buildResponse(nextId, docData, nowIso);

    tx.set(counterRef, { ...counters, [counterKey]: nextId }, { merge: true });
    tx.set(db.collection(collectionName).doc(String(nextId)), docData);

    if (idemRef) {
      tx.set(idemRef, {
        scope,
        key_hash: sha256Hex(idempotencyKey),
        payload_hash: payloadHash,
        entity_id: nextId,
        response: responseBody,
        created_at: nowIso,
      });
    }

    return {
      httpStatus: 201,
      deduplicated: false,
      body: {
        ...responseBody,
        deduplicated: false,
      },
    };
  });
}

export function encodeCursor(id) {
  return Buffer.from(JSON.stringify({ id: Number(id) }), 'utf8').toString('base64url');
}

export function decodeCursor(raw) {
  if (!raw || typeof raw !== 'string') return null;
  try {
    const parsed = JSON.parse(Buffer.from(raw, 'base64url').toString('utf8'));
    if (parsed && Number.isInteger(parsed.id) && parsed.id >= 0) return parsed.id;
    return null;
  } catch {
    return null;
  }
}

export function paginateDescById(rows, { limit = 50, cursor = null } = {}) {
  const safeLimit = Math.max(1, Math.min(100, Number(limit) || 50));
  const sorted = [...rows].sort((a, b) => Number(b.id || 0) - Number(a.id || 0));
  const afterId = decodeCursor(cursor);
  const filtered = afterId !== null ? sorted.filter((r) => Number(r.id || 0) < afterId) : sorted;
  const items = filtered.slice(0, safeLimit);
  const hasMore = filtered.length > safeLimit;
  const nextCursor = hasMore && items.length > 0 ? encodeCursor(items[items.length - 1].id) : null;
  return { items, nextCursor, hasMore, limit: safeLimit };
}
