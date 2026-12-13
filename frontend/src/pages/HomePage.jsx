import { useEffect, useState } from 'react';
import { Button, Col, Container, Row } from 'react-bootstrap';
import Layout from '../components/layout/Layout';
import HeroSection from '../components/home/HeroSection';
import HighlightCarousel from '../components/home/HighlightCarousel';
import FocusGrid from '../components/home/FocusGrid';
import SectionHeader from '../components/layout/SectionHeader';
import { Reveal } from '../components/motion/MotionPrimitives';
import { fetchProjects } from '../lib/api';
import {
  fallbackCategories,
  fallbackProjects,
  normalizeProjectMedia,
} from '../data/fallbackProjects';
import { useSiteContent } from '../lib/SiteContentContext';

export default function HomePage() {
  const { profile, skillGroups, experienceTimeline } = useSiteContent();
  const [allProjects, setAllProjects] = useState(fallbackProjects);
  const [featuredProjects, setFeaturedProjects] = useState(
    fallbackProjects.filter((p) => p.featured)
  );
  const [totalProjects, setTotalProjects] = useState(fallbackProjects.length);
  const [offlineNotice, setOfflineNotice] = useState(false);

  useEffect(() => {
    let active = true;

    async function loadProjects() {
      try {
        const res = await fetchProjects({ limit: 50 });
        if (!active) return;
        if (Array.isArray(res.data) && res.data.length > 0) {
          const normalized = res.data.map(normalizeProjectMedia);
          setAllProjects(normalized);
          const featured = normalized.filter((p) => p.featured);
          if (featured.length > 0) setFeaturedProjects(featured);
          const allCount = (res.meta?.categories || []).reduce((acc, c) => acc + (c.count || 0), 0);
          setTotalProjects(allCount > 0 ? allCount : normalized.length);
        }
        setOfflineNotice(false);
      } catch {
        if (!active) return;
        setOfflineNotice(true);
      }
    }

    loadProjects();
    return () => {
      active = false;
    };
  }, []);

  const archiveProjects = allProjects.filter((p) => !p.featured).slice(0, 6);
  const coreStack = [];
  for (const group of skillGroups) {
    for (const item of group.items || []) {
      if (!coreStack.includes(item.name)) coreStack.push(item.name);
      if (coreStack.length >= 10) break;
    }
    if (coreStack.length >= 10) break;
  }

  return (
    <Layout activePage="home">
      <HeroSection
        totalProjects={totalProjects}
        totalCategories={fallbackCategories.length || 4}
        allProjects={allProjects}
      />

      <HighlightCarousel
        projects={featuredProjects}
        totalProjects={totalProjects}
        statusNote={offlineNotice ? `Arsip lokal · ${totalProjects} repo` : null}
      />

      <FocusGrid />

      <section className="fp-section fp-section-subtle" aria-labelledby="archive-heading">
        <Container>
          <SectionHeader
            index="03"
            eyebrow="Indeks & Rekam Jejak"
            title="Arsip Karya & Kolaborasi"
            headingId="archive-heading"
            lead="Utilitas CLI, aplikasi kriptografi ringan, dan praktikum Java terstruktur, berdampingan dengan keterlibatan komunitas."
          />

          <Row className="g-4 align-items-stretch">
            <Col lg={7}>
              <Reveal className="h-100">
                <div className="fp-card h-100 d-flex flex-column overflow-hidden">
                  <div className="p-4 border-bottom d-flex flex-wrap align-items-center justify-content-between gap-2">
                    <div>
                      <h3 className="h6 mb-1">Indeks Repositori</h3>
                      <p className="small fp-text-muted mb-0">
                        Klik baris mana saja untuk membuka pratinjau dan rincian proyek.
                      </p>
                    </div>
                    <a
                      href="portofolio.html"
                      className="fp-arrow-link small fw-semibold text-decoration-none"
                    >
                      <span>Semua {totalProjects} karya</span>
                      <i className="bi bi-arrow-right" aria-hidden="true" />
                    </a>
                  </div>

                  <div className="fp-archive-list flex-grow-1">
                    {archiveProjects.map((project, idx) => (
                      <a
                        key={project.slug}
                        href={`portofolio.html?project=${encodeURIComponent(project.slug)}`}
                        className="fp-archive-row"
                      >
                        <div className="d-flex align-items-center gap-3 min-w-0">
                          <span className="fp-mono fp-text-muted flex-shrink-0">
                            {String(idx + 1).padStart(2, '0')}
                          </span>
                          <div className="min-w-0">
                            <div className="fw-semibold text-truncate">{project.title}</div>
                            <div className="small fp-text-muted text-truncate">
                              {project.category?.name}
                            </div>
                          </div>
                        </div>

                        <div className="d-flex align-items-center gap-3 flex-shrink-0">
                          <span className="fp-mono small fp-text-muted d-none d-sm-inline">
                            {(project.techStack || []).slice(0, 2).join(' · ')}
                          </span>
                          <span className="fp-mono small fp-text-muted">{project.year}</span>
                          <i className="bi bi-arrow-up-right" aria-hidden="true" />
                        </div>
                      </a>
                    ))}
                  </div>
                </div>
              </Reveal>
            </Col>

            <Col lg={5}>
              <div className="d-flex flex-column gap-4 h-100">
                <Reveal delay={0.05}>
                  <div className="fp-card p-4">
                    <div className="d-flex align-items-baseline justify-content-between gap-2 mb-3">
                      <h3 className="h6 mb-0">Pelatihan &amp; Kolaborasi</h3>
                      <a
                        href="about.html"
                        className="fp-arrow-link small fw-semibold text-decoration-none"
                      >
                        <span>Profil lengkap</span>
                        <i className="bi bi-arrow-right" aria-hidden="true" />
                      </a>
                    </div>

                    <div className="fp-ledger-list">
                      {experienceTimeline.slice(0, 3).map((exp) => (
                        <div key={exp.title} className="fp-ledger-item">
                          <div className="fp-mono small fp-text-muted">{exp.period}</div>
                          <div>
                            <div className="small fp-text-muted mb-1">{exp.organization}</div>
                            <div className="fw-semibold small">{exp.title}</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </Reveal>

                <Reveal delay={0.09} className="flex-grow-1">
                  <div className="fp-card p-4 h-100 d-flex flex-column justify-content-between">
                    <div>
                      <div className="d-flex align-items-baseline justify-content-between gap-2 mb-3">
                        <h3 className="h6 mb-0">Ekosistem Teknologi</h3>
                        <a
                          href="about.html"
                          className="fp-arrow-link small fw-semibold text-decoration-none"
                        >
                          <span>Keahlian</span>
                          <i className="bi bi-arrow-right" aria-hidden="true" />
                        </a>
                      </div>
                      <div className="d-flex flex-wrap gap-2">
                        {coreStack.map((tech) => (
                          <span key={tech} className="fp-badge-stack fp-mono">
                            {tech}
                          </span>
                        ))}
                      </div>
                    </div>
                    <p className="small fp-text-muted mt-3 mb-0">
                      Dipakai langsung pada proyek kolaborasi, REST API produksi, dan utilitas CLI
                      di {profile.campus}.
                    </p>
                  </div>
                </Reveal>
              </div>
            </Col>
          </Row>
        </Container>
      </section>

      <section className="fp-section" aria-labelledby="cta-heading">
        <Container>
          <Reveal>
            <div className="fp-cta-band p-4 p-md-5 d-flex flex-column flex-lg-row align-items-lg-center justify-content-between gap-4">
              <div>
                <div className="d-flex flex-wrap align-items-center gap-2 mb-2">
                  <span className="fp-section-eyebrow">Kolaborasi &amp; Peluang</span>
                  <span className="fp-badge-category fp-mono">{profile.email}</span>
                </div>
                <h2 id="cta-heading" className="fp-heading-md mb-2">
                  Tertarik berdiskusi atau membangun sesuatu bersama?
                </h2>
                <p className="fp-text-muted mb-0">
                  Terbuka untuk kolaborasi aplikasi web React, pengembangan backend Node.js/MySQL,
                  serta peluang belajar dan magang rekayasa perangkat lunak.
                </p>
              </div>
              <div className="d-flex flex-wrap gap-2 flex-shrink-0">
                <Button href="portofolio.html" variant="outline-secondary">
                  Lihat Katalog
                </Button>
                <Button href="kontak.html" variant="primary">
                  <span>Kirim Pesan</span>
                  <i className="bi bi-send" aria-hidden="true" />
                </Button>
              </div>
            </div>
          </Reveal>
        </Container>
      </section>
    </Layout>
  );
}
