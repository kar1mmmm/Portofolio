import { describe, it, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import { createApp } from '../src/app.js';

const sampleCategories = [
  { slug: 'backend-keamanan', name: 'Backend & Keamanan', _count: { projects: 2 } },
  { slug: 'web-app', name: 'Web Application', _count: { projects: 1 } },
];

const sampleProjects = [
  {
    id: 1,
    slug: 'nexuscore',
    title: 'NexusCore API',
    shortDescription: 'RESTful API modular Node.js, Express 5, MySQL, bcrypt.',
    fullDescription: 'Detail lengkap NexusCore API.',
    role: 'Backend Developer',
    year: 2026,
    featured: true,
    repoUrl: 'https://github.com/kar1mmmm/NexusCore',
    liveUrl: null,
    thumbnailUrl: '/images/projects/nexuscore.svg',
    thumbnailAlt: 'NexusCore API',
    techStack: ['Node.js', 'Express 5', 'MySQL'],
    highlights: ['Modular', 'bcrypt'],
    category: { slug: 'backend-keamanan', name: 'Backend & Keamanan' },
    images: [{ id: 1, url: '/images/projects/nexuscore.svg', alt: 'NexusCore', caption: null, sortOrder: 1 }],
  },
  {
    id: 2,
    slug: 'resep-kuliner',
    title: 'ResepKuliner',
    shortDescription: 'Aplikasi web katalog resep masakan React + Bootstrap 5.',
    fullDescription: 'Detail lengkap ResepKuliner.',
    role: 'Frontend Developer',
    year: 2026,
    featured: true,
    repoUrl: 'https://github.com/kar1mmmm/resep-kuliner',
    liveUrl: 'https://resep-kuliner-eight.vercel.app',
    thumbnailUrl: '/images/projects/resep-kuliner.svg',
    thumbnailAlt: 'ResepKuliner',
    techStack: ['React', 'Bootstrap 5'],
    highlights: ['Capstone UKM Neo Telemetri'],
    category: { slug: 'web-app', name: 'Web Application' },
    images: [],
  },
];

function createMockPrisma() {
  const savedMessages = [];
  return {
    savedMessages,
    category: {
      async count() {
        return sampleCategories.length;
      },
      async findMany() {
        return sampleCategories;
      },
    },
    project: {
      async findMany({ where = {}, skip = 0, take = 20 }) {
        let filtered = [...sampleProjects];
        if (where.category?.slug) {
          filtered = filtered.filter((p) => p.category.slug === where.category.slug);
        }
        if (typeof where.featured === 'boolean') {
          filtered = filtered.filter((p) => p.featured === where.featured);
        }
        return filtered.slice(skip, skip + take);
      },
      async count({ where = {} }) {
        let filtered = [...sampleProjects];
        if (where.category?.slug) {
          filtered = filtered.filter((p) => p.category.slug === where.category.slug);
        }
        if (typeof where.featured === 'boolean') {
          filtered = filtered.filter((p) => p.featured === where.featured);
        }
        return filtered.length;
      },
      async findUnique({ where }) {
        return sampleProjects.find((p) => p.slug === where.slug) ?? null;
      },
    },
    contactMessage: {
      async create({ data }) {
        const record = { id: savedMessages.length + 1, ...data, createdAt: new Date() };
        savedMessages.push(record);
        return { id: record.id, createdAt: record.createdAt };
      },
    },
  };
}

function createTestConfig(overrides = {}) {
  return {
    NODE_ENV: 'test',
    PORT: 4000,
    TRUST_PROXY: 0,
    corsOriginsList: ['http://localhost:5173'],
    RATE_LIMIT_WINDOW_MS: 60000,
    RATE_LIMIT_MAX: 100,
    CONTACT_RATE_LIMIT_WINDOW_MS: 60000,
    CONTACT_RATE_LIMIT_MAX: 3,
    JWT_SECRET: 'test-jwt-secret-key-minimum-32-characters-long',
    AUTH_RATE_LIMIT_WINDOW_MS: 60000,
    AUTH_RATE_LIMIT_MAX: 5,
    SESSION_TTL_SECONDS: 7200,
    ...overrides,
  };
}

describe('Portfolio API — Keamanan & Fungsionalitas', () => {
  let mockPrisma;
  let app;

  beforeEach(() => {
    process.env.NODE_ENV = 'test';
    mockPrisma = createMockPrisma();
    app = createApp({ prismaClient: mockPrisma, config: createTestConfig() });
  });

  it('GET /api/health mengembalikan status ok dan header keamanan helmet tanpa x-powered-by', async () => {
    const res = await request(app).get('/api/health');
    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
    assert.equal(res.body.data.status, 'ok');
    assert.equal(res.headers['x-powered-by'], undefined);
    assert.ok(res.headers['x-content-type-options']);
  });

  it('GET /api/projects mengembalikan daftar proyek dan metadata kategori', async () => {
    const res = await request(app).get('/api/projects?category=backend-keamanan&limit=10');
    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
    assert.equal(res.body.data.length, 1);
    assert.equal(res.body.data[0].slug, 'nexuscore');
    assert.equal(res.body.meta.categories.length, 2);
  });

  it('GET /api/projects menolak field query tak dikenal (strict) dan limit > 50', async () => {
    const resUnknown = await request(app).get('/api/projects?unknownField=1');
    assert.equal(resUnknown.status, 422);
    assert.equal(resUnknown.body.error.code, 'VALIDATION_ERROR');

    const resLimit = await request(app).get('/api/projects?limit=999');
    assert.equal(resLimit.status, 422);
  });

  it('GET /api/projects/:slug menangani detail valid, 404, dan menolak pola SQLi', async () => {
    const ok = await request(app).get('/api/projects/nexuscore');
    assert.equal(ok.status, 200);
    assert.equal(ok.body.data.title, 'NexusCore API');

    const notFound = await request(app).get('/api/projects/tidak-ada');
    assert.equal(notFound.status, 404);
    assert.equal(notFound.body.error.code, 'NOT_FOUND');

    const sqli = await request(app).get("/api/projects/'%20OR%201=1%20--");
    assert.equal(sqli.status, 422);
    assert.equal(sqli.body.error.code, 'VALIDATION_ERROR');
  });

  it('POST /api/contact menyimpan pesan valid dan menolak field asing/validasi gagal', async () => {
    const validPayload = {
      name: 'Budi Santoso',
      email: 'budi@example.com',
      phone: '+62 812-3456-7890',
      subject: 'kolaborasi',
      message: 'Halo Abdul Karim, saya tertarik berdiskusi tentang proyek backend.',
      agreeTerms: true,
      website: '',
    };

    const res = await request(app)
      .post('/api/contact')
      .set('Content-Type', 'application/json')
      .send(validPayload);

    assert.equal(res.status, 201);
    assert.equal(res.body.success, true);
    assert.equal(mockPrisma.savedMessages.length, 1);

    // Tolak field asing (.strict())
    const extraField = await request(app)
      .post('/api/contact')
      .set('Content-Type', 'application/json')
      .send({ ...validPayload, isAdmin: true });
    assert.equal(extraField.status, 422);

    // Tolak Content-Type selain application/json
    const badType = await request(app)
      .post('/api/contact')
      .set('Content-Type', 'text/plain')
      .send('hello');
    assert.equal(badType.status, 415);
  });

  it('POST /api/contact memfilter honeypot tanpa menyimpan ke database', async () => {
    const botPayload = {
      name: 'Spam Bot',
      email: 'bot@example.com',
      phone: '08123456789',
      subject: 'lainnya',
      message: 'Kunjungi tautan spam promosi otomatis ini sekarang.',
      agreeTerms: true,
      website: 'https://spam-bot.invalid',
    };

    const res = await request(app)
      .post('/api/contact')
      .set('Content-Type', 'application/json')
      .send(botPayload);

    assert.equal(res.status, 201);
    assert.equal(res.body.success, true);
    assert.equal(mockPrisma.savedMessages.length, 0);
  });

  it('POST /api/contact menerapkan rate limit ketat dan tidak crash pada payload XSS', async () => {
    const xssPayload = {
      name: '<script>alert(1)</script>',
      email: 'tester@example.com',
      phone: '081234567890',
      subject: 'konsultasi',
      message: 'Menguji ketahanan server terhadap input <img src=x onerror=alert(1)> secara aman.',
      agreeTerms: true,
    };

    for (let i = 0; i < 3; i += 1) {
      const r = await request(app).post('/api/contact').send(xssPayload);
      assert.equal(r.status, 201);
    }

    const limited = await request(app).post('/api/contact').send(xssPayload);
    assert.equal(limited.status, 429);
    assert.equal(limited.body.error.code, 'RATE_LIMITED');
  });

  it('Menolak origin CORS yang tidak ada di allowlist', async () => {
    const res = await request(app)
      .get('/api/health')
      .set('Origin', 'https://evil-site.example');
    assert.equal(res.status, 403);
    assert.equal(res.body.error.code, 'CORS_FORBIDDEN');
  });
});
