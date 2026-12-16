// -----------------------------------------------------------------------------
// Cloud synchronisation: one read of the account feeds the states, the scene
// triggers and the widget. The result is cached a few seconds so several
// devices polled together cost a single request.
// -----------------------------------------------------------------------------

import { createLogger } from '@gladysassistant/integration-sdk';
import { createClient } from './dualsun.js';
import { hasCredentials } from './config.js';
import { buildStates, siteIds } from './devices/site.js';

const logger = createLogger({ name: 'sync' });

export const SITE_STATUS_CHANGED_TRIGGER = 'site_status_changed';
const CACHE_MS = 20_000;

let clientFactory = createClient;
let client = null;
let clientKey = '';
let cache = null; // { at, sites }
let inflight = null;
const lastOnline = new Map(); // site id -> boolean

/** Tests only: swap the client factory and forget every cached state. */
export function resetSync(factory = createClient) {
  clientFactory = factory;
  client = null;
  clientKey = '';
  cache = null;
  inflight = null;
  lastOnline.clear();
}

function getClient(config) {
  if (!hasCredentials(config)) {
    throw new Error('DualSun credentials are not configured');
  }
  const key = `${config.email}\n${config.password}`;
  if (!client || key !== clientKey) {
    client = clientFactory({ email: config.email, password: config.password });
    clientKey = key;
    cache = null;
  }
  return client;
}

/** Last known installations (empty before the first successful read). */
export function lastSites() {
  return cache?.sites ?? [];
}

/** List the installations without publishing anything (discovery). */
export async function fetchSites(config) {
  return getClient(config).listSites();
}

/**
 * Read the account, publish the states and fire the scene triggers.
 * Resolves the installations.
 */
export async function refresh(gladys, config, { force = false } = {}) {
  if (!force && cache && Date.now() - cache.at < CACHE_MS) {
    return cache.sites;
  }
  if (inflight) {
    return inflight;
  }
  inflight = (async () => {
    const sites = await getClient(config).listSites();
    cache = { at: Date.now(), sites };
    const states = sites.flatMap((site) => buildStates(gladys, site));
    if (states.length > 0) {
      await gladys.publishStates(states);
    }
    for (const site of sites) {
      const before = lastOnline.get(site.id);
      lastOnline.set(site.id, site.online);
      // The first observation is not a change.
      if (before !== undefined && before !== site.online) {
        await gladys.publishSceneEvent(SITE_STATUS_CHANGED_TRIGGER, {
          device: siteIds(gladys, site.id).device,
          site: site.name,
          status: site.online ? 'online' : 'offline',
        });
      }
    }
    logger.debug(`Refreshed ${sites.length} installation(s)`);
    return sites;
  })();
  try {
    return await inflight;
  } finally {
    inflight = null;
  }
}
