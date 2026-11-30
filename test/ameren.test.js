import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  addDays,
  centralTime,
  fetchDayPrices,
  fetchSnapshot,
  parseHourlyPrices,
} from '../src/ameren.js';
import { flat, mockAmeren } from './helpers.js';

test('centralTime reads the Central time zone, DST included', () => {
  assert.deepEqual(centralTime(new Date('2026-01-15T06:30:00Z')), { date: '2026-01-15', hour: 0 });
  assert.deepEqual(centralTime(new Date('2026-07-15T04:59:00Z')), { date: '2026-07-14', hour: 23 });
});

test('addDays crosses month boundaries', () => {
  assert.equal(addDays('2026-11-30', 1), '2026-12-01');
});

test('parseHourlyPrices maps hour ending 01..24 to indexes 0..23 and drops zeros', () => {
  const prices = parseHourlyPrices([
    { hour: '01', price: 0.02 },
    { hour: '24', price: 0.09 },
    { hour: '05', price: 0 },
    { hour: '99', price: 1 },
  ]);
  assert.equal(prices.length, 24);
  assert.equal(prices[0], 0.02);
  assert.equal(prices[23], 0.09);
  assert.equal(prices[4], null);
  assert.deepEqual(parseHourlyPrices(null), flat(null));
});

test('fetchDayPrices posts the date as MM/DD/YYYY', async (t) => {
  mockAmeren(t, () => flat(0.03));
  assert.deepEqual(await fetchDayPrices('2026-11-30'), flat(0.03));
  assert.equal(globalThis.fetch.mock.calls[0].arguments[1].body, '{"selectedDate":"11/30/2026"}');
});

test('fetchDayPrices throws on an HTTP error', async (t) => {
  t.mock.method(globalThis, 'fetch', async () => ({ ok: false, status: 503 }));
  await assert.rejects(fetchDayPrices('2026-11-30'), /HTTP 503/);
});

test('fetchSnapshot computes current, next, average and max', async (t) => {
  const prices = flat(0.05);
  prices[10] = 0.02;
  prices[11] = 0.1;
  mockAmeren(t, () => prices);
  // 11:xx in Central time (UTC-6 in winter).
  const snapshot = await fetchSnapshot(new Date('2026-01-15T17:10:00Z'));
  assert.equal(snapshot.hour, 11);
  assert.equal(snapshot.current, 0.1);
  assert.equal(snapshot.next, 0.05);
  assert.equal(snapshot.max, 0.1);
  assert.ok(Math.abs(snapshot.average - (0.05 * 22 + 0.02 + 0.1) / 24) < 1e-9);
});

test('at 23:00 the next hour comes from tomorrow, and a failure is not fatal', async (t) => {
  const calls = mockAmeren(t, (date) => (date === '2026-01-16' ? flat(0.07) : flat(0.05)));
  const snapshot = await fetchSnapshot(new Date('2026-01-16T05:10:00Z')); // 23:10 on the 15th
  assert.equal(snapshot.next, 0.07);
  assert.deepEqual(calls, ['2026-01-15', '2026-01-16']);

  let n = 0;
  t.mock.method(globalThis, 'fetch', async () => {
    n += 1;
    if (n === 2) throw new Error('boom');
    return { ok: true, json: async () => ({ hourlyPriceDetails: [{ hour: '24', price: 0.05 }] }) };
  });
  const degraded = await fetchSnapshot(new Date('2026-01-16T05:10:00Z'));
  assert.equal(degraded.next, null);
  assert.equal(degraded.current, 0.05);
});
