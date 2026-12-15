import { useEffect, useState } from 'react';
import { Button, Col, Container, Row } from 'react-bootstrap';
import Layout from '../components/layout/Layout';
import HeroSection from '../components/home/HeroSection';
import HighlightCarousel from '../components/home/HighlightCarousel';
import FocusGrid from '../components/home/FocusGrid';
import LiveCipherWorkbench from '../components/home/LiveCipherWorkbench';
import FloatingPreviewList from '../components/portfolio/FloatingPreviewList';
import SectionHeader from '../components/layout/SectionHeader';
import { fetchProjects } from '../lib/api';
import {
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

  const archiveProjects = allProjects.filter((p) => !p.featured).slice(0, 7);

  return (
    <Layout activePage="home">
      <HeroSection
        totalProjects={totalProjects}
        allProjects={allProjects}
      />

      <HighlightCarousel
        projects={featuredProjects}
        totalProjects={totalProjects}
        statusNote={offlineNotice ? `Arsip lokal · ${totalProjects} repo` : null}
      />

      <FocusGrid />

      <LiveCipherWorkbench />

      <section className="fp-section fp-section-subtle" aria-labelledby="archive-heading">
        <Container>
          <SectionHeader
            eyebrow="Arsip Repositori"
            title="Eksplorasi & utilitas lainnya"
            headingId="archive-heading"
            lead="Utilitas CLI, eksperimen kriptografi ringan, dan arsip praktikum Java. Arahkan kursor pada baris mana saja untuk melihat pratinjau."
            action={
              <a
                href="portofolio.html"
                className="fp-arrow-link small fw-semibold text-decoration-none"
              >
                <span>Buka seluruh {totalProjects} proyek</span>
                <i className="bi bi-arrow-right" aria-hidden="true" />
              </a>
            }
          />

          <FloatingPreviewList projects={archiveProjects} />
        </Container>
      </section>

      <section className="fp-section" aria-label="Pengalaman dan teknologi">
        <Container>
          <Row className="gy-5 gx-lg-5 align-items-start">
            <Col lg={6}>
              <div className="d-flex align-items-baseline justify-content-between gap-2 mb-3">
                <h2 className="fp-heading-md mb-0">Pengalaman &amp; Komunitas</h2>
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
                    <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-1">
                      <span className="fp-mono small fp-accent-text fw-semibold">
                        {exp.period}
                      </span>
                      <span className="small fp-text-muted">{exp.organization}</span>
                    </div>
                    <div className="fw-semibold">{exp.title}</div>
                  </div>
                ))}
              </div>
            </Col>

            <Col lg={6}>
              <div className="d-flex align-items-baseline justify-content-between gap-2 mb-3">
                <h2 className="fp-heading-md mb-0">Teknologi Harian</h2>
                <a
                  href="about.html"
                  className="fp-arrow-link small fw-semibold text-decoration-none"
                >
                  <span>Detail keahlian</span>
                  <i className="bi bi-arrow-right" aria-hidden="true" />
                </a>
              </div>

              <div className="d-flex flex-column gap-4">
                {skillGroups.map((group) => (
                  <div key={group.group} className="fp-stack-cluster">
                    <div className="small fw-semibold mb-2">{group.group}</div>
                    <div className="d-flex flex-wrap gap-2">
                      {(group.items || []).map((item) => (
                        <span key={item.name} className="fp-badge-stack">
                          {item.name}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </Col>
          </Row>
        </Container>
      </section>

      <section className="fp-closing-band" aria-labelledby="cta-heading">
        <Container>
          <Row className="align-items-end gy-4">
            <Col lg={8}>
              <div className="d-flex flex-wrap align-items-center gap-3 mb-3">
                <span className="fp-eyebrow">Kontak &amp; Kolaborasi</span>
                <span className="fp-mono small fp-text-muted">{profile.email}</span>
              </div>
              <h2 id="cta-heading" className="fp-heading-lg mb-3">
                Ada proyek, diskusi teknis, atau peluang magang?
              </h2>
              <p className="fp-text-lead mb-0">
                Terbuka untuk kolaborasi web React, pengembangan backend Node.js/MySQL, serta
                kesempatan belajar dan magang rekayasa perangkat lunak.
              </p>
            </Col>

            <Col lg={4} className="d-flex flex-wrap justify-content-lg-end gap-2">
              <Button href="portofolio.html" variant="outline-secondary">
                Lihat Portofolio
              </Button>
              <Button href="kontak.html" variant="primary">
                <span>Kirim Pesan</span>
                <i className="bi bi-arrow-right" aria-hidden="true" />
              </Button>
            </Col>
          </Row>
        </Container>
      </section>
    </Layout>
  );
}
