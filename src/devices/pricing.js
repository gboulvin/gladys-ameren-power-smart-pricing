// -----------------------------------------------------------------------------
// Device: the Ameren Illinois hourly price meter. One device, four read-only
// sensors in $/kWh, refreshed by polling (the cloud has no push).
// -----------------------------------------------------------------------------

import {
  createLogger,
  DEVICE_FEATURE_CATEGORIES,
  DEVICE_FEATURE_TYPES,
  DEVICE_FEATURE_UNITS,
  DEVICE_POLL_FREQUENCIES,
} from '@gladysassistant/integration-sdk';
import { fetchSnapshot } from '../ameren.js';
import { priceLevel } from '../config.js';

const DEVICE_TYPE = 'pricing';
const logger = createLogger({ name: DEVICE_TYPE });

// Stable platform id: Ameren Illinois has one price curve, no per-meter id.
const PLATFORM_DEVICE_ID = 'illinois-rtp';

export const PRICE_LEVEL_CHANGED_TRIGGER = 'price_level_changed';

export const FEATURE = {
  CURRENT: 'current-price',
  NEXT: 'next-hour-price',
  AVERAGE: 'day-average-price',
  MAX: 'day-max-price',
};

const FEATURE_NAMES = {
  [FEATURE.CURRENT]: 'Current price',
  [FEATURE.NEXT]: 'Next hour price',
  [FEATURE.AVERAGE]: 'Average price today',
  [FEATURE.MAX]: 'Maximum price today',
};

// Last snapshot and level: shared by the poll, the scene action and the widget.
let lastSnapshot = null;
let lastLevel = null;

export const getLastSnapshot = () => lastSnapshot;

/** Forget the cached state (tests). */
export function resetState() {
  lastSnapshot = null;
  lastLevel = null;
}

/**
 * Read the prices, publish the sensors and fire the level trigger on a CHANGE
 * (never on the first read: there is nothing to compare with).
 */
export async function refreshPrices(gladys, config) {
  const snapshot = await fetchSnapshot();
  const ids = gladys.externalIds(DEVICE_TYPE, PLATFORM_DEVICE_ID);
  const values = {
    [FEATURE.CURRENT]: snapshot.current,
    [FEATURE.NEXT]: snapshot.next,
    [FEATURE.AVERAGE]: snapshot.average,
    [FEATURE.MAX]: snapshot.max,
  };
  // A missing price is skipped, never published as 0.
  const states = Object.entries(values)
    .filter(([, state]) => state !== null)
    .map(([key, state]) => ({ device_feature_external_id: ids.feature(key), state }));
  if (states.length > 0) {
    await gladys.publishStates(states);
  }
  lastSnapshot = snapshot;
  // The widget's computed rows (level, day figures) just changed.
  gladys.requestWidgetRefresh('price_status');

  const level = priceLevel(snapshot.current, config);
  if (level !== null) {
    const changed = lastLevel !== null && lastLevel !== level;
    lastLevel = level;
    if (changed) {
      logger.info(`Price level -> ${level}`);
      // One event per transition. `data` is flat; only the declared `fields`
      // and `variables` keys are kept by the core.
      await gladys.publishSceneEvent(PRICE_LEVEL_CHANGED_TRIGGER, {
        device: ids.device,
        level,
        price: snapshot.current,
        next_price: snapshot.next ?? null,
      });
    }
  }
  return snapshot;
}

export const pricing = {
  key: DEVICE_TYPE,
  sceneTriggers: [PRICE_LEVEL_CHANGED_TRIGGER],

  deviceExternalId(gladys) {
    return gladys.externalIds(DEVICE_TYPE, PLATFORM_DEVICE_ID).device;
  },

  buildDevice(gladys) {
    const ids = gladys.externalIds(DEVICE_TYPE, PLATFORM_DEVICE_ID);
    return {
      name: 'Ameren Power Smart Pricing',
      external_id: ids.device,
      should_poll: true,
      poll_frequency: DEVICE_POLL_FREQUENCIES.EVERY_MINUTES,
      features: Object.values(FEATURE).map((key) => ({
        name: FEATURE_NAMES[key],
        external_id: ids.feature(key),
        category: DEVICE_FEATURE_CATEGORIES.CURRENCY,
        type: DEVICE_FEATURE_TYPES.CURRENCY.DECIMAL,
        unit: DEVICE_FEATURE_UNITS.DOLLAR,
        min: 0,
        max: 10,
        read_only: true,
        has_feedback: false,
        keep_history: true,
      })),
    };
  },

  // Manifest actions (Configuration screen buttons).
  actions: {
    async test_connection(gladys, { config }) {
      logger.info('Action test_connection -> live request to Ameren');
      const { current, hour } = await refreshPrices(gladys, config);
      if (current === null) {
        return {
          en: 'Ameren answered, but the current hour has no price yet.',
          fr: "Ameren a répondu, mais l'heure en cours n'a pas encore de prix.",
          de: 'Ameren hat geantwortet, aber die aktuelle Stunde hat noch keinen Preis.',
          es: 'Ameren respondió, pero la hora actual aún no tiene precio.',
        };
      }
      const price = current.toFixed(4);
      return {
        en: `Ameren OK: $${price}/kWh for hour ${hour}:00 (Central time).`,
        fr: `Ameren OK : ${price} $/kWh pour l'heure ${hour}:00 (heure du Centre).`,
        de: `Ameren OK: ${price} $/kWh für Stunde ${hour}:00 (Central Time).`,
        es: `Ameren OK: ${price} $/kWh para la hora ${hour}:00 (hora central).`,
      };
    },
  },

  async onPoll(gladys, config) {
    await refreshPrices(gladys, config);
  },
};
