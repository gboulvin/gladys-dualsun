// -----------------------------------------------------------------------------
// Device type: DUALSUN INSTALLATION (one device per installation of the
// account). The external id is built from the cloud id of the installation,
// never from its label: it is forever.
// -----------------------------------------------------------------------------

import {
  DEVICE_FEATURE_CATEGORIES,
  DEVICE_FEATURE_TYPES,
  DEVICE_FEATURE_UNITS,
  DEVICE_POLL_FREQUENCIES,
} from '@gladysassistant/integration-sdk';

export const DEVICE_TYPE = 'site';

// Feature keys, kept in one place so discovery and publication agree.
export const FEATURE = {
  PV_POWER: 'pv-power',
  ENERGY_TODAY: 'energy-today',
  THERMAL_POWER: 'thermal-power',
  WATER_TEMPERATURE: 'water-temperature',
};

export const siteIds = (gladys, siteId) => gladys.externalIds(DEVICE_TYPE, siteId);

const sensor = (name, key, ids, category, type, unit, min, max) => ({
  name,
  external_id: ids.feature(key),
  category,
  type,
  unit,
  min,
  max,
  read_only: true,
  has_feedback: false,
  keep_history: true,
});

export function buildDevice(gladys, site) {
  const ids = siteIds(gladys, site.id);
  return {
    name: site.name,
    external_id: ids.device,
    should_poll: true,
    poll_frequency: DEVICE_POLL_FREQUENCIES.EVERY_MINUTES,
    features: [
      sensor(
        'Electrical power',
        FEATURE.PV_POWER,
        ids,
        DEVICE_FEATURE_CATEGORIES.ENERGY_PRODUCTION_SENSOR,
        DEVICE_FEATURE_TYPES.ENERGY_PRODUCTION_SENSOR.POWER,
        DEVICE_FEATURE_UNITS.WATT,
        0,
        50000,
      ),
      sensor(
        'Electrical energy today',
        FEATURE.ENERGY_TODAY,
        ids,
        DEVICE_FEATURE_CATEGORIES.ENERGY_PRODUCTION_SENSOR,
        DEVICE_FEATURE_TYPES.ENERGY_PRODUCTION_SENSOR.DAILY_PRODUCTION,
        DEVICE_FEATURE_UNITS.KILOWATT_HOUR,
        0,
        500,
      ),
      sensor(
        'Thermal power',
        FEATURE.THERMAL_POWER,
        ids,
        DEVICE_FEATURE_CATEGORIES.ENERGY_SENSOR,
        DEVICE_FEATURE_TYPES.ENERGY_SENSOR.POWER,
        DEVICE_FEATURE_UNITS.WATT,
        0,
        50000,
      ),
      sensor(
        'Water temperature',
        FEATURE.WATER_TEMPERATURE,
        ids,
        DEVICE_FEATURE_CATEGORIES.TEMPERATURE_SENSOR,
        DEVICE_FEATURE_TYPES.SENSOR.DECIMAL,
        DEVICE_FEATURE_UNITS.CELSIUS,
        0,
        120,
      ),
    ],
  };
}

/** The states to publish for a site: only the measurements the cloud sent. */
export function buildStates(gladys, site) {
  const ids = siteIds(gladys, site.id);
  const values = [
    [FEATURE.PV_POWER, site.pvPowerW],
    [FEATURE.ENERGY_TODAY, site.energyTodayKwh],
    [FEATURE.THERMAL_POWER, site.thermalPowerW],
    [FEATURE.WATER_TEMPERATURE, site.waterTempC],
  ];
  return values
    .filter(([, state]) => state !== null)
    .map(([key, state]) => ({ device_feature_external_id: ids.feature(key), state }));
}
