// -----------------------------------------------------------------------------
// Device registry: the installations of the DualSun account, fetched from the
// cloud (see ../sync.js), and the poll dispatcher.
// -----------------------------------------------------------------------------

import { DEVICE_POLL_FREQUENCIES } from '@gladysassistant/integration-sdk';
import { buildDevice, siteIds } from './site.js';

export { buildDevice, siteIds };

export function buildDiscoveredDevices(gladys, sites) {
  return sites.map((site) => buildDevice(gladys, site));
}

// Gladys' poll ticks drift by a few milliseconds: a read due within the next
// half-minute runs now, so a 300 s interval does not slip to 360 s.
const POLL_TOLERANCE_MS = DEVICE_POLL_FREQUENCIES.EVERY_MINUTES / 2;

/**
 * Create the `onPoll` dispatcher: refresh the cloud data at the interval the
 * user chose (`poll_frequency`, seconds). One cloud read serves every device,
 * so a single clock is enough. Resolves `true` when a read ran, `false` when
 * the poll was skipped. A read that throws is retried at the next poll.
 */
export function createPoller(refresh) {
  let lastRead;
  return async function pollDevice(gladys, config) {
    const now = Date.now();
    if (
      lastRead !== undefined &&
      now - lastRead < config.poll_frequency * 1000 - POLL_TOLERANCE_MS
    ) {
      return false;
    }
    await refresh(gladys, config, { force: true });
    lastRead = now;
    return true;
  };
}
