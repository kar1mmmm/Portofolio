import { describe, it, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { loadEnv } from '../src/config/loadEnv.js';
import { createRequireAdminAuth } from '../src/middleware/auth.js';
import { normalizeIpForRateLimit } from '../src/middleware/rateLimit.js';
import { defaultSiteContent } from '../src/data/defaultSiteContent.js';
import { parseCookies } from '../src/utils/cookies.js';
import { signJwt, verifyJwt } from '../src/utils/jwt.js';
import { createTokenRevocationStore } from '../src/utils/tokenRevocation.js';
import {
  hashPassword,
  validateAdminCredentials,
  verifyPassword,
} from '../src/utils/password.js';

function createSecurityMockPrisma(adminPasswordHash) {
  const admins = [
    {
      id: 1,
      username: 'admin',
      displayName: 'Abdul Karim Admin',
      passwordHash: adminPasswordHash,
    },
  ];
  const categories = [
    {
      id: 1,
      slug: 'backend-keamanan',
      name: 'Backend & Keamanan',
      sortOrder: 1,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
  ];
  const projects = [
    {
      id: 1,
      slug: 'nexuscore',
      title: 'NexusCore API',
      shortDescription: 'RESTful API modular Node.js.',
      fullDescription: 'Detail lengkap NexusCore API.',
      role: 'Backend Developer',
      year: 2026,
      featured: true,
      sortOrder: 1,
      repoUrl: 'https://github.com/kar1mmmm/NexusCore',
      liveUrl: null,
      thumbnailUrl: '/images/projects/nexuscore.svg',
      thumbnailAlt: 'NexusCore API',
      techStack: ['Node.js'],
      highlights: ['Modular'],
      categoryId: 1,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
  ];
  const sections = [];
  const savedMessages = [];
  const revokedTokens = new Map();
  let forceStatsError = null;
  let forceDeleteError = null;
  let forceRevokeLookupError = null;

  return {
    admins,
    savedMessages,
    revokedTokens,
    setStatsError(err) {
      forceStatsError = err;
    },
    setDeleteError(err) {
      forceDeleteError = err;
    },
    setRevokeLookupError(err) {
      forceRevokeLookupError = err;
    },
    async $transaction(fn) {
      return fn(this);
    },
    revokedToken: {
      async upsert({ where, update, create }) {
        const existing = revokedTokens.get(where.jti);
        const next = existing
          ? { ...existing, expiresAt: update.expiresAt }
          : { jti: create.jti, expiresAt: create.expiresAt, createdAt: new Date() };
        revokedTokens.set(where.jti, next);
        return next;
      },
      async findUnique({ where }) {
        if (forceRevokeLookupError) {
          throw forceRevokeLookupError;
        }
        return revokedTokens.get(where.jti) ?? null;
      },
      async deleteMany({ where } = {}) {
        const cutoff = where?.expiresAt?.lte;
        let count = 0;
        for (const [jti, row] of revokedTokens.entries()) {
          if (!cutoff || row.expiresAt <= cutoff) {
            revokedTokens.delete(jti);
            count += 1;
          }
        }
        return { count };
      },
    },
    adminUser: {
      async findUnique({ where }) {
        return admins.find((a) => a.username === where.username) ?? null;
      },
    },
    category: {
      async count() {
        return categories.length;
      },
      async findMany() {
        return categories.map((c) => ({ ...c, _count: { projects: projects.length } }));
      },
      async findUnique({ where }) {
        const cat = categories.find((c) => c.id === where.id);
        return cat ? { ...cat, _count: { projects: 0 } } : null;
      },
      async create({ data }) {
        return { id: 2, ...data, createdAt: new Date(), updatedAt: new Date() };
      },
      async delete() {
        if (forceDeleteError) throw forceDeleteError;
      },
    },
    project: {
      async count() {
        if (forceStatsError) throw forceStatsError;
        return projects.length;
      },
      async findMany() {
        return projects.map((p) => ({
          ...p,
          category: { id: 1, slug: 'backend-keamanan', name: 'Backend & Keamanan' },
          images: [],
        }));
      },
      async findUnique({ where }) {
        return projects.find((p) => p.id === where.id || p.slug === where.slug) ?? null;
      },
    },
    contactMessage: {
      async count() {
        return savedMessages.length;
      },
      async create({ data }) {
        const rec = { id: savedMessages.length + 1, ...data, createdAt: new Date() };
        savedMessages.push(rec);
        return { id: rec.id, createdAt: rec.createdAt };
      },
    },
    siteSection: {
      async findMany() {
        return sections;
      },
      async upsert({ where, update, create }) {
        const idx = sections.findIndex((s) => s.key === where.key);
        if (idx >= 0) {
          sections[idx] = { ...sections[idx], data: update.data, updatedAt: new Date() };
          return sections[idx];
        }
        const created = {
          id: sections.length + 1,
          key: create.key,
          data: create.data,
          createdAt: new Date(),
          updatedAt: new Date(),
        };
        sections.push(created);
        return created;
      },
    },
  };
}

function createSecConfig(overrides = {}) {
  return {
    NODE_ENV: 'test',
    PORT: 4000,
    TRUST_PROXY: 0,
    corsOriginsList: ['http://localhost:5173'],
    RATE_LIMIT_WINDOW_MS: 60000,
    RATE_LIMIT_MAX: 200,
    CONTACT_RATE_LIMIT_WINDOW_MS: 60000,
    CONTACT_RATE_LIMIT_MAX: 5,
    JWT_SECRET: 'security-test-jwt-secret-key-minimum-32-chars',
    AUTH_RATE_LIMIT_WINDOW_MS: 60000,
    AUTH_RATE_LIMIT_MAX: 5,
    SESSION_TTL_SECONDS: 7200,
    ...overrides,
  };
}

async function login(app, password = 'StrongPassword123!') {
  const res = await request(app)
    .post('/api/auth/login')
    .set('Content-Type', 'application/json')
    .send({ username: 'admin', password });
  assert.equal(res.status, 200);
  const setCookie = res.headers['set-cookie'];
  assert.ok(Array.isArray(setCookie) && setCookie.length > 0);
  return {
    cookie: setCookie[0].split(';')[0],
    setCookieRaw: setCookie[0],
    csrfToken: res.body.data.csrfToken,
  };
}

describe('Security Regression Suite (SEC-001 s.d. SEC-012)', () => {
  let adminHash;
  let mockPrisma;

  beforeEach(async () => {
    process.env.NODE_ENV = 'test';
    adminHash = await hashPassword('StrongPassword123!');
    mockPrisma = createSecurityMockPrisma(adminHash);
  });

  it('SEC-001: JWT claims, revokasi JTI saat logout, dan invalidasi saat ganti password / hapus admin', async () => {
    const secret = 'security-test-jwt-secret-key-minimum-32-chars';
    const token = signJwt({ sub: 1, username: 'admin' }, secret, 3600);
    const decoded = verifyJwt(token, secret);
    assert.ok(decoded.jti);
    assert.equal(decoded.iss, 'finalporto-api');
    assert.equal(decoded.aud, 'finalporto-admin');
    assert.equal(typeof decoded.nbf, 'number');

    assert.equal(verifyJwt(token, secret, { issuer: 'wrong-issuer' }), null);
    assert.equal(verifyJwt(token, secret, { audience: 'wrong-audience' }), null);

    // Logout merevokasi JTI
    const app = createApp({ prismaClient: mockPrisma, config: createSecConfig() });
    const session = await login(app);

    const logoutRes = await request(app)
      .post('/api/auth/logout')
      .set('Cookie', session.cookie)
      .set('X-CSRF-Token', session.csrfToken);
    assert.equal(logoutRes.status, 200);

    const replayMe = await request(app).get('/api/auth/me').set('Cookie', session.cookie);
    assert.equal(replayMe.status, 401);

    const replayAdmin = await request(app).get('/api/admin/stats').set('Cookie', session.cookie);
    assert.equal(replayAdmin.status, 401);

    // Ganti password invalidasi sesi aktif lainnya
    const session2 = await login(app);
    mockPrisma.admins[0].passwordHash = await hashPassword('NewStrongPassword456!');
    const afterPwChange = await request(app).get('/api/admin/stats').set('Cookie', session2.cookie);
    assert.equal(afterPwChange.status, 401);

    // Akun terhapus invalidasi sesi aktif
    const session3 = await login(app, 'NewStrongPassword456!');
    mockPrisma.admins.length = 0;
    const afterUserDeleted = await request(app).get('/api/auth/me').set('Cookie', session3.cookie);
    assert.equal(afterUserDeleted.status, 401);

    // Fallback aman jika mock parsial tidak memiliki adminUser
    const mw = createRequireAdminAuth({ jwtSecret: secret, prismaClient: {} });
    const validManualToken = signJwt(
      { sub: 1, username: 'admin', csrf: 'abc', pwh: 'dummy' },
      secret,
      3600
    );
    let passedErr = 'unset';
    await mw(
      { headers: { cookie: `fp_cms_session=${validManualToken}` }, method: 'GET', secure: false },
      {},
      (err) => {
        passedErr = err;
      }
    );
    assert.equal(passedErr, undefined);
  });

  it('SEC-001 (Persistensi DB): Revokasi token persisten lintas-restart, cleanup expired, fail-closed, & fallback in-memory', async () => {
    // 1. Multi-instance / simulasi restart: logout di instance 1 -> instance 2 baru tetap menolak cookie
    const appInstance1 = createApp({ prismaClient: mockPrisma, config: createSecConfig() });
    const session = await login(appInstance1);

    const logoutRes = await request(appInstance1)
      .post('/api/auth/logout')
      .set('Cookie', session.cookie)
      .set('X-CSRF-Token', session.csrfToken);
    assert.equal(logoutRes.status, 200);
    assert.equal(mockPrisma.revokedTokens.size, 1);

    const appInstance2 = createApp({ prismaClient: mockPrisma, config: createSecConfig() });
    const afterRestartMe = await request(appInstance2)
      .get('/api/auth/me')
      .set('Cookie', session.cookie);
    assert.equal(afterRestartMe.status, 401);

    const afterRestartStats = await request(appInstance2)
      .get('/api/admin/stats')
      .set('Cookie', session.cookie);
    assert.equal(afterRestartStats.status, 401);

    // 2. Entri kedaluwarsa di DB tidak dianggap terevokasi dan dibersihkan oleh purgeExpiredDb
    const expiredJti = 'expired-jti-12345678';
    mockPrisma.revokedTokens.set(expiredJti, {
      jti: expiredJti,
      expiresAt: new Date(Date.now() - 10_000),
      createdAt: new Date(Date.now() - 60_000),
    });

    const dbStore = createTokenRevocationStore({ prismaClient: mockPrisma });
    assert.equal(dbStore.isPersistent, true);
    assert.equal(await dbStore.isRevoked(expiredJti), false);
    assert.equal(await dbStore.isRevoked('x'.repeat(65)), false);
    const deletedCount = await dbStore.purgeExpiredDb();
    assert.equal(deletedCount, 1);
    assert.equal(mockPrisma.revokedTokens.has(expiredJti), false);

    // 3. Fail-closed ketika query revokedToken.findUnique error di DB
    const session2 = await login(appInstance2);
    mockPrisma.setRevokeLookupError(new Error('DB connection lost during revocation lookup'));
    const failClosedRes = await request(appInstance2)
      .get('/api/admin/stats')
      .set('Cookie', session2.cookie);
    assert.equal(failClosedRes.status, 500);
    assert.equal(failClosedRes.body.error.code, 'INTERNAL_ERROR');
    mockPrisma.setRevokeLookupError(null);

    // 4. Fallback in-memory saat prismaClient tidak menyediakan model revokedToken
    const memoryOnlyStore = createTokenRevocationStore({ prismaClient: {} });
    assert.equal(memoryOnlyStore.isPersistent, false);
    const futureExp = Math.floor(Date.now() / 1000) + 300;
    assert.equal(await memoryOnlyStore.revoke('mem-only-jti-1234', futureExp), true);
    assert.equal(await memoryOnlyStore.isRevoked('mem-only-jti-1234'), true);
    assert.equal(await memoryOnlyStore.purgeExpiredDb(), 0);
  });

  it('SEC-002: Cookie Secure & __Host- prefix tahan spoof X-Forwarded-Proto dan aktif di production', async () => {
    // Mode dev dengan TRUST_PROXY=0 mengabaikan spoofed X-Forwarded-Proto
    const devApp = createApp({
      prismaClient: mockPrisma,
      config: createSecConfig({ NODE_ENV: 'development', TRUST_PROXY: 0 }),
    });
    const devLogin = await request(devApp)
      .post('/api/auth/login')
      .set('X-Forwarded-Proto', 'https')
      .send({ username: 'admin', password: 'StrongPassword123!' });
    assert.equal(devLogin.status, 200);
    assert.doesNotMatch(devLogin.headers['set-cookie'][0], /;\s*Secure/i);
    assert.match(devLogin.headers['set-cookie'][0], /^fp_cms_session=/);

    // Mode production memaksa Secure + __Host-fp_cms_session + SameSite=Lax
    const prodApp = createApp({
      prismaClient: mockPrisma,
      config: createSecConfig({ NODE_ENV: 'production', TRUST_PROXY: 0 }),
    });
    const prodSession = await login(prodApp);
    assert.match(prodSession.setCookieRaw, /^__Host-fp_cms_session=/);
    assert.match(prodSession.setCookieRaw, /;\s*Secure/i);
    assert.match(prodSession.setCookieRaw, /;\s*HttpOnly/i);
    assert.match(prodSession.setCookieRaw, /;\s*SameSite=Lax/i);

    const meProd = await request(prodApp).get('/api/auth/me').set('Cookie', prodSession.cookie);
    assert.equal(meProd.status, 200);

    // Cookie tanpa prefix __Host- ditolak saat mode production (anti cookie shadowing)
    const rawToken = prodSession.cookie.replace('__Host-fp_cms_session=', '');
    const shadowed = await request(prodApp)
      .get('/api/auth/me')
      .set('Cookie', `fp_cms_session=${rawToken}`);
    assert.equal(shadowed.status, 401);

    const logoutProd = await request(prodApp)
      .post('/api/auth/logout')
      .set('Cookie', prodSession.cookie)
      .set('X-CSRF-Token', prodSession.csrfToken);
    assert.equal(logoutProd.status, 200);
    assert.match(logoutProd.headers['set-cookie'][0], /^__Host-fp_cms_session=;/);
    assert.match(logoutProd.headers['set-cookie'][0], /;\s*Secure/i);
  });

  it('SEC-003: Per-username throttling lintas IP & normalisasi IPv6 /64', async () => {
    assert.equal(
      normalizeIpForRateLimit('2001:db8:abcd:0001::1'),
      normalizeIpForRateLimit('2001:db8:abcd:0001:face:b00c::99')
    );
    assert.equal(normalizeIpForRateLimit('::ffff:127.0.0.1'), 'v4:127.0.0.1');

    // Rotasi IP dengan TRUST_PROXY=1 tetap terkena rate limit per-username (case-insensitive)
    const distributedApp = createApp({
      prismaClient: mockPrisma,
      config: createSecConfig({ TRUST_PROXY: 1, AUTH_RATE_LIMIT_MAX: 2 }),
    });

    const try1 = await request(distributedApp)
      .post('/api/auth/login')
      .set('X-Forwarded-For', '198.51.100.1')
      .send({ username: 'admin', password: 'wrong' });
    assert.equal(try1.status, 401);

    const try2 = await request(distributedApp)
      .post('/api/auth/login')
      .set('X-Forwarded-For', '198.51.100.2')
      .send({ username: ' ADMIN ', password: 'wrong' });
    assert.equal(try2.status, 401);

    const try3 = await request(distributedApp)
      .post('/api/auth/login')
      .set('X-Forwarded-For', '198.51.100.3')
      .send({ username: 'Admin', password: 'wrong' });
    assert.equal(try3.status, 429);
    assert.equal(try3.body.error.code, 'RATE_LIMITED');

    // Rotasi alamat IPv6 dalam subnet /64 yang sama dengan username berbeda tetap terblokir
    const v6App = createApp({
      prismaClient: mockPrisma,
      config: createSecConfig({ TRUST_PROXY: 1, AUTH_RATE_LIMIT_MAX: 2 }),
    });
    await request(v6App)
      .post('/api/auth/login')
      .set('X-Forwarded-For', '2001:db8:cafe:1::1')
      .send({ username: 'user1', password: 'wrong' });
    await request(v6App)
      .post('/api/auth/login')
      .set('X-Forwarded-For', '2001:db8:cafe:1::2')
      .send({ username: 'user2', password: 'wrong' });
    const v6Blocked = await request(v6App)
      .post('/api/auth/login')
      .set('X-Forwarded-For', '2001:db8:cafe:1::3')
      .send({ username: 'user3', password: 'wrong' });
    assert.equal(v6Blocked.status, 429);

    // Saat TRUST_PROXY=0, spoofing X-Forwarded-For tidak mem-bypass authIpLimiter
    const noProxyApp = createApp({
      prismaClient: mockPrisma,
      config: createSecConfig({ TRUST_PROXY: 0, AUTH_RATE_LIMIT_MAX: 2 }),
    });
    await request(noProxyApp)
      .post('/api/auth/login')
      .set('X-Forwarded-For', '203.0.113.10')
      .send({ username: 'user-a', password: 'wrong' });
    await request(noProxyApp)
      .post('/api/auth/login')
      .set('X-Forwarded-For', '203.0.113.11')
      .send({ username: 'user-b', password: 'wrong' });
    const spoofBlocked = await request(noProxyApp)
      .post('/api/auth/login')
      .set('X-Forwarded-For', '203.0.113.12')
      .send({ username: 'user-c', password: 'wrong' });
    assert.equal(spoofBlocked.status, 429);
  });

  it('SEC-004: Tolak bypass backslash/encoded path relatif & mapEmbedUrl origin non-tepercaya', async () => {
    const app = createApp({ prismaClient: mockPrisma, config: createSecConfig() });
    const { cookie, csrfToken } = await login(app);

    for (const badPath of [
      '/\\evil.example',
      '/%2e%2e/secret',
      '/images/%5cevil.png',
      '/images//double.png',
      '/images/./dot.png',
    ]) {
      const res = await request(app)
        .put('/api/admin/content/profile')
        .set('Cookie', cookie)
        .set('X-CSRF-Token', csrfToken)
        .send({ data: { ...defaultSiteContent.profile, avatarUrl: badPath } });
      assert.equal(res.status, 422, `Seharusnya menolak path ${badPath}`);
    }

    for (const badMap of [
      'http://www.google.com/maps?q=Padang&output=embed',
      'https://evil.example/maps',
      'https://www.google.com/url?q=https://evil.example',
    ]) {
      const res = await request(app)
        .put('/api/admin/content/profile')
        .set('Cookie', cookie)
        .set('X-CSRF-Token', csrfToken)
        .send({ data: { ...defaultSiteContent.profile, mapEmbedUrl: badMap } });
      assert.equal(res.status, 422, `Seharusnya menolak mapEmbedUrl ${badMap}`);
    }

    const okMap = await request(app)
      .put('/api/admin/content/profile')
      .set('Cookie', cookie)
      .set('X-CSRF-Token', csrfToken)
      .send({
        data: {
          ...defaultSiteContent.profile,
          mapEmbedUrl: 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d1000',
        },
      });
    assert.equal(okMap.status, 200);
  });

  it('SEC-005: Header Cache-Control no-store dan tanpa ETag pada /api/auth/* & /api/admin/*', async () => {
    const app = createApp({ prismaClient: mockPrisma, config: createSecConfig() });
    const session = await login(app);

    const me = await request(app).get('/api/auth/me').set('Cookie', session.cookie);
    assert.equal(me.status, 200);
    assert.match(me.headers['cache-control'], /no-store/);
    assert.equal(me.headers.pragma, 'no-cache');
    assert.equal(me.headers.etag, undefined);

    const stats = await request(app).get('/api/admin/stats').set('Cookie', session.cookie);
    assert.equal(stats.status, 200);
    assert.match(stats.headers['cache-control'], /no-store/);
    assert.equal(stats.headers.pragma, 'no-cache');
    assert.equal(stats.headers.etag, undefined);
  });

  it('SEC-006: Security audit logging & logging 500 produksi tanpa membocorkan secret/PII', async () => {
    const securityEvents = [];
    const internalErrors = [];

    const app = createApp({
      prismaClient: mockPrisma,
      config: createSecConfig({
        NODE_ENV: 'production',
        onSecurityEvent: (entry) => securityEvents.push(entry),
        onInternalError: (entry) => internalErrors.push(entry),
      }),
    });

    await request(app).get('/api/health').set('Origin', 'https://evil.example');
    await request(app)
      .post('/api/auth/login')
      .send({ username: 'admin', password: 'WrongSecretPassword!' });
    const session = await login(app);
    await request(app)
      .post('/api/admin/categories')
      .set('Cookie', session.cookie)
      .send({ slug: 'x', name: 'Test' });
    await request(app)
      .post('/api/auth/logout')
      .set('Cookie', session.cookie)
      .set('X-CSRF-Token', session.csrfToken);

    const eventTypes = securityEvents.map((e) => e.event);
    assert.ok(eventTypes.includes('CORS_FORBIDDEN'));
    assert.ok(eventTypes.includes('AUTH_LOGIN_FAILED'));
    assert.ok(eventTypes.includes('AUTH_LOGIN_SUCCESS'));
    assert.ok(eventTypes.includes('CSRF_INVALID'));
    assert.ok(eventTypes.includes('AUTH_LOGOUT'));

    const serializedLogs = JSON.stringify(securityEvents);
    assert.equal(serializedLogs.includes('WrongSecretPassword!'), false);
    assert.equal(serializedLogs.includes('StrongPassword123!'), false);
    assert.equal(serializedLogs.includes(session.csrfToken), false);

    // Simulasikan error 500 di mode production
    const session2 = await login(app);
    mockPrisma.setStatsError(new Error('mysql://app:SecretDbPass@127.0.0.1:3306/db down'));
    const errRes = await request(app).get('/api/admin/stats').set('Cookie', session2.cookie);
    assert.equal(errRes.status, 500);
    assert.equal(errRes.body.error.code, 'INTERNAL_ERROR');
    assert.equal(JSON.stringify(errRes.body).includes('SecretDbPass'), false);
    assert.equal(internalErrors.length, 1);
    assert.ok(internalErrors[0].message.includes('[REDACTED_URL_CREDENTIALS]@'));
    assert.equal(internalErrors[0].message.includes('SecretDbPass'), false);
  });

  it('SEC-007: loadEnv menolak placeholder JWT_SECRET, CORS kosong/http/localhost di production', () => {
    const baseDev = {
      NODE_ENV: 'development',
      PORT: '4000',
      TRUST_PROXY: '0',
      DATABASE_URL: 'mysql://app_user:devpass@127.0.0.1:3306/finalporto_db',
      CORS_ORIGINS: 'http://localhost:5173',
      JWT_SECRET: 'valid-random-secret-value-with-over-32-chars-9876',
    };
    assert.equal(loadEnv(baseDev).corsOriginsList[0], 'http://localhost:5173');

    assert.throws(() =>
      loadEnv({ ...baseDev, JWT_SECRET: 'GANTI_DENGAN_SECRET_ACAK_MINIMAL_32_KARAKTER' })
    );
    assert.throws(() => loadEnv({ ...baseDev, JWT_SECRET: 'aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa' }));
    assert.throws(() => loadEnv({ ...baseDev, CORS_ORIGINS: '   ,  ' }));
    assert.throws(() =>
      loadEnv({ ...baseDev, CORS_ORIGINS: 'https://example.com/with-path' })
    );

    // Production checks
    assert.throws(() =>
      loadEnv({ ...baseDev, NODE_ENV: 'production', CORS_ORIGINS: 'http://example.com' })
    );
    assert.throws(() =>
      loadEnv({ ...baseDev, NODE_ENV: 'production', CORS_ORIGINS: 'https://localhost:5173' })
    );
    assert.throws(() =>
      loadEnv({
        ...baseDev,
        NODE_ENV: 'production',
        DATABASE_URL: 'mysql://app_user:GANTI_PASSWORD_AMAN@127.0.0.1:3306/db',
        CORS_ORIGINS: 'https://portfolio.example.com',
      })
    );

    const prodValid = loadEnv({
      ...baseDev,
      NODE_ENV: 'production',
      CORS_ORIGINS: 'https://portfolio.example.com',
    });
    assert.deepEqual(prodValid.corsOriginsList, ['https://portfolio.example.com']);
  });

  it('SEC-008: Auth/CSRF dan rate limiter dijalankan sebelum express.json parsing', async () => {
    const app = createApp({
      prismaClient: mockPrisma,
      config: createSecConfig({ CONTACT_RATE_LIMIT_MAX: 1 }),
    });
    const oversizedJson = JSON.stringify({ data: 'x'.repeat(170 * 1024) });

    // Tanpa auth -> 401 dulu, bukan 413
    const unauthLarge = await request(app)
      .post('/api/admin/categories')
      .set('Content-Type', 'application/json')
      .send(oversizedJson);
    assert.equal(unauthLarge.status, 401);

    // Auth valid tanpa CSRF -> 403 dulu, bukan 413
    const session = await login(app);
    const noCsrfLarge = await request(app)
      .post('/api/admin/categories')
      .set('Cookie', session.cookie)
      .set('Content-Type', 'application/json')
      .send(oversizedJson);
    assert.equal(noCsrfLarge.status, 403);

    // Auth + CSRF valid dengan body >150kb -> barulah 413 PAYLOAD_TOO_LARGE
    const validLarge = await request(app)
      .post('/api/admin/categories')
      .set('Cookie', session.cookie)
      .set('X-CSRF-Token', session.csrfToken)
      .set('Content-Type', 'application/json')
      .send(oversizedJson);
    assert.equal(validLarge.status, 413);

    // Contact rate limiter berjalan sebelum publicJsonParser (tidak memicu 400 INVALID_JSON saat limit habis)
    await request(app)
      .post('/api/contact')
      .set('Content-Type', 'application/json')
      .send({
        name: 'Ayu',
        email: 'ayu@example.com',
        phone: '08123456789',
        subject: 'kolaborasi',
        message: 'Pesan pertama untuk memicu hitungan rate limit kontak.',
        agreeTerms: true,
      });
    const limitedMalformed = await request(app)
      .post('/api/contact')
      .set('Content-Type', 'application/json')
      .send('{broken-json');
    assert.equal(limitedMalformed.status, 429);
  });

  it('SEC-009: Batas atas integer 32-bit pada :id / categoryId dan penanganan error Prisma aman', async () => {
    const app = createApp({ prismaClient: mockPrisma, config: createSecConfig() });
    const { cookie, csrfToken } = await login(app);

    for (const badId of ['2147483648', '99999999999', '1e5', '0', '01']) {
      const res = await request(app)
        .delete(`/api/admin/projects/${badId}`)
        .set('Cookie', cookie)
        .set('X-CSRF-Token', csrfToken);
      assert.equal(res.status, 422, `ID ${badId} harus ditolak 422`);
    }

    const maxValidId = await request(app)
      .delete('/api/admin/projects/2147483647')
      .set('Cookie', cookie)
      .set('X-CSRF-Token', csrfToken);
    assert.equal(maxValidId.status, 404);

    // categoryId > int32
    const badCatProj = await request(app)
      .post('/api/admin/projects')
      .set('Cookie', cookie)
      .set('X-CSRF-Token', csrfToken)
      .send({
        slug: 'int32-test',
        title: 'Int32 Test',
        shortDescription: 'Testing categoryId int32 boundary.',
        fullDescription: 'Testing categoryId int32 boundary in full detail.',
        role: 'Developer',
        year: 2026,
        repoUrl: 'https://github.com/kar1mmmm/NexusCore',
        thumbnailUrl: '/images/projects/nexuscore.svg',
        thumbnailAlt: 'Alt',
        techStack: ['Node.js'],
        highlights: ['Boundary'],
        categoryId: 2147483648,
      });
    assert.equal(badCatProj.status, 422);

    // Prisma error P2003, P2000, P2023 ditangani aman tanpa membocorkan meta tabel/kolom
    const p2003Err = new Error('Foreign key constraint failed on table `Project`');
    p2003Err.code = 'P2003';
    mockPrisma.setDeleteError(p2003Err);
    const fkRes = await request(app)
      .delete('/api/admin/categories/1')
      .set('Cookie', cookie)
      .set('X-CSRF-Token', csrfToken);
    assert.equal(fkRes.status, 409);
    assert.equal(fkRes.body.error.code, 'REFERENCE_CONSTRAINT');
    assert.equal(JSON.stringify(fkRes.body).includes('Project'), false);

    const p2000Err = new Error('Value too long for column `name`');
    p2000Err.code = 'P2000';
    mockPrisma.setDeleteError(p2000Err);
    const lenRes = await request(app)
      .delete('/api/admin/categories/1')
      .set('Cookie', cookie)
      .set('X-CSRF-Token', csrfToken);
    assert.equal(lenRes.status, 422);
    assert.equal(lenRes.body.error.code, 'VALIDATION_ERROR');

    const p2023Err = new Error('Inconsistent column data');
    p2023Err.code = 'P2023';
    mockPrisma.setDeleteError(p2023Err);
    const colRes = await request(app)
      .delete('/api/admin/categories/1')
      .set('Cookie', cookie)
      .set('X-CSRF-Token', csrfToken);
    assert.equal(colRes.status, 400);
    assert.equal(colRes.body.error.code, 'INVALID_PARAMETER');
  });

  it('SEC-010: ipHash kontak memakai keyed HMAC-SHA256, bukan SHA-256 mentah', async () => {
    const app = createApp({
      prismaClient: mockPrisma,
      config: createSecConfig({ IP_HASH_SECRET: 'dedicated-contact-ip-hmac-secret-key' }),
    });

    const res = await request(app)
      .post('/api/contact')
      .set('Content-Type', 'application/json')
      .send({
        name: 'Citra Dewi',
        email: 'citra@example.com',
        phone: '081234567890',
        subject: 'konsultasi',
        message: 'Halo, ingin berkonsultasi mengenai arsitektur REST API.',
        agreeTerms: true,
      });

    assert.equal(res.status, 201);
    assert.equal(mockPrisma.savedMessages.length, 1);
    const storedIpHash = mockPrisma.savedMessages[0].ipHash;
    assert.match(storedIpHash, /^[0-9a-f]{64}$/);
    const rawSha256 = crypto.createHash('sha256').update('::ffff:127.0.0.1').digest('hex');
    const rawSha256V4 = crypto.createHash('sha256').update('127.0.0.1').digest('hex');
    assert.notEqual(storedIpHash, rawSha256);
    assert.notEqual(storedIpHash, rawSha256V4);
  });

  it('SEC-011: scrypt N=32768 kompatibel mundur & batas panjang password konsisten', async () => {
    const newHash = await hashPassword('MySecurePass#2026');
    assert.match(newHash, /^scrypt\$32768\$8\$1\$/);
    assert.equal(await verifyPassword('MySecurePass#2026', newHash), true);
    assert.equal(await verifyPassword('WrongPass', newHash), false);

    // Backward compatibility dengan hash N=16384 lama
    const salt = crypto.randomBytes(16);
    const derivedLegacy = crypto.scryptSync('LegacyPass#123', salt, 64, {
      N: 16384,
      r: 8,
      p: 1,
      maxmem: 64 * 1024 * 1024,
    });
    const legacyHash = `scrypt$16384$8$1$${salt.toString('hex')}$${derivedLegacy.toString('hex')}`;
    assert.equal(await verifyPassword('LegacyPass#123', legacyHash), true);

    // Tolak password melebihi 128 karakter (anti CPU DoS)
    await assert.rejects(() => hashPassword('A'.repeat(129)));
    assert.equal(await verifyPassword('A'.repeat(129), newHash), false);
    assert.throws(() => validateAdminCredentials({ username: 'admin', password: 'A'.repeat(129) }));
    assert.throws(() => validateAdminCredentials({ username: 'admin', password: 'short' }));
  });

  it('SEC-012: requireJson ketat & parseCookies tahan prototype pollution dan duplikat', async () => {
    const app = createApp({ prismaClient: mockPrisma, config: createSecConfig() });

    const spoofedMediaType = await request(app)
      .post('/api/contact')
      .set('Content-Type', 'text/plain; charset=application/json')
      .send('{"name":"test"}');
    assert.equal(spoofedMediaType.status, 415);

    const evilSubtype = await request(app)
      .post('/api/contact')
      .set('Content-Type', 'application/json-evil')
      .send('{"name":"test"}');
    assert.equal(evilSubtype.status, 415);

    const parsed = parseCookies(
      '__proto__=polluted; constructor=bad; prototype=bad; fp_cms_session=first_tok; fp_cms_session=second_tok'
    );
    assert.equal(Object.getPrototypeOf(parsed), null);
    assert.equal(parsed.__proto__, undefined);
    assert.equal(parsed.constructor, undefined);
    assert.equal(parsed.prototype, undefined);
    assert.equal(parsed.fp_cms_session, 'first_tok');
  });
});
