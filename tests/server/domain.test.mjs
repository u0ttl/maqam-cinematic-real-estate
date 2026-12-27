import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createWithIdempotency,
  paginateDescById,
  parseIdempotencyKey,
  redactForLog,
  validatePreferredDate,
  validatePreferredTime,
} from '../../server/lib/domain.mjs';

/**
 * Isolated serialized in-memory Firestore transactional fake for verifying
 * atomic concurrency, idempotency, conflict detection, and counter preservation
 * without touching production Firestore.
 */
function createInMemoryFirestore(initial = {}) {
  const store = new Map();
  for (const [col, docs] of Object.entries(initial)) {
    const colMap = new Map();
    for (const [id, data] of Object.entries(docs)) {
      colMap.set(id, structuredClone(data));
    }
    store.set(col, colMap);
  }
  const getCol = (name) => {
    if (!store.has(name)) store.set(name, new Map());
    return store.get(name);
  };
  let txChain = Promise.resolve();

  return {
    _store: store,
    collection(name) {
      return {
        doc(id) {
          return {
            _col: name,
            _id: String(id),
            async get() {
              const data = getCol(name).get(String(id));
              return { exists: data !== undefined, data: () => (data ? structuredClone(data) : undefined) };
            },
            async set(data, opts = {}) {
              const col = getCol(name);
              const existing = col.get(String(id));
              col.set(String(id), opts.merge && existing ? { ...existing, ...structuredClone(data) } : structuredClone(data));
            },
          };
        },
      };
    },
    async runTransaction(fn) {
      // Serialize transactions like optimistic locking retry semantics in Firestore
      const run = txChain.then(async () => {
        const pendingWrites = [];
        const tx = {
          async get(ref) {
            return ref.get();
          },
          set(ref, data, opts = {}) {
            pendingWrites.push({ ref, data: structuredClone(data), opts });
          },
        };
        const out = await fn(tx);
        for (const w of pendingWrites) {
          const col = getCol(w.ref._col);
          const existing = col.get(w.ref._id);
          col.set(w.ref._id, w.opts.merge && existing ? { ...existing, ...w.data } : w.data);
        }
        return out;
      });
      txChain = run.catch(() => {});
      return run;
    },
  };
}

test('20 parallel duplicate submissions with same Idempotency-Key create exactly 1 record', async () => {
  const fakeDb = createInMemoryFirestore({ meta: { counters: { inquiries: 5 } } });
  const payload = { full_name: 'Test User', email: 'test@example.com', message: 'Hello architectural team' };
  const calls = Array.from({ length: 20 }, () =>
    createWithIdempotency({
      db: fakeDb,
      collectionName: 'inquiries',
      counterKey: 'inquiries',
      scope: 'inquiry',
      idempotencyKey: 'inq-parallel-test-key-001',
      payload,
      buildDocument: (id, created_at) => ({ id, ...payload, created_at }),
      buildResponse: (id) => ({ id, status: 'new', receipt_status: 'received' }),
    })
  );
  const results = await Promise.all(calls);
  const created = results.filter((r) => r.httpStatus === 201);
  const deduped = results.filter((r) => r.httpStatus === 200 && r.deduplicated);

  assert.equal(created.length, 1);
  assert.equal(deduped.length, 19);
  assert.equal(new Set(results.map((r) => r.body.id)).size, 1);
  assert.equal(results[0].body.id, 6);
  assert.equal(fakeDb._store.get('inquiries').size, 1);
  assert.equal(fakeDb._store.get('meta').get('counters').inquiries, 6);
});

test('reusing same Idempotency-Key with a DIFFERENT payload returns 409 conflict', async () => {
  const fakeDb = createInMemoryFirestore();
  const first = await createWithIdempotency({
    db: fakeDb,
    collectionName: 'tours',
    counterKey: 'tours',
    scope: 'tour',
    idempotencyKey: 'tour-conflict-key-001',
    payload: { unit_code: 'CP-01', preferred_date: '2027-03-10' },
    buildDocument: (id) => ({ id, unit_code: 'CP-01' }),
    buildResponse: (id) => ({ id, status: 'pending' }),
  });
  assert.equal(first.httpStatus, 201);

  const conflict = await createWithIdempotency({
    db: fakeDb,
    collectionName: 'tours',
    counterKey: 'tours',
    scope: 'tour',
    idempotencyKey: 'tour-conflict-key-001',
    payload: { unit_code: 'CP-02', preferred_date: '2027-03-10' },
    buildDocument: (id) => ({ id, unit_code: 'CP-02' }),
    buildResponse: (id) => ({ id, status: 'pending' }),
  });
  assert.equal(conflict.httpStatus, 409);
  assert.equal(conflict.body.code, 'IDEMPOTENCY_CONFLICT');
  assert.equal(fakeDb._store.get('tours').size, 1);
});

test('identical content with a NEW Idempotency-Key intentionally creates a second record', async () => {
  const fakeDb = createInMemoryFirestore();
  const payload = { unit_code: 'LT-101', message: 'Same intentional inquiry' };
  const r1 = await createWithIdempotency({
    db: fakeDb,
    collectionName: 'inquiries',
    counterKey: 'inquiries',
    scope: 'inquiry',
    idempotencyKey: 'inq-intent-001',
    payload,
    buildDocument: (id) => ({ id, ...payload }),
    buildResponse: (id) => ({ id, status: 'new' }),
  });
  const r2 = await createWithIdempotency({
    db: fakeDb,
    collectionName: 'inquiries',
    counterKey: 'inquiries',
    scope: 'inquiry',
    idempotencyKey: 'inq-intent-002',
    payload,
    buildDocument: (id) => ({ id, ...payload }),
    buildResponse: (id) => ({ id, status: 'new' }),
  });
  assert.equal(r1.body.id, 1);
  assert.equal(r2.body.id, 2);
  assert.equal(fakeDb._store.get('inquiries').size, 2);
});

test('lost response retry preserves original id and accepts different key order', async () => {
  const fakeDb = createInMemoryFirestore();
  const r1 = await createWithIdempotency({
    db: fakeDb,
    collectionName: 'inquiries',
    counterKey: 'inquiries',
    scope: 'inquiry',
    idempotencyKey: 'inq-retry-key-009',
    payload: { a: 1, b: 2 },
    buildDocument: (id) => ({ id }),
    buildResponse: (id) => ({ id, status: 'new' }),
  });
  const r2 = await createWithIdempotency({
    db: fakeDb,
    collectionName: 'inquiries',
    counterKey: 'inquiries',
    scope: 'inquiry',
    idempotencyKey: 'inq-retry-key-009',
    payload: { b: 2, a: 1 },
    buildDocument: (id) => ({ id }),
    buildResponse: (id) => ({ id, status: 'new' }),
  });
  assert.equal(r1.httpStatus, 201);
  assert.equal(r2.httpStatus, 200);
  assert.equal(r2.body.id, r1.body.id);
  assert.equal(r2.body.deduplicated, true);
});

test('date, time, and idempotency header validators reject invalid inputs', () => {
  const fixedNow = new Date('2026-12-27T10:00:00Z');
  assert.equal(validatePreferredDate('2027-02-30', fixedNow).ok, false);
  assert.equal(validatePreferredDate('2026-12-26', fixedNow).ok, false);
  assert.equal(validatePreferredDate('2027-01-15', fixedNow).ok, true);
  assert.equal(validatePreferredTime('25:99').ok, false);
  assert.equal(validatePreferredTime('03:00').ok, false);
  assert.equal(validatePreferredTime('10:30').ok, true);
  assert.equal(validatePreferredTime('sunset').ok, true);
  assert.equal(parseIdempotencyKey('bad').valid, false);
  assert.equal(parseIdempotencyKey('valid-key-1234').valid, true);
  assert.equal(parseIdempotencyKey(undefined).present, false);
});

test('redactForLog removes PII and tokens', () => {
  const redacted = redactForLog({
    event: 'admin_test',
    email: 'secret@example.com',
    phone: '+967000000',
    message: 'private note',
    token: 'abc',
    requestId: 'req-123',
  });
  assert.equal(redacted.email, '[REDACTED]');
  assert.equal(redacted.phone, '[REDACTED]');
  assert.equal(redacted.message, '[REDACTED]');
  assert.equal(redacted.token, '[REDACTED]');
  assert.equal(redacted.requestId, 'req-123');
});

test('paginateDescById returns deterministic pages and caps limit at 100', () => {
  const rows = Array.from({ length: 120 }, (_, i) => ({ id: i + 1 }));
  const p1 = paginateDescById(rows, { limit: 500 });
  assert.equal(p1.limit, 100);
  assert.equal(p1.items.length, 100);
  assert.equal(p1.items[0].id, 120);
  assert.equal(p1.hasMore, true);
  assert.ok(p1.nextCursor);

  const p2 = paginateDescById(rows, { limit: 50, cursor: p1.nextCursor });
  assert.equal(p2.items.length, 20);
  assert.equal(p2.items[0].id, 20);
  assert.equal(p2.items[19].id, 1);
  assert.equal(p2.hasMore, false);
  assert.equal(p2.nextCursor, null);
});
