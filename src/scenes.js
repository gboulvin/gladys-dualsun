// Scene actions, keyed like the manifest `scene_actions`. The `site_status_changed`
// TRIGGER is fired by src/sync.js. Never fire a trigger as a consequence of an
// action received here: a scene bound to it would loop.

import { createLogger } from '@gladysassistant/integration-sdk';
import { refresh } from './sync.js';

const logger = createLogger({ name: 'scenes' });

export const SCENE_ACTIONS = {
  // Read the cloud now; the outputs feed the following actions of the scene.
  async refresh_data(gladys, { config }) {
    logger.info('Scene action refresh_data');
    const sites = await refresh(gladys, config, { force: true });
    const power = sites.reduce((sum, site) => sum + (site.pvPowerW ?? 0), 0);
    return { sites: sites.length, power_w: power };
  },
};
