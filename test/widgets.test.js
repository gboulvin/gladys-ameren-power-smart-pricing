import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { validateWidgetContent } from '@gladysassistant/integration-sdk';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import { buildDiscoveredDevices } from '../src/devices/index.js';
import { pricing, resetState } from '../src/devices/pricing.js';
import { PRICE_STATUS_WIDGET, WIDGETS, refreshWidgets } from '../src/widgets.js';
import { normalizeConfig } from '../src/config.js';
import { dayWithCurrent, mockAmeren } from './helpers.js';

const gladys = createFakeGladys();
const config = normalizeConfig();
const widget = WIDGETS[PRICE_STATUS_WIDGET];
const getContent = () =>
  widget.get(gladys, { settings: {}, language: 'en', units: 'metric', config });
beforeEach(() => resetState());

test('the content is valid before any read, and after one', async (t) => {
  assert.deepEqual(validateWidgetContent(await getContent()), []);
  mockAmeren(t, () => dayWithCurrent(0.2));
  await pricing.onPoll(createFakeGladys(), config);
  const content = await getContent();
  assert.deepEqual(validateWidgetContent(content), []);
  const status = content.components.find((c) => c.type === 'status');
  assert.equal(status.items[0].color, 'danger', 'a 0.20 price is high');
});

test('the live tiles reference features the integration publishes', async () => {
  const featureIds = new Set(
    buildDiscoveredDevices(gladys, config).flatMap((d) => d.features.map((f) => f.external_id)),
  );
  const tiles = (await getContent()).components.filter((c) => c.device_feature);
  assert.ok(tiles.length >= 2);
  for (const tile of tiles) assert.ok(featureIds.has(tile.device_feature));
});

test('the refresh button reads the prices and answers a short toast', async (t) => {
  mockAmeren(t, () => dayWithCurrent(0.03));
  const fresh = createFakeGladys();
  const button = (await getContent()).components.find((c) => c.type === 'button');
  const message = await widget.action(fresh, {
    actionKey: button.action.key,
    params: {},
    settings: {},
    config,
  });
  assert.ok(message.en && message.en.length <= 200);
  assert.equal(fresh.fake.states.length, 4);
});

test('an unknown widget action fails, so the user sees the error', async () => {
  await assert.rejects(
    widget.action(gladys, { actionKey: 'unknown', params: {}, settings: {}, config }),
    /Unknown widget action/,
  );
});

test('refreshWidgets nudges every widget', () => {
  const fresh = createFakeGladys();
  refreshWidgets(fresh);
  assert.deepEqual(fresh.fake.widgetRefreshes, Object.keys(WIDGETS));
});
