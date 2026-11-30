import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import {
  DEVICE_BLUEPRINTS,
  buildDiscoveredDevices,
  createPoller,
  findBlueprintByDevice,
} from '../src/devices/index.js';
import { FEATURE, pricing, resetState } from '../src/devices/pricing.js';
import { normalizeConfig } from '../src/config.js';
import { dayWithCurrent, mockAmeren } from './helpers.js';

const config = normalizeConfig();
beforeEach(() => resetState());

test('Gladys accepts the discovery payload', async () => {
  const gladys = createFakeGladys();
  await gladys.publishDiscoveredDevices(buildDiscoveredDevices(gladys, config));
  assert.equal(gladys.fake.discoveredDevices.length, DEVICE_BLUEPRINTS.length);
});

test('every feature carries the columns Gladys stores NOT NULL', () => {
  const gladys = createFakeGladys();
  for (const device of buildDiscoveredDevices(gladys, config)) {
    assert.equal(device.features.length, Object.keys(FEATURE).length);
    for (const feature of device.features) {
      for (const column of ['name', 'min', 'max', 'read_only', 'has_feedback']) {
        assert.notEqual(feature[column], undefined, `${feature.external_id}: ${column}`);
        assert.notEqual(feature[column], null, `${feature.external_id}: ${column}`);
      }
      assert.ok(feature.min <= feature.max);
      assert.equal(feature.read_only, true);
    }
  }
});

test('findBlueprintByDevice routes an external_id, and ignores unknown ones', () => {
  const gladys = createFakeGladys();
  assert.equal(
    findBlueprintByDevice(gladys, { external_id: pricing.deviceExternalId(gladys) }),
    pricing,
  );
  assert.equal(findBlueprintByDevice(gladys, { external_id: 'nope' }), undefined);
});

test('onPoll publishes the four prices, and no event on the first read', async (t) => {
  mockAmeren(t, () => dayWithCurrent(0.03));
  const gladys = createFakeGladys();
  await pricing.onPoll(gladys, config);
  assert.equal(gladys.fake.states.length, 4);
  assert.equal(gladys.fake.sceneEvents.length, 0);
  assert.ok(gladys.fake.states.every((s) => s.state > 0));
});

test('a missing price is not published as 0', async (t) => {
  mockAmeren(t, () => Array(24).fill(null));
  const gladys = createFakeGladys();
  await pricing.onPoll(gladys, config);
  assert.equal(gladys.fake.states.length, 0);
});

test('a level change fires price_level_changed once, an unchanged level fires nothing', async (t) => {
  let price = 0.03;
  mockAmeren(t, () => dayWithCurrent(price));
  const gladys = createFakeGladys();
  await pricing.onPoll(gladys, config);
  await pricing.onPoll(gladys, config);
  assert.equal(gladys.fake.sceneEvents.length, 0);
  price = 0.2;
  await pricing.onPoll(gladys, config);
  await pricing.onPoll(gladys, config);
  assert.equal(gladys.fake.sceneEvents.length, 1);
  const [event] = gladys.fake.sceneEvents;
  assert.equal(event.key, 'price_level_changed');
  assert.equal(event.data.level, 'high');
  assert.equal(event.data.price, 0.2);
  assert.equal(event.data.device, pricing.deviceExternalId(gladys));
});

test('the poller reads at the refresh interval of the config', async (t) => {
  t.mock.timers.enable({ apis: ['Date'] });
  mockAmeren(t, () => dayWithCurrent(0.03));
  const gladys = createFakeGladys();
  const device = { external_id: pricing.deviceExternalId(gladys) };
  const poll = createPoller();
  assert.equal(await poll(gladys, device, config), true);
  t.mock.timers.tick(60_000);
  assert.equal(await poll(gladys, device, config), false);
  t.mock.timers.tick(250_000);
  assert.equal(await poll(gladys, device, config), true);
});

test('the poller ignores an unknown device', async () => {
  const gladys = createFakeGladys();
  assert.equal(await createPoller()(gladys, { external_id: 'nope' }, config), false);
});

test('test_connection answers in four languages', async (t) => {
  mockAmeren(t, () => dayWithCurrent(0.03));
  const gladys = createFakeGladys();
  const message = await pricing.actions.test_connection(gladys, { config });
  for (const lang of ['en', 'fr', 'de', 'es']) assert.ok(message[lang]);
});
