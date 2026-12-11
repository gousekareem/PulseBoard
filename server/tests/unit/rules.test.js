// Pure-logic tests (no database): service-status derivation, uptime window clamping, env guards, validators.
const { deriveServiceStatus } = require('../../src/services/incidentService');
const { windowStartFor, computeDowntimeMs, uptimePercent } = require('../../src/services/metricsService');
const v = require('../../src/validators/schemas');

const H = 3600000;
const DAY = 24 * H;

describe('deriveServiceStatus', () => {
  test('worst open incident wins', () => {
    expect(deriveServiceStatus([])).toBe('operational');
    expect(deriveServiceStatus(['SEV3'])).toBe('degraded');
    expect(deriveServiceStatus(['SEV2', 'SEV3'])).toBe('degraded');
    expect(deriveServiceStatus(['SEV3', 'SEV1'])).toBe('outage');
  });
});

describe('windowStartFor (uptime is measured over the service lifetime)', () => {
  const now = new Date('2026-06-30T12:00:00Z');
  test('old service uses the full window', () => {
    const start = windowStartFor({ createdAt: new Date(now - 90 * DAY) }, 30, now);
    expect(start.getTime()).toBe(now.getTime() - 30 * DAY);
  });
  test('young service uses its own age', () => {
    const start = windowStartFor({ createdAt: new Date(now - 2 * H) }, 30, now);
    expect(start.getTime()).toBe(now.getTime() - 2 * H);
  });
  test('missing createdAt falls back to the full window', () => {
    expect(windowStartFor({}, 7, now).getTime()).toBe(now.getTime() - 7 * DAY);
  });
  test('a 1h-old service that was down 30 min is ~50% up, not ~99.9%', () => {
    const start = windowStartFor({ createdAt: new Date(now - H) }, 30, now);
    const downtime = computeDowntimeMs([{ startedAt: new Date(now - 0.5 * H), resolvedAt: null }], start, now);
    expect(uptimePercent(downtime, now - start)).toBe(50);
  });
});

describe('validators added in the final update', () => {
  test('service status may only be operational or maintenance', () => {
    expect(v.serviceCreate.safeParse({ name: 'API', status: 'maintenance' }).success).toBe(true);
    expect(v.serviceCreate.safeParse({ name: 'API', status: 'outage' }).success).toBe(false);
    expect(v.serviceUpdate.safeParse({ status: 'degraded' }).success).toBe(false);
  });
  test('services list allows up to 100 per page, incidents still cap at 50', () => {
    expect(v.serviceQuery.safeParse({ limit: '100' }).success).toBe(true);
    expect(v.serviceQuery.safeParse({ limit: '101' }).success).toBe(false);
    expect(v.incidentQuery.safeParse({ limit: '51' }).success).toBe(false);
  });
  test('password length is capped at 72', () => {
    const base = { name: 'Ann', email: 'a@b.io' };
    expect(v.register.safeParse({ ...base, password: `a1${'x'.repeat(70)}` }).success).toBe(true);
    expect(v.register.safeParse({ ...base, password: `a1${'x'.repeat(71)}` }).success).toBe(false);
  });
});

describe('env configuration guards', () => {
  function loadEnv(vars) {
    const saved = { ...process.env };
    Object.assign(process.env, vars);
    let env;
    try {
      jest.isolateModules(() => {
        env = require('../../src/config/env');
      });
    } finally {
      process.env = saved;
    }
    return env;
  }

  test.each(['change-me-to-a-long-random-string', 'replace_with_a_long_random_secret', 'dev-only-secret-change-me'])(
    'production rejects placeholder secret %s',
    (secret) => {
      expect(() => loadEnv({ NODE_ENV: 'production', JWT_SECRET: secret })).toThrow(/JWT_SECRET/);
    }
  );

  test('production accepts a real secret and enables proxy trust + secure cookies by default', () => {
    const env = loadEnv({ NODE_ENV: 'production', JWT_SECRET: 'f3a9c1d27b8e4d6a90b1c2d3e4f5a6b7' });
    expect(env.trustProxy).toBe(1);
    expect(env.cookieSecure).toBe(true);
  });

  test('COOKIE_SECURE and TRUST_PROXY can be overridden', () => {
    const env = loadEnv({
      NODE_ENV: 'production',
      JWT_SECRET: 'f3a9c1d27b8e4d6a90b1c2d3e4f5a6b7',
      COOKIE_SECURE: 'false',
      TRUST_PROXY: '0',
    });
    expect(env.cookieSecure).toBe(false);
    expect(env.trustProxy).toBe(0);
  });
});
