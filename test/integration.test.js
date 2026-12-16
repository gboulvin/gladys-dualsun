import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { DEVICE_POLL_FREQUENCIES, validateWidgetContent } from '@gladysassistant/integration-sdk';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import { buildDiscoveredDevices, createPoller } from '../src/devices/index.js';
import { SCENE_ACTIONS } from '../src/scenes.js';
import { SITE_STATUS_CHANGED_TRIGGER, fetchSites, refresh, resetSync } from '../src/sync.js';
import { SOLAR_STATUS_WIDGET, WIDGETS } from '../src/widgets.js';
import { normalizeConfig } from '../src/config.js';

const manifest = JSON.parse(
  await readFile(new URL('../gladys-assistant-integration.json', import.meta.url), 'utf8'),
);
const config = normalizeConfig({ email: 'a@b.c', password: 'pw' });
const site = (over = {}) => ({
  id: 's1',
  name: 'Roof',
  online: true,
  pvPowerW: 1500,
  thermalPowerW: 2500,
  energyTodayKwh: 7.5,
  waterTempC: 48,
  ...over,
});
// Fake cloud: each call of listSites answers the next entry.
const fakeCloud = (...answers) => {
  let i = 0;
  const factory = () => ({ listSites: async () => answers[Math.min(i++, answers.length - 1)] });
  factory.calls = () => i;
  return factory;
};

test('Gladys accepts the discovery payload and every feature is complete', async () => {
  const gladys = createFakeGladys();
  await gladys.publishDiscoveredDevices(buildDiscoveredDevices(gladys, [site()]));
  assert.equal(gladys.fake.discoveredDevices.length, 1);
  for (const feature of gladys.fake.discoveredDevices[0].features) {
    assert.ok(feature.name);
    assert.ok(Number.isFinite(feature.min) && Number.isFinite(feature.max));
    assert.ok(feature.min <= feature.max);
    assert.equal(typeof feature.read_only, 'boolean');
    assert.equal(typeof feature.has_feedback, 'boolean');
  }
});

test('external ids come from the cloud id, not the name', () => {
  const gladys = createFakeGladys();
  const [a] = buildDiscoveredDevices(gladys, [site({ name: 'Old' })]);
  const [b] = buildDiscoveredDevices(gladys, [site({ name: 'Renamed' })]);
  assert.equal(a.external_id, b.external_id);
});

test('refresh publishes the states, skipping unknown measurements', async () => {
  resetSync(fakeCloud([site({ thermalPowerW: null })]));
  const gladys = createFakeGladys();
  await refresh(gladys, config, { force: true });
  assert.equal(gladys.fake.states.length, 3);
});

test('refresh fires site_status_changed on a change only, with declared keys', async () => {
  resetSync(fakeCloud([site()], [site()], [site({ online: false })]));
  const gladys = createFakeGladys();
  await refresh(gladys, config, { force: true });
  await refresh(gladys, config, { force: true });
  assert.equal(gladys.fake.sceneEvents.length, 0, 'first read and stable status: no event');
  await refresh(gladys, config, { force: true });
  assert.equal(gladys.fake.sceneEvents.length, 1);
  const [{ key, data }] = gladys.fake.sceneEvents;
  assert.equal(key, SITE_STATUS_CHANGED_TRIGGER);
  assert.equal(data.status, 'offline');
  const trigger = manifest.scene_triggers.find((t) => t.key === key);
  const declared = [...trigger.fields, ...trigger.variables].map((f) => f.key);
  for (const k of Object.keys(data)) {
    assert.ok(declared.includes(k), `data.${k} is not declared`);
  }
});

test('refresh is cached unless forced', async () => {
  const cloud = fakeCloud([site()]);
  resetSync(cloud);
  const gladys = createFakeGladys();
  await refresh(gladys, config);
  await refresh(gladys, config);
  assert.equal(cloud.calls(), 1);
});

test('fetchSites refuses missing credentials', async () => {
  resetSync(fakeCloud([]));
  await assert.rejects(fetchSites(normalizeConfig()), /credentials/);
});

test('the poller applies the refresh interval of the config', async (t) => {
  t.mock.timers.enable({ apis: ['Date'] });
  const gladys = createFakeGladys();
  let reads = 0;
  const poll = createPoller(async () => {
    reads += 1;
  });
  assert.equal(await poll(gladys, config), true);
  t.mock.timers.tick(DEVICE_POLL_FREQUENCIES.EVERY_MINUTES);
  assert.equal(await poll(gladys, config), false);
  t.mock.timers.tick(4 * DEVICE_POLL_FREQUENCIES.EVERY_MINUTES);
  assert.equal(await poll(gladys, config), true);
  assert.equal(reads, 2);
});

test('refresh_data returns the declared outputs', async () => {
  resetSync(fakeCloud([site(), site({ id: 's2', pvPowerW: 500 })]));
  const gladys = createFakeGladys();
  const outputs = await SCENE_ACTIONS.refresh_data(gladys, { fields: {}, config });
  assert.deepEqual(outputs, { sites: 2, power_w: 2000 });
  const declared = manifest.scene_actions
    .find((a) => a.key === 'refresh_data')
    .outputs.map((o) => o.key);
  assert.deepEqual(Object.keys(outputs), declared);
});

test('the widget is valid with and without data, and its button refreshes', async () => {
  resetSync(fakeCloud([site()]));
  const gladys = createFakeGladys();
  const widget = WIDGETS[SOLAR_STATUS_WIDGET];
  const get = () => widget.get(gladys, { settings: {}, language: 'en', units: 'metric', config });
  assert.deepEqual(validateWidgetContent(await get()), []);
  const message = await widget.action(gladys, { actionKey: 'refresh', params: {}, config });
  assert.ok(message.en);
  const content = await get();
  assert.deepEqual(validateWidgetContent(content), []);
  const featureIds = new Set(
    gladys.fake.discoveredDevices.flatMap((d) => d.features.map((f) => f.external_id)),
  );
  const [tile] = content.components;
  const [device] = buildDiscoveredDevices(gladys, [site()]);
  assert.ok(device.features.some((f) => f.external_id === tile.device_feature));
  assert.ok(featureIds.size === 0 || featureIds.has(tile.device_feature));
  await assert.rejects(widget.action(gladys, { actionKey: 'nope', config }), /Unknown/);
});
