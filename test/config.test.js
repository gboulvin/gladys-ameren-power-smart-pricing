import { test } from 'node:test';
import assert from 'node:assert/strict';
import { normalizeConfig, priceLevel, DEFAULT_CONFIG } from '../src/config.js';

test('normalizeConfig returns the defaults when called with no argument', () => {
  assert.deepEqual(normalizeConfig(), DEFAULT_CONFIG);
});

test('normalizeConfig coerces numeric strings and ignores garbage', () => {
  const config = normalizeConfig({
    low_threshold: '0.05',
    high_threshold: 'abc',
    poll_frequency: '600',
  });
  assert.equal(config.low_threshold, 0.05);
  assert.equal(config.high_threshold, DEFAULT_CONFIG.high_threshold);
  assert.equal(config.poll_frequency, 600);
});

test('priceLevel is low under the low threshold and high from the high one', () => {
  const config = normalizeConfig();
  assert.equal(priceLevel(0.03, config), 'low');
  assert.equal(priceLevel(0.04, config), 'normal');
  assert.equal(priceLevel(0.12, config), 'high');
  assert.equal(priceLevel(null, config), null);
});
