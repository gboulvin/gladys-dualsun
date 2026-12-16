// -----------------------------------------------------------------------------
// Entry point of the DualSun integration: SDK wiring only. Handlers are
// registered BEFORE connect(); the logic lives in src/.
// -----------------------------------------------------------------------------

import { GladysIntegration, logger } from '@gladysassistant/integration-sdk';
import { hasCredentials, normalizeConfig } from './src/config.js';
import { buildDiscoveredDevices, createPoller } from './src/devices/index.js';
import { MESSAGES } from './src/messages.js';
import { SCENE_ACTIONS } from './src/scenes.js';
import { fetchSites, refresh } from './src/sync.js';
import { WIDGETS, refreshWidgets } from './src/widgets.js';

const gladys = new GladysIntegration();

// Current configuration (hot-reloaded via onConfigUpdated).
let config = normalizeConfig();

async function publishDevices() {
  if (!hasCredentials(config)) {
    return;
  }
  await gladys.publishDiscoveredDevices(buildDiscoveredDevices(gladys, await fetchSites(config)));
}

gladys.onScanRequest(async () => {
  logger.info('onScanRequest -> publishing discovered devices');
  await publishDevices();
});

// Every feature is a read-only sensor: there is nothing to command.
gladys.onSetValue(async (device, feature) => {
  throw new Error(`${feature.external_id} is read-only`);
});

const pollDevice = createPoller(refresh);
gladys.onPoll(async (device) => {
  if (!hasCredentials(config)) {
    return;
  }
  if (!(await pollDevice(gladys, config))) {
    logger.debug(`onPoll skipped (not due) for ${device.external_id}`);
  }
});

// Manifest action: the "Test the connection" button of the Configuration screen.
gladys.onAction('test_connection', async () => {
  if (!hasCredentials(config)) {
    return MESSAGES.noCredentials;
  }
  const sites = await fetchSites(config);
  return MESSAGES.connectionOk(sites.length);
});

for (const [actionKey, handler] of Object.entries(SCENE_ACTIONS)) {
  gladys.onSceneAction(actionKey, (fields) => handler(gladys, { fields, config }));
}

for (const [widgetKey, widget] of Object.entries(WIDGETS)) {
  gladys.onWidgetGet(widgetKey, (request) => widget.get(gladys, { ...request, config }));
  gladys.onWidgetAction(widgetKey, (actionKey, params, { settings }) =>
    widget.action(gladys, { actionKey, params, settings, config }),
  );
}

gladys.onConfigUpdated(async (newConfig) => {
  logger.info('onConfigUpdated -> new configuration received');
  config = normalizeConfig(newConfig);
  try {
    await publishDevices();
    await gladys.setConnectionStatus(hasCredentials(config));
  } catch (err) {
    logger.error('Publishing devices after a config change failed', err);
    await gladys.setConnectionStatus(false, MESSAGES.noCredentials).catch(() => {});
  }
  refreshWidgets(gladys);
});

gladys.on('connected', async () => {
  try {
    config = normalizeConfig(await gladys.getConfig());
    if (!hasCredentials(config)) {
      await gladys.setConnectionStatus(false, MESSAGES.noCredentials);
      return;
    }
    await publishDevices();
    await refresh(gladys, config, { force: true });
    refreshWidgets(gladys);
    await gladys.setConnectionStatus(true);
  } catch (err) {
    logger.error('Post-connection initialization failed', err);
    await gladys
      .setConnectionStatus(false, {
        en: 'Could not reach the DualSun cloud: check your credentials and the logs.',
        fr: 'Cloud DualSun injoignable : vérifiez vos identifiants et les logs.',
        de: 'DualSun-Cloud nicht erreichbar: Zugangsdaten und Logs prüfen.',
        es: 'Nube DualSun inaccesible: compruebe sus credenciales y los logs.',
      })
      .catch(() => {});
  }
});

gladys.handleShutdown((signal) => {
  logger.info(`Received ${signal} -> graceful shutdown`);
});

logger.info('Starting the DualSun integration...');
gladys.connect().catch((err) => {
  logger.error('Initial connection failed', err);
  process.exit(1);
});
