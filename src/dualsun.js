// -----------------------------------------------------------------------------
// DualSun cloud client.
//
// ASSUMPTION: DualSun publishes no documented public API. The endpoints and
// field names below are an educated guess, isolated in this single file (and
// its tolerant `normalizeSite`) so they can be corrected without touching the
// rest of the integration. Nothing here is logged but status codes: never log
// the password or the token.
// -----------------------------------------------------------------------------

export const API_BASE_URL = 'https://api.mydualsun.com';

export class DualSunError extends Error {
  constructor(message, status) {
    super(message);
    this.name = 'DualSunError';
    this.status = status;
  }
}

const num = (value) => {
  if (value === null || value === undefined || value === '') {
    return null;
  }
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
};

/**
 * Map a raw installation of the cloud to the shape the integration uses.
 * Unknown measurements stay `null`: nothing is published for them.
 */
export function normalizeSite(raw) {
  const id = String(raw.id ?? raw.site_id ?? raw.serial ?? '');
  return {
    id,
    name: String(raw.name ?? raw.label ?? `DualSun ${id}`),
    online: raw.online === undefined ? raw.status !== 'offline' : Boolean(raw.online),
    pvPowerW: num(raw.pv_power_w ?? raw.electrical_power_w),
    thermalPowerW: num(raw.thermal_power_w),
    energyTodayKwh: num(raw.energy_today_kwh ?? raw.production_today_kwh),
    waterTempC: num(raw.water_temp_c ?? raw.tank_temperature_c),
  };
}

/**
 * Create a client. `fetchImpl` is injectable so the tests never touch the
 * network.
 */
export function createClient({ email, password, fetchImpl = globalThis.fetch, baseUrl } = {}) {
  const root = baseUrl ?? API_BASE_URL;
  let token = null;

  async function request(path, options = {}) {
    const response = await fetchImpl(`${root}${path}`, {
      ...options,
      headers: {
        'content-type': 'application/json',
        ...(token ? { authorization: `Bearer ${token}` } : {}),
      },
      signal: AbortSignal.timeout(15_000),
    });
    if (!response.ok) {
      throw new DualSunError(`DualSun cloud answered HTTP ${response.status}`, response.status);
    }
    return response.json();
  }

  async function login() {
    token = null;
    const body = await request('/v1/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    token = body.token ?? body.access_token;
    if (!token) {
      throw new DualSunError('DualSun login returned no token');
    }
  }

  return {
    login,
    async listSites() {
      if (!token) {
        await login();
      }
      let body;
      try {
        body = await request('/v1/sites');
      } catch (err) {
        if (err.status !== 401) {
          throw err;
        }
        // Expired token: log in again, once.
        await login();
        body = await request('/v1/sites');
      }
      const list = Array.isArray(body) ? body : (body.sites ?? []);
      return list.map(normalizeSite).filter((site) => site.id);
    },
  };
}
