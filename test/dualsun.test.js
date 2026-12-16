import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DualSunError, createClient, normalizeSite } from '../src/dualsun.js';
import { normalizeConfig, hasCredentials } from '../src/config.js';

const json = (status, body) => ({ ok: status < 400, status, json: async () => body });

test('normalizeSite keeps unknown measurements null', () => {
  const site = normalizeSite({ id: 42, name: 'Roof', online: true, pv_power_w: '1200' });
  assert.deepEqual(site, {
    id: '42',
    name: 'Roof',
    online: true,
    pvPowerW: 1200,
    thermalPowerW: null,
    energyTodayKwh: null,
    waterTempC: null,
  });
});

test('the client logs in, then lists the installations', async () => {
  const calls = [];
  const fetchImpl = async (url, options) => {
    calls.push({ url, auth: options.headers.authorization });
    return url.endsWith('/login') ? json(200, { token: 't1' }) : json(200, [{ id: 'a' }]);
  };
  const client = createClient({ email: 'a@b.c', password: 'pw', fetchImpl });
  const sites = await client.listSites();
  assert.equal(sites.length, 1);
  assert.equal(calls[1].auth, 'Bearer t1');
});

test('an expired token triggers one new login', async () => {
  let logins = 0;
  let listed = 0;
  const fetchImpl = async (url) => {
    if (url.endsWith('/login')) {
      logins += 1;
      return json(200, { token: `t${logins}` });
    }
    listed += 1;
    return listed === 1 ? json(401, {}) : json(200, { sites: [{ id: 'a' }] });
  };
  const client = createClient({ email: 'a@b.c', password: 'pw', fetchImpl });
  assert.equal((await client.listSites()).length, 1);
  assert.equal(logins, 2);
});

test('a refused login rejects without leaking the password', async () => {
  const client = createClient({
    email: 'a@b.c',
    password: 'secret-pw',
    fetchImpl: async () => json(403, {}),
  });
  await assert.rejects(client.listSites(), (err) => {
    assert.ok(err instanceof DualSunError);
    assert.ok(!err.message.includes('secret-pw'));
    return true;
  });
});

test('config normalization', () => {
  assert.equal(normalizeConfig({ poll_frequency: '10' }).poll_frequency, 300);
  assert.equal(normalizeConfig({ poll_frequency: '120' }).poll_frequency, 120);
  assert.equal(hasCredentials(normalizeConfig({ email: ' a@b.c ', password: 'x' })), true);
  assert.equal(hasCredentials(normalizeConfig()), false);
});
