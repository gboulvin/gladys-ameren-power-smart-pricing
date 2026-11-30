// -----------------------------------------------------------------------------
// Scene actions (manifest `scene_actions`), keyed by the manifest `key`.
// index.js registers each with `gladys.onSceneAction`. Fields arrive resolved;
// resolve the declared scalar `outputs`; throwing fails this action only.
// Never fire a scene event as a consequence of an action: that would loop.
// -----------------------------------------------------------------------------

import { createLogger } from '@gladysassistant/integration-sdk';
import { refreshPrices } from './devices/pricing.js';
import { priceLevel } from './config.js';

const logger = createLogger({ name: 'scenes' });

export const SCENE_ACTIONS = {
  // Read the prices now, without waiting for the next poll, and hand them to
  // the following actions of the scene.
  async refresh_prices(gladys, { config }) {
    logger.info('Scene action refresh_prices');
    const snapshot = await refreshPrices(gladys, config);
    return {
      current_price: snapshot.current ?? 0,
      next_price: snapshot.next ?? 0,
      level: priceLevel(snapshot.current, config) ?? 'unknown',
    };
  },
};
