// Dashboard widget: the essentials of the DualSun installations.

import { createLogger, WIDGET_COLORS } from '@gladysassistant/integration-sdk';
import { FEATURE, siteIds } from './devices/site.js';
import { MESSAGES } from './messages.js';
import { lastSites, refresh } from './sync.js';

const logger = createLogger({ name: 'widgets' });

export const SOLAR_STATUS_WIDGET = 'solar_status';
const ACTIONS = { REFRESH: 'refresh' };

const refreshButton = {
  type: 'button',
  label: { en: 'Refresh', fr: 'Actualiser', de: 'Aktualisieren', es: 'Actualizar' },
  icon: 'refresh-cw',
  style: 'secondary',
  action: { key: ACTIONS.REFRESH, params: {} },
};

export const WIDGETS = {
  [SOLAR_STATUS_WIDGET]: {
    async get(gladys) {
      logger.debug(`onWidgetGet <- ${SOLAR_STATUS_WIDGET}`);
      const sites = lastSites();
      if (sites.length === 0) {
        return {
          ttl_seconds: 60,
          components: [
            {
              type: 'text',
              text: {
                en: 'No data yet: configure the integration, then refresh.',
                fr: "Pas encore de données : configurez l'intégration, puis actualisez.",
                de: 'Noch keine Daten: Integration konfigurieren, dann aktualisieren.',
                es: 'Aún sin datos: configure la integración y actualice.',
              },
            },
            refreshButton,
          ],
        };
      }
      const first = siteIds(gladys, sites[0].id);
      const online = sites.filter((site) => site.online).length;
      return {
        ttl_seconds: 300,
        components: [
          // Live tiles follow the published states of the first installation.
          {
            type: 'value',
            label: { en: 'Power', fr: 'Puissance', de: 'Leistung', es: 'Potencia' },
            icon: 'zap',
            device_feature: first.feature(FEATURE.PV_POWER),
          },
          {
            type: 'value',
            label: { en: 'Today', fr: "Aujourd'hui", de: 'Heute', es: 'Hoy' },
            icon: 'sun',
            device_feature: first.feature(FEATURE.ENERGY_TODAY),
          },
          {
            type: 'status',
            items: [
              {
                label: {
                  en: 'Installations online',
                  fr: 'Installations en ligne',
                  de: 'Anlagen online',
                  es: 'Instalaciones en línea',
                },
                icon: 'wifi',
                value: `${online}/${sites.length}`,
                color: online === sites.length ? WIDGET_COLORS.SUCCESS : WIDGET_COLORS.WARNING,
              },
            ],
          },
          refreshButton,
        ],
      };
    },

    async action(gladys, { actionKey, config }) {
      logger.info(`onWidgetAction <- ${SOLAR_STATUS_WIDGET}.${actionKey}`);
      if (actionKey === ACTIONS.REFRESH) {
        const sites = await refresh(gladys, config, { force: true });
        return MESSAGES.refreshed(sites.length);
      }
      throw new Error(`Unknown widget action: ${actionKey}`);
    },
  },
};

/** Ask the core to re-pull the widgets now (config change, reconnection). */
export function refreshWidgets(gladys) {
  for (const key of Object.keys(WIDGETS)) {
    gladys.requestWidgetRefresh(key);
  }
}
