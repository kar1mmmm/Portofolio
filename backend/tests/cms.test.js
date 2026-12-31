import { describe, it, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import { createApp } from '../src/app.js';
import { hashPassword } from '../src/utils/password.js';
import { defaultSiteContent } from '../src/data/defaultSiteContent.js';

function createCmsMockPrisma(adminPasswordHash) {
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
      shortDescription: 'RESTful API modular Node.js, Express 5, MySQL.',
      fullDescription: 'Detail lengkap NexusCore API.',
      role: 'Backend Developer',
      year: 2026,
      featured: true,
      sortOrder: 1,
      repoUrl: 'https://github.com/kar1mmmm/NexusCore',
      liveUrl: null,
      thumbnailUrl: '/images/projects/nexuscore.svg',
      thumbnailAlt: 'NexusCore API',
      techStack: ['Node.js', 'Express 5'],
      highlights: ['Modular architecture'],
      categoryId: 1,
      createdAt: new Date(),
      updatedAt: new Date(),
    },
  ];

  const projectImages = [
    {
      id: 1,
      projectId: 1,
      url: '/images/projects/nexuscore.svg',
      alt: 'NexusCore',
      caption: null,
      sortOrder: 1,
    },
  ];

  const sections = [];
  const messages = [
    {
      id: 1,
      name: 'Pengirim Satu',
      email: 'pengirim@example.com',
      phone: '081234567890',
      subject: 'kolaborasi',
      message: 'Halo, mari berkolaborasi pada proyek open source.',
      ipHash: 'sensitive-sha256-hash-should-never-leak',
      isRead: false,
      createdAt: new Date(),
    },
  ];

  let nextCatId = 2;
  let nextProjId = 2;
  let nextImgId = 2;

  function hydrateProject(p) {
    const cat = categories.find((c) => c.id === p.categoryId);
    const imgs = projectImages
      .filter((img) => img.projectId === p.id)
      .sort((a, b) => a.sortOrder - b.sortOrder);
    return {
      ...p,
      category: cat ? { id: cat.id, slug: cat.slug, name: cat.name } : null,
      images: imgs,
    };
  }

  const db = {
    async $transaction(fn) {
      return fn(db);
    },
    adminUser: {
      async findUnique({ where }) {
        return admins.find((a) => a.username === where.username) ?? null;
      },
    },
    siteSection: {
      async findMany({ orderBy, take } = {}) {
        let rows = [...sections];
        if (orderBy?.updatedAt === 'desc') {
          rows.sort((a, b) => b.updatedAt - a.updatedAt);
        }
        if (typeof take === 'number') {
          rows = rows.slice(0, take);
        }
        return rows;
      },
      async upsert({ where, update, create }) {
        const idx = sections.findIndex((s) => s.key === where.key);
        if (idx >= 0) {
          sections[idx] = {
            ...sections[idx],
            data: update.data ?? sections[idx].data,
            updatedAt: new Date(),
          };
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
    category: {
      async count() {
        return categories.length;
      },
      async findMany() {
        return categories.map((cat) => ({
          ...cat,
          _count: {
            projects: projects.filter((p) => p.categoryId === cat.id).length,
          },
        }));
      },
      async findUnique({ where }) {
        const cat =
          where.id !== undefined
            ? categories.find((c) => c.id === where.id)
            : categories.find((c) => c.slug === where.slug);
        if (!cat) return null;
        return {
          ...cat,
          _count: {
            projects: projects.filter((p) => p.categoryId === cat.id).length,
          },
        };
      },
      async create({ data }) {
        if (categories.some((c) => c.slug === data.slug)) {
          const err = new Error('Unique constraint failed');
          err.code = 'P2002';
          throw err;
        }
        const created = {
          id: nextCatId++,
          ...data,
          createdAt: new Date(),
          updatedAt: new Date(),
        };
        categories.push(created);
        return created;
      },
      async update({ where, data }) {
        const idx = categories.findIndex((c) => c.id === where.id);
        if (idx < 0) return null;
        categories[idx] = { ...categories[idx], ...data, updatedAt: new Date() };
        return {
          ...categories[idx],
          _count: {
            projects: projects.filter((p) => p.categoryId === categories[idx].id).length,
          },
        };
      },
      async delete({ where }) {
        const idx = categories.findIndex((c) => c.id === where.id);
        if (idx >= 0) categories.splice(idx, 1);
      },
    },
    project: {
      async count({ where = {} } = {}) {
        return projects.filter((p) => !where.category || p.categoryId === where.categoryId).length;
      },
      async findMany() {
        return projects.map(hydrateProject);
      },
      async findUnique({ where }) {
        const p =
          where.id !== undefined
            ? projects.find((item) => item.id === where.id)
            : projects.find((item) => item.slug === where.slug);
        return p ? hydrateProject(p) : null;
      },
      async create({ data }) {
        if (projects.some((p) => p.slug === data.slug)) {
          const err = new Error('Unique constraint failed');
          err.code = 'P2002';
          throw err;
        }
        const created = {
          id: nextProjId++,
          ...data,
          createdAt: new Date(),
          updatedAt: new Date(),
        };
        projects.push(created);
        return created;
      },
      async update({ where, data }) {
        const idx = projects.findIndex((p) => p.id === where.id);
        if (idx < 0) return null;
        projects[idx] = { ...projects[idx], ...data, updatedAt: new Date() };
        return projects[idx];
      },
      async delete({ where }) {
        const idx = projects.findIndex((p) => p.id === where.id);
        if (idx >= 0) projects.splice(idx, 1);
      },
    },
    projectImage: {
      async deleteMany({ where }) {
        for (let i = projectImages.length - 1; i >= 0; i -= 1) {
          if (projectImages[i].projectId === where.projectId) {
            projectImages.splice(i, 1);
          }
        }
      },
      async createMany({ data }) {
        for (const item of data) {
          projectImages.push({ id: nextImgId++, ...item });
        }
      },
    },
    contactMessage: {
      async count({ where = {} } = {}) {
        return messages.filter((m) =>
          typeof where.isRead === 'boolean' ? m.isRead === where.isRead : true
        ).length;
      },
      async findMany({ where = {}, skip = 0, take = 20 }) {
        const filtered = messages.filter((m) =>
          typeof where.isRead === 'boolean' ? m.isRead === where.isRead : true
        );
        return filtered.slice(skip, skip + take).map((m) => ({
          id: m.id,
          name: m.name,
          email: m.email,
          phone: m.phone,
          subject: m.subject,
          message: m.message,
          isRead: m.isRead,
          createdAt: m.createdAt,
        }));
      },
      async findUnique({ where }) {
        return messages.find((m) => m.id === where.id) ?? null;
      },
      async update({ where, data }) {
        const idx = messages.findIndex((m) => m.id === where.id);
        if (idx < 0) return null;
        messages[idx] = { ...messages[idx], ...data };
        const m = messages[idx];
        return {
          id: m.id,
          name: m.name,
          email: m.email,
          phone: m.phone,
          subject: m.subject,
          message: m.message,
          isRead: m.isRead,
          createdAt: m.createdAt,
        };
      },
      async delete({ where }) {
        const idx = messages.findIndex((m) => m.id === where.id);
        if (idx >= 0) messages.splice(idx, 1);
      },
    },
  };

  return db;
}

function createCmsTestConfig(overrides = {}) {
  return {
    NODE_ENV: 'test',
    PORT: 4000,
    TRUST_PROXY: 0,
    corsOriginsList: ['http://localhost:5173'],
    RATE_LIMIT_WINDOW_MS: 60000,
    RATE_LIMIT_MAX: 200,
    CONTACT_RATE_LIMIT_WINDOW_MS: 60000,
    CONTACT_RATE_LIMIT_MAX: 5,
    JWT_SECRET: 'test-cms-jwt-secret-key-at-least-32-chars',
    AUTH_RATE_LIMIT_WINDOW_MS: 60000,
    AUTH_RATE_LIMIT_MAX: 5,
    SESSION_TTL_SECONDS: 7200,
    ...overrides,
  };
}

async function loginAsAdmin(app) {
  const res = await request(app)
    .post('/api/auth/login')
    .set('Content-Type', 'application/json')
    .send({ username: 'admin', password: 'SuperSecretPassword123!' });

  assert.equal(res.status, 200);
  const setCookie = res.headers['set-cookie'];
  assert.ok(Array.isArray(setCookie) && setCookie.length > 0);
  const cookieHeader = setCookie[0].split(';')[0];
  return {
    cookie: cookieHeader,
    setCookieRaw: setCookie[0],
    csrfToken: res.body.data.csrfToken,
    user: res.body.data.user,
  };
}

describe('Custom JS CMS — Auth, RBAC/CSRF, Content & CRUD API', () => {
  let mockPrisma;
  let app;

  beforeEach(async () => {
    process.env.NODE_ENV = 'test';
    const hash = await hashPassword('SuperSecretPassword123!');
    mockPrisma = createCmsMockPrisma(hash);
    app = createApp({ prismaClient: mockPrisma, config: createCmsTestConfig() });
  });

  it('GET /api/content mengembalikan 7 seksi konten default ketika database kosong', async () => {
    const res = await request(app).get('/api/content');
    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
    assert.equal(res.body.data.profile.fullName, defaultSiteContent.profile.fullName);
    assert.equal(res.body.data.focusAreas.length, defaultSiteContent.focusAreas.length);
    assert.ok(Array.isArray(res.body.data.skillGroups));
    assert.deepEqual(res.body.data.practicumReports, []);
    assert.equal(JSON.stringify(res.body.data).includes(String.fromCharCode(0x2014)), false);
  });

  it('Sanitasi em-dash: GET /api/content dan GET /api/projects membersihkan simbol em-dash dari DB lama', async () => {
    const emDash = String.fromCharCode(0x2014);
    await mockPrisma.siteSection.upsert({
      where: { key: 'profile' },
      update: {
        data: {
          ...defaultSiteContent.profile,
          campus: `S1 Informatika ${emDash} Universitas Andalas`,
          missions: [
            `Menerapkan prinsip keamanan aplikasi secara disiplin ${emDash} mulai dari validasi input.`,
          ],
        },
      },
      create: {
        key: 'profile',
        data: {
          ...defaultSiteContent.profile,
          campus: `S1 Informatika ${emDash} Universitas Andalas`,
          missions: [
            `Menerapkan prinsip keamanan aplikasi secara disiplin ${emDash} mulai dari validasi input.`,
          ],
        },
      },
    });
    await mockPrisma.siteSection.upsert({
      where: { key: 'experienceTimeline' },
      update: {
        data: [
          {
            period: '2026',
            organization: `UKM Neo Telemetri ${emDash} Universitas Andalas`,
            title: `Kontributor Utama Frontend ${emDash} CoralLink Web Platform`,
            details: `Kalimat kustom ${emDash} tanpa em-dash setelah dibersihkan.`,
          },
        ],
      },
      create: {
        key: 'experienceTimeline',
        data: [
          {
            period: '2026',
            organization: `UKM Neo Telemetri ${emDash} Universitas Andalas`,
            title: `Kontributor Utama Frontend ${emDash} CoralLink Web Platform`,
            details: `Kalimat kustom ${emDash} tanpa em-dash setelah dibersihkan.`,
          },
        ],
      },
    });

    await mockPrisma.project.create({
      data: {
        slug: 'corallink-legacy',
        title: `Proyek Frontend ${emDash} Metro Institute S2`,
        shortDescription: `Ringkasan proyek (SDG 14 ${emDash} Life Below Water).`,
        fullDescription: `Deskripsi lengkap (SDG 14 ${emDash} Life Below Water) ${emDash} catatan tambahan.`,
        role: 'Kontributor Utama',
        year: 2026,
        featured: true,
        sortOrder: 2,
        repoUrl: 'https://github.com/kar1mmmm/corallink',
        liveUrl: null,
        thumbnailUrl: '/images/projects/corallink.webp',
        thumbnailAlt: 'CoralLink',
        techStack: ['React'],
        highlights: [`Poin pertama ${emDash} detail`],
        categoryId: 1,
      },
    });

    const contentRes = await request(app).get('/api/content');
    assert.equal(contentRes.status, 200);
    assert.equal(JSON.stringify(contentRes.body.data).includes(emDash), false);
    assert.equal(contentRes.body.data.profile.campus, 'S1 Informatika, Universitas Andalas');
    assert.equal(
      contentRes.body.data.profile.missions[0],
      'Menerapkan prinsip keamanan aplikasi secara disiplin, mulai dari validasi input.'
    );
    assert.equal(
      contentRes.body.data.experienceTimeline[0].organization,
      'UKM Neo Telemetri Universitas Andalas'
    );
    assert.equal(
      contentRes.body.data.experienceTimeline[0].title,
      'Kontributor Utama Frontend pada CoralLink Web Platform'
    );
    assert.equal(
      contentRes.body.data.experienceTimeline[0].details,
      'Kalimat kustom, tanpa em-dash setelah dibersihkan.'
    );

    const listRes = await request(app).get('/api/projects');
    assert.equal(listRes.status, 200);
    assert.equal(JSON.stringify(listRes.body.data).includes(emDash), false);

    const detailRes = await request(app).get('/api/projects/corallink-legacy');
    assert.equal(detailRes.status, 200);
    assert.equal(JSON.stringify(detailRes.body.data).includes(emDash), false);
    assert.equal(detailRes.body.data.title, 'Proyek Frontend Metro Institute S2');
    assert.equal(
      detailRes.body.data.fullDescription,
      'Deskripsi lengkap (SDG 14: Life Below Water), catatan tambahan.'
    );
  });

  it('Autentikasi admin: login sukses dengan cookie HttpOnly, tolak kredensial salah, dan rate limit', async () => {
    const bad = await request(app)
      .post('/api/auth/login')
      .send({ username: 'admin', password: 'WrongPassword' });
    assert.equal(bad.status, 401);
    assert.equal(bad.body.error.code, 'INVALID_CREDENTIALS');

    const { cookie, setCookieRaw, csrfToken, user } = await loginAsAdmin(app);
    assert.equal(user.username, 'admin');
    assert.ok(csrfToken.length >= 32);
    assert.match(setCookieRaw, /HttpOnly/i);
    assert.match(setCookieRaw, /SameSite=Lax/i);

    const meRes = await request(app).get('/api/auth/me').set('Cookie', cookie);
    assert.equal(meRes.status, 200);
    assert.equal(meRes.body.data.user.username, 'admin');

    const noCookie = await request(app).get('/api/auth/me');
    assert.equal(noCookie.status, 401);

    // Uji rate limit login ketat
    const limitedApp = createApp({
      prismaClient: mockPrisma,
      config: createCmsTestConfig({ AUTH_RATE_LIMIT_MAX: 2 }),
    });
    await request(limitedApp).post('/api/auth/login').send({ username: 'admin', password: 'x' });
    await request(limitedApp).post('/api/auth/login').send({ username: 'admin', password: 'x' });
    const blocked = await request(limitedApp)
      .post('/api/auth/login')
      .send({ username: 'admin', password: 'x' });
    assert.equal(blocked.status, 429);
    assert.equal(blocked.body.error.code, 'RATE_LIMITED');
  });

  it('Menolak akses admin tanpa sesi (401) dan menolak mutasi tanpa X-CSRF-Token (403)', async () => {
    const unauth = await request(app).get('/api/admin/stats');
    assert.equal(unauth.status, 401);

    const { cookie, csrfToken } = await loginAsAdmin(app);

    const statsOk = await request(app).get('/api/admin/stats').set('Cookie', cookie);
    assert.equal(statsOk.status, 200);
    assert.equal(statsOk.body.data.projectsCount, 1);
    assert.equal(statsOk.body.data.unreadMessages, 1);

    const noCsrf = await request(app)
      .post('/api/admin/categories')
      .set('Cookie', cookie)
      .send({ slug: 'mobile-app', name: 'Mobile App', sortOrder: 2 });
    assert.equal(noCsrf.status, 403);
    assert.equal(noCsrf.body.error.code, 'CSRF_INVALID');

    const wrongCsrf = await request(app)
      .post('/api/admin/categories')
      .set('Cookie', cookie)
      .set('X-CSRF-Token', 'invalid-token')
      .send({ slug: 'mobile-app', name: 'Mobile App', sortOrder: 2 });
    assert.equal(wrongCsrf.status, 403);

    const logoutRes = await request(app)
      .post('/api/auth/logout')
      .set('Cookie', cookie)
      .set('X-CSRF-Token', csrfToken);
    assert.equal(logoutRes.status, 200);
  });

  it('CRUD Proyek & Kategori lengkap beserta penolakan URL berbahaya dan kategori terpakai', async () => {
    const { cookie, csrfToken } = await loginAsAdmin(app);

    // Create category
    const catCreate = await request(app)
      .post('/api/admin/categories')
      .set('Cookie', cookie)
      .set('X-CSRF-Token', csrfToken)
      .send({ slug: 'ai-tools', name: 'AI & Tooling', sortOrder: 2 });
    assert.equal(catCreate.status, 201);
    const newCatId = catCreate.body.data.id;

    // Reject deleting category #1 that is still used by project #1
    const delUsedCat = await request(app)
      .delete('/api/admin/categories/1')
      .set('Cookie', cookie)
      .set('X-CSRF-Token', csrfToken);
    assert.equal(delUsedCat.status, 409);
    assert.equal(delUsedCat.body.error.code, 'CATEGORY_IN_USE');

    // Reject dangerous javascript: URL in project creation
    const xssUrlProj = await request(app)
      .post('/api/admin/projects')
      .set('Cookie', cookie)
      .set('X-CSRF-Token', csrfToken)
      .send({
        slug: 'bad-url-proj',
        title: 'Bad URL Project',
        shortDescription: 'Testing URL allowlist validation.',
        fullDescription: 'Testing URL allowlist validation in detail.',
        role: 'Developer',
        year: 2026,
        featured: false,
        sortOrder: 5,
        repoUrl: 'javascript:alert(1)',
        liveUrl: '',
        thumbnailUrl: '/images/projects/nexuscore.svg',
        thumbnailAlt: 'Alt text',
        techStack: ['Node.js'],
        highlights: ['Security check'],
        categoryId: newCatId,
      });
    assert.equal(xssUrlProj.status, 422);

    // Create valid project
    const projCreate = await request(app)
      .post('/api/admin/projects')
      .set('Cookie', cookie)
      .set('X-CSRF-Token', csrfToken)
      .send({
        slug: 'smart-cms',
        title: 'Smart JS CMS',
        shortDescription: 'Custom JavaScript CMS built with Express and React.',
        fullDescription: 'Full description of Smart JS CMS with Prisma and MySQL.',
        role: 'Fullstack Developer',
        year: 2026,
        featured: true,
        sortOrder: 2,
        repoUrl: 'https://github.com/kar1mmmm/smart-cms',
        liveUrl: '',
        thumbnailUrl: '/images/projects/nexuscore.svg',
        thumbnailAlt: 'Smart JS CMS preview',
        techStack: ['React', 'Express 5', 'Prisma'],
        highlights: ['Zero extra dependencies', 'CSRF & HttpOnly cookie'],
        categoryId: newCatId,
        images: [
          {
            url: '/images/projects/nexuscore.svg',
            alt: 'Dashboard',
            caption: 'Admin CMS',
            sortOrder: 1,
          },
        ],
      });
    assert.equal(projCreate.status, 201);
    assert.equal(projCreate.body.data.slug, 'smart-cms');
    const createdProjId = projCreate.body.data.id;

    // Update project
    const projUpdate = await request(app)
      .put(`/api/admin/projects/${createdProjId}`)
      .set('Cookie', cookie)
      .set('X-CSRF-Token', csrfToken)
      .send({
        slug: 'smart-cms',
        title: 'Smart JS CMS v2',
        shortDescription: 'Updated custom JavaScript CMS description.',
        fullDescription: 'Updated full description of Smart JS CMS.',
        role: 'Lead Developer',
        year: 2026,
        featured: false,
        sortOrder: 3,
        repoUrl: 'https://github.com/kar1mmmm/smart-cms',
        liveUrl: 'https://example.com',
        thumbnailUrl: '/images/projects/nexuscore.svg',
        thumbnailAlt: 'Smart JS CMS v2 preview',
        techStack: ['React', 'Express 5'],
        highlights: ['Updated highlight'],
        categoryId: newCatId,
        images: [],
      });
    assert.equal(projUpdate.status, 200);
    assert.equal(projUpdate.body.data.title, 'Smart JS CMS v2');
    assert.equal(projUpdate.body.data.images.length, 0);

    // Delete project and then delete empty category
    const projDel = await request(app)
      .delete(`/api/admin/projects/${createdProjId}`)
      .set('Cookie', cookie)
      .set('X-CSRF-Token', csrfToken);
    assert.equal(projDel.status, 200);

    const catDel = await request(app)
      .delete(`/api/admin/categories/${newCatId}`)
      .set('Cookie', cookie)
      .set('X-CSRF-Token', csrfToken);
    assert.equal(catDel.status, 200);
  });

  it('CMS Konten Situs memperbarui profil/skills dan menolak protokol berbahaya serta key asing', async () => {
    const { cookie, csrfToken } = await loginAsAdmin(app);

    const updatedProfile = {
      ...defaultSiteContent.profile,
      tagline: 'Tagline baru yang dikelola langsung dari Custom JS CMS.',
    };

    const putProfile = await request(app)
      .put('/api/admin/content/profile')
      .set('Cookie', cookie)
      .set('X-CSRF-Token', csrfToken)
      .send({ data: updatedProfile });
    assert.equal(putProfile.status, 200);

    const publicContent = await request(app).get('/api/content');
    assert.equal(publicContent.status, 200);
    assert.equal(
      publicContent.body.data.profile.tagline,
      'Tagline baru yang dikelola langsung dari Custom JS CMS.'
    );

    const badSocialProfile = {
      ...defaultSiteContent.profile,
      socials: [
        {
          label: 'Bad',
          handle: '@xss',
          url: 'javascript:alert(1)',
          icon: 'bi-link',
        },
      ],
    };
    const rejectedSocial = await request(app)
      .put('/api/admin/content/profile')
      .set('Cookie', cookie)
      .set('X-CSRF-Token', csrfToken)
      .send({ data: badSocialProfile });
    assert.equal(rejectedSocial.status, 422);

    const badKey = await request(app)
      .put('/api/admin/content/unknownKey')
      .set('Cookie', cookie)
      .set('X-CSRF-Token', csrfToken)
      .send({ data: {} });
    assert.equal(badKey.status, 422);

    const legacyProfile = {
      ...defaultSiteContent.profile,
      avatarUrl: '/images/profile.svg',
    };
    await mockPrisma.siteSection.upsert({
      where: { key: 'profile' },
      update: { data: legacyProfile },
      create: { key: 'profile', data: legacyProfile },
    });

    const normalizedPublicProfile = await request(app).get('/api/content');
    assert.equal(normalizedPublicProfile.status, 200);
    assert.equal(normalizedPublicProfile.body.data.profile.avatarUrl, '/images/profile.jpeg');

    const normalizedAdminProfile = await request(app).get('/api/admin/content').set('Cookie', cookie);
    assert.equal(normalizedAdminProfile.status, 200);
    assert.equal(normalizedAdminProfile.body.data.profile.avatarUrl, '/images/profile.jpeg');
  });

  it('CMS Skills: memakai format konteks proyek tanpa persentase, menolak level/tooltip, dan menormalisasi data lama', async () => {
    const { cookie, csrfToken } = await loginAsAdmin(app);

    const initialPublic = await request(app).get('/api/content');
    assert.equal(initialPublic.status, 200);
    const firstItem = initialPublic.body.data.skillGroups[0].items[0];
    assert.equal(typeof firstItem.name, 'string');
    assert.equal(typeof firstItem.label, 'string');
    assert.equal(typeof firstItem.context, 'string');
    assert.equal(firstItem.level, undefined);
    assert.equal(firstItem.tooltip, undefined);

    const legacyGroups = [
      {
        group: 'Legacy Group',
        items: [
          {
            name: 'JavaScript (ES6+)',
            level: 85,
            label: 'Fokus Utama',
            tooltip: 'Dipakai pada CoralLink dan NexusCore.',
          },
        ],
      },
    ];

    await mockPrisma.siteSection.upsert({
      where: { key: 'skillGroups' },
      update: { data: legacyGroups },
      create: { key: 'skillGroups', data: legacyGroups },
    });

    const normalizedPublic = await request(app).get('/api/content');
    assert.equal(normalizedPublic.status, 200);
    assert.deepEqual(normalizedPublic.body.data.skillGroups, [
      {
        group: 'Legacy Group',
        items: [
          {
            name: 'JavaScript (ES6+)',
            label: 'Fokus Utama',
            context: 'Dipakai pada CoralLink dan NexusCore.',
          },
        ],
      },
    ]);

    const normalizedAdmin = await request(app).get('/api/admin/content').set('Cookie', cookie);
    assert.equal(normalizedAdmin.status, 200);
    assert.deepEqual(normalizedAdmin.body.data.skillGroups, [
      {
        group: 'Legacy Group',
        items: [
          {
            name: 'JavaScript (ES6+)',
            label: 'Fokus Utama',
            context: 'Dipakai pada CoralLink dan NexusCore.',
          },
        ],
      },
    ]);

    const rejectLegacyLevel = await request(app)
      .put('/api/admin/content/skillGroups')
      .set('Cookie', cookie)
      .set('X-CSRF-Token', csrfToken)
      .send({
        data: [
          {
            group: 'Web & Backend',
            items: [
              {
                name: 'Node.js',
                level: 80,
                label: 'Aktif Dipakai',
                context: 'REST API di NexusCore.',
              },
            ],
          },
        ],
      });
    assert.equal(rejectLegacyLevel.status, 422);

    const rejectLegacyTooltip = await request(app)
      .put('/api/admin/content/skillGroups')
      .set('Cookie', cookie)
      .set('X-CSRF-Token', csrfToken)
      .send({
        data: [
          {
            group: 'Web & Backend',
            items: [
              {
                name: 'Node.js',
                label: 'Aktif Dipakai',
                tooltip: 'REST API di NexusCore.',
              },
            ],
          },
        ],
      });
    assert.equal(rejectLegacyTooltip.status, 422);

    const validPayload = [
      {
        group: 'Web & Backend',
        items: [
          {
            name: 'Node.js & Express',
            label: 'Fokus Utama',
            context: 'Membangun REST API modular di NexusCore.',
          },
        ],
      },
    ];
    const saveValid = await request(app)
      .put('/api/admin/content/skillGroups')
      .set('Cookie', cookie)
      .set('X-CSRF-Token', csrfToken)
      .send({ data: validPayload });
    assert.equal(saveValid.status, 200);
    assert.deepEqual(saveValid.body.data.data, validPayload);

    const updatedPublic = await request(app).get('/api/content');
    assert.equal(updatedPublic.status, 200);
    assert.deepEqual(updatedPublic.body.data.skillGroups, validPayload);
  });

  it('CMS Laporan Praktikum: simpan struktur bertingkat, sembunyikan draft di publik, dan tolak input berbahaya', async () => {
    const { cookie, csrfToken } = await loginAsAdmin(app);

    const payload = [
      {
        id: 'praktikum-a',
        name: 'Praktikum A — Basis Data',
        courseCode: 'IF2104',
        semester: 'Semester 4 — Genap 2026/2027',
        description: 'Laporan praktikum perancangan ERD dan SQL.',
        published: true,
        weeks: [
          {
            id: 'praktikum-a-pekan-1',
            weekNumber: 1,
            title: 'Pekan 1 — Pengenalan DDL & DML',
            date: '2027-02-15',
            fileType: 'PDF',
            fileUrl: '/reports/praktikum-a/pekan-01.pdf',
            repoUrl: 'https://github.com/kar1mmmm/prak-basdat',
            summary: 'Membuat skema tabel relasional dan query dasar.',
            published: true,
          },
          {
            id: 'praktikum-a-pekan-2',
            weekNumber: 2,
            title: 'Pekan 2 — Draft Normalisasi',
            date: '',
            fileType: 'Google Drive',
            fileUrl: '',
            repoUrl: '',
            summary: '',
            published: false,
          },
        ],
      },
      {
        id: 'praktikum-b-draft',
        name: 'Praktikum B — Jaringan Komputer',
        courseCode: '',
        semester: '',
        description: '',
        published: false,
        weeks: [],
      },
    ];

    const putRes = await request(app)
      .put('/api/admin/content/practicumReports')
      .set('Cookie', cookie)
      .set('X-CSRF-Token', csrfToken)
      .send({ data: payload });
    assert.equal(putRes.status, 200);
    assert.equal(putRes.body.data.key, 'practicumReports');
    assert.equal(putRes.body.data.data.length, 2);

    // Endpoint admin mengembalikan semua praktikum & pekan termasuk draft
    const adminContent = await request(app).get('/api/admin/content').set('Cookie', cookie);
    assert.equal(adminContent.status, 200);
    assert.equal(adminContent.body.data.practicumReports.length, 2);
    assert.equal(adminContent.body.data.practicumReports[0].weeks.length, 2);

    // Endpoint publik hanya mengembalikan praktikum & pekan berstatus published: true
    const publicContent = await request(app).get('/api/content');
    assert.equal(publicContent.status, 200);
    assert.equal(publicContent.body.data.practicumReports.length, 1);
    assert.equal(publicContent.body.data.practicumReports[0].id, 'praktikum-a');
    assert.equal(publicContent.body.data.practicumReports[0].weeks.length, 1);
    assert.equal(publicContent.body.data.practicumReports[0].weeks[0].id, 'praktikum-a-pekan-1');

    // Tolak URL berbahaya (javascript: & path traversal)
    const badFileUrl = await request(app)
      .put('/api/admin/content/practicumReports')
      .set('Cookie', cookie)
      .set('X-CSRF-Token', csrfToken)
      .send({
        data: [
          {
            ...payload[0],
            weeks: [{ ...payload[0].weeks[0], fileUrl: 'javascript:alert(1)' }],
          },
        ],
      });
    assert.equal(badFileUrl.status, 422);

    const traversalUrl = await request(app)
      .put('/api/admin/content/practicumReports')
      .set('Cookie', cookie)
      .set('X-CSRF-Token', csrfToken)
      .send({
        data: [
          {
            ...payload[0],
            weeks: [{ ...payload[0].weeks[0], fileUrl: '/reports/../../etc/passwd' }],
          },
        ],
      });
    assert.equal(traversalUrl.status, 422);

    // Tolak ID praktikum duplikat, tanggal kalender tidak valid, dan field asing (.strict())
    const dupId = await request(app)
      .put('/api/admin/content/practicumReports')
      .set('Cookie', cookie)
      .set('X-CSRF-Token', csrfToken)
      .send({
        data: [
          { ...payload[0], weeks: [] },
          { ...payload[0], name: 'Duplikat', weeks: [] },
        ],
      });
    assert.equal(dupId.status, 422);

    const invalidDate = await request(app)
      .put('/api/admin/content/practicumReports')
      .set('Cookie', cookie)
      .set('X-CSRF-Token', csrfToken)
      .send({
        data: [
          {
            ...payload[0],
            weeks: [{ ...payload[0].weeks[0], date: '2027-02-31' }],
          },
        ],
      });
    assert.equal(invalidDate.status, 422);

    const extraField = await request(app)
      .put('/api/admin/content/practicumReports')
      .set('Cookie', cookie)
      .set('X-CSRF-Token', csrfToken)
      .send({
        data: [{ ...payload[0], unexpectedField: true }],
      });
    assert.equal(extraField.status, 422);

    // Mengosongkan kembali ke [] harus tetap valid
    const resetEmpty = await request(app)
      .put('/api/admin/content/practicumReports')
      .set('Cookie', cookie)
      .set('X-CSRF-Token', csrfToken)
      .send({ data: [] });
    assert.equal(resetEmpty.status, 200);
    assert.deepEqual(resetEmpty.body.data.data, []);
  });

  it('Inbox Pesan Kontak: list aman tanpa ipHash, ubah status baca, dan hapus pesan', async () => {
    const { cookie, csrfToken } = await loginAsAdmin(app);

    const listRes = await request(app).get('/api/admin/messages').set('Cookie', cookie);
    assert.equal(listRes.status, 200);
    assert.equal(listRes.body.data.length, 1);
    assert.equal(listRes.body.data[0].ipHash, undefined);
    assert.equal(listRes.body.data[0].isRead, false);

    const patchRes = await request(app)
      .patch('/api/admin/messages/1')
      .set('Cookie', cookie)
      .set('X-CSRF-Token', csrfToken)
      .send({ isRead: true });
    assert.equal(patchRes.status, 200);
    assert.equal(patchRes.body.data.isRead, true);

    const delRes = await request(app)
      .delete('/api/admin/messages/1')
      .set('Cookie', cookie)
      .set('X-CSRF-Token', csrfToken);
    assert.equal(delRes.status, 200);
  });
});
