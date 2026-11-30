// -----------------------------------------------------------------------------
// Dashboard widget (manifest `widgets`): a declarative content the core
// renders. `price_status` shows the live price tiles (bound to the published
// features), the price level and the day's figures, and a refresh button.
// -----------------------------------------------------------------------------

import { createLogger, WIDGET_COLORS } from '@gladysassistant/integration-sdk';
import { FEATURE, getLastSnapshot, pricing, refreshPrices } from './devices/pricing.js';
import { PRICE_LEVELS, priceLevel } from './config.js';

const logger = createLogger({ name: 'widgets' });

export const PRICE_STATUS_WIDGET = 'price_status';
const ACTIONS = { REFRESH: 'refresh' };

const LEVEL_STATUS = {
  [PRICE_LEVELS.LOW]: {
    value: { en: 'Low', fr: 'Bas', de: 'Niedrig', es: 'Bajo' },
    color: WIDGET_COLORS.SUCCESS,
  },
  [PRICE_LEVELS.NORMAL]: {
    value: { en: 'Normal', fr: 'Normal', de: 'Normal', es: 'Normal' },
    color: WIDGET_COLORS.INFO,
  },
  [PRICE_LEVELS.HIGH]: {
    value: { en: 'High', fr: 'Élevé', de: 'Hoch', es: 'Alto' },
    color: WIDGET_COLORS.DANGER,
  },
};
const LEVEL_UNKNOWN = {
  value: { en: 'Unknown', fr: 'Inconnu', de: 'Unbekannt', es: 'Desconocido' },
  color: WIDGET_COLORS.NEUTRAL,
};

const formatPrice = (price) => (price === null || price === undefined ? '–' : price.toFixed(4));

export const WIDGETS = {
  [PRICE_STATUS_WIDGET]: {
    async get(gladys, { config }) {
      logger.debug(`onWidgetGet <- ${PRICE_STATUS_WIDGET}`);
      const device = pricing.buildDevice(gladys, config);
      const featureId = (key) =>
        device.features.find((f) => f.external_id.endsWith(key)).external_id;
      const snapshot = getLastSnapshot();
      const level = snapshot ? priceLevel(snapshot.current, config) : null;
      const { value, color } = LEVEL_STATUS[level] ?? LEVEL_UNKNOWN;
      return {
        // The level and day figures are computed: short TTL, plus the nudge
        // after every poll and every action (see refreshWidgets).
        ttl_seconds: 300,
        components: [
          // Live tiles: they follow the published states, no TTL involved.
          {
            type: 'value',
            label: {
              en: 'Current price',
              fr: 'Prix actuel',
              de: 'Aktueller Preis',
              es: 'Precio actual',
            },
            icon: 'zap',
            device_feature: featureId(FEATURE.CURRENT),
          },
          {
            type: 'value',
            label: {
              en: 'Next hour',
              fr: 'Heure suivante',
              de: 'Nächste Stunde',
              es: 'Próxima hora',
            },
            icon: 'clock',
            device_feature: featureId(FEATURE.NEXT),
          },
          {
            type: 'status',
            items: [
              {
                label: {
                  en: 'Price level',
                  fr: 'Niveau de prix',
                  de: 'Preisniveau',
                  es: 'Nivel de precio',
                },
                icon: 'trending-up',
                value,
                color,
              },
              {
                label: {
                  en: 'Average today',
                  fr: 'Moyenne du jour',
                  de: 'Tagesdurchschnitt',
                  es: 'Promedio de hoy',
                },
                icon: 'bar-chart',
                value: `${formatPrice(snapshot?.average)} $/kWh`,
                color: WIDGET_COLORS.NEUTRAL,
              },
              {
                label: {
                  en: 'Maximum today',
                  fr: 'Maximum du jour',
                  de: 'Tagesmaximum',
                  es: 'Máximo de hoy',
                },
                icon: 'arrow-up',
                value: `${formatPrice(snapshot?.max)} $/kWh`,
                color: WIDGET_COLORS.NEUTRAL,
              },
            ],
          },
          {
            type: 'button',
            label: {
              en: 'Refresh prices',
              fr: 'Actualiser les prix',
              de: 'Preise aktualisieren',
              es: 'Actualizar precios',
            },
            icon: 'refresh-cw',
            style: 'secondary',
            action: { key: ACTIONS.REFRESH },
          },
        ],
      };
    },

    async action(gladys, { actionKey, config }) {
      logger.info(`onWidgetAction <- ${PRICE_STATUS_WIDGET}.${actionKey}`);
      if (actionKey === ACTIONS.REFRESH) {
        await refreshPrices(gladys, config);
        return {
          en: 'Prices refreshed.',
          fr: 'Prix actualisés.',
          de: 'Preise aktualisiert.',
          es: 'Precios actualizados.',
        };
      }
      throw new Error(`Unknown widget action: ${actionKey}`);
    },
  },
};

/**
 * Ask the core to re-pull every widget NOW instead of waiting for the TTL
 * (fire-and-forget, rate-limited core-side, dropped while disconnected).
 */
export function refreshWidgets(gladys) {
  for (const key of Object.keys(WIDGETS)) {
    gladys.requestWidgetRefresh(key);
  }
}
