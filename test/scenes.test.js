import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import { SCENE_ACTIONS } from '../src/scenes.js';
import { pricing, resetState } from '../src/devices/pricing.js';
import { normalizeConfig } from '../src/config.js';
import { dayWithCurrent, mockAmeren } from './helpers.js';

const manifest = JSON.parse(
  await readFile(new URL('../gladys-assistant-integration.json', import.meta.url), 'utf8'),
);
const config = normalizeConfig();
const keysOf = (list) => (list ?? []).map((entry) => entry.key);
beforeEach(() => resetState());

test('refresh_prices reads the prices and returns only the declared outputs', async (t) => {
  mockAmeren(t, () => dayWithCurrent(0.03));
  const gladys = createFakeGladys();
  const outputs = await SCENE_ACTIONS.refresh_prices(gladys, { fields: {}, config });
  assert.equal(outputs.current_price, 0.03);
  assert.equal(outputs.level, 'low');
  assert.equal(gladys.fake.states.length, 4, 'the sensors are published too');
  const declared = keysOf(manifest.scene_actions.find((a) => a.key === 'refresh_prices').outputs);
  for (const [key, value] of Object.entries(outputs)) {
    assert.ok(declared.includes(key), `output "${key}" is not declared`);
    assert.notEqual(typeof value, 'object');
  }
});

test('refresh_prices fails the action when Ameren is unreachable', async (t) => {
  t.mock.method(globalThis, 'fetch', async () => ({ ok: false, status: 500 }));
  await assert.rejects(SCENE_ACTIONS.refresh_prices(createFakeGladys(), { fields: {}, config }));
});

test('price_level_changed data only carries declared keys, with valid filter values', async (t) => {
  let price = 0.03;
  mockAmeren(t, () => dayWithCurrent(price));
  const gladys = createFakeGladys();
  await pricing.onPoll(gladys, config);
  price = 0.2;
  await pricing.onPoll(gladys, config);
  const [{ data }] = gladys.fake.sceneEvents;
  const trigger = manifest.scene_triggers.find((tr) => tr.key === 'price_level_changed');
  const declared = [...keysOf(trigger.fields), ...keysOf(trigger.variables)];
  for (const [key, value] of Object.entries(data)) {
    assert.ok(declared.includes(key), `data.${key} is not declared, the core would drop it`);
    assert.ok(value === null || typeof value !== 'object');
  }
  const levels = trigger.fields.find((f) => f.key === 'level').options.map((o) => o.value);
  assert.ok(levels.includes(data.level));
});
