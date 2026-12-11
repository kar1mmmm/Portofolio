import { useEffect, useState } from 'react';
import { Alert, Button, Col, Container, Row } from 'react-bootstrap';
import Layout from '../components/layout/Layout';
import HeroSection from '../components/home/HeroSection';
import FocusGrid from '../components/home/FocusGrid';
import HighlightCarousel from '../components/home/HighlightCarousel';
import { Reveal, StaggerGroup, StaggerItem } from '../components/motion/MotionPrimitives';
import { fetchProjects } from '../lib/api';
import { fallbackCategories, fallbackProjects } from '../data/fallbackProjects';
import { useSiteContent } from '../lib/SiteContentContext';

export default function HomePage() {
  const { skillGroups, experienceTimeline } = useSiteContent();
  const [allProjects, setAllProjects] = useState(fallbackProjects);
  const [featuredProjects, setFeaturedProjects] = useState(
    fallbackProjects.filter((p) => p.featured)
  );
  const [totalProjects, setTotalProjects] = useState(fallbackProjects.length);
  const [totalCategories, setTotalCategories] = useState(fallbackCategories.length || 4);
  const [offlineNotice, setOfflineNotice] = useState(false);

  useEffect(() => {
    let active = true;

    async function loadProjects() {
      try {
        const res = await fetchProjects({ limit: 50 });
        if (!active) return;
        if (Array.isArray(res.data) && res.data.length > 0) {
          setAllProjects(res.data);
          const featured = res.data.filter((p) => p.featured);
          if (featured.length > 0) setFeaturedProjects(featured);
          const allCount = (res.meta?.categories || []).reduce((acc, c) => acc + (c.count || 0), 0);
          setTotalProjects(allCount > 0 ? allCount : res.data.length);
          if (Array.isArray(res.meta?.categories) && res.meta.categories.length > 0) {
            setTotalCategories(res.meta.categories.length);
          }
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

  const primarySkills = skillGroups[0]?.items || [];

  return (
    <Layout activePage="home">
      <HeroSection
        totalProjects={totalProjects}
        totalCategories={totalCategories}
        allProjects={allProjects}
      />

      {offlineNotice ? (
        <Container className="pt-4">
          <Alert variant="warning" className="mb-0 small d-flex align-items-center gap-2">
            <i className="bi bi-wifi-off" aria-hidden="true" />
            <span>
              Backend API lokal belum aktif — menampilkan data cadangan lokal yang sinkron dengan
              repositori GitHub.
            </span>
          </Alert>
        </Container>
      ) : null}

      <FocusGrid />
      <HighlightCarousel projects={featuredProjects} totalProjects={totalProjects} />

      <section className="fp-section fp-section-surface" aria-labelledby="track-heading">
        <Container>
          <Row className="gy-5 align-items-start">
            <Col lg={6}>
              <Reveal>
                <p className="fp-section-eyebrow mb-2">
                  <span className="fp-index">03</span>
                  <span aria-hidden="true">/</span>
                  <span>Teknologi &amp; Rekam Jejak</span>
                </p>
                <h2 id="track-heading" className="fp-heading-lg mb-3">
                  Ekosistem Utama &amp; Aktivitas Komunitas
                </h2>
                <p className="fp-text-lead mb-4">
                  Selain perkuliahan S1 Informatika di Universitas Andalas, pengembangan keterampilan
                  diperkuat melalui pelatihan komunitas dan kolaborasi repositori terbuka.
                </p>

                <div className="fp-card p-4 p-md-5">
                  <div className="d-flex justify-content-between align-items-baseline gap-2 mb-3">
                    <h3 className="h6 mb-0">Teknologi Utama yang Dipakai</h3>
                    <span className="small fp-text-muted">Penilaian pribadi</span>
                  </div>
                  {primarySkills.map((skill) => (
                    <div key={skill.name} className="fp-stack-row">
                      <div>
                        <div className="fw-semibold small">{skill.name}</div>
                        <div className="small fp-text-muted">{skill.label}</div>
                      </div>
                      <span className="fp-badge-category fp-mono">{skill.level}%</span>
                    </div>
                  ))}
                </div>
              </Reveal>
            </Col>

            <Col lg={6}>
              <Reveal delay={0.08}>
                <div className="d-flex flex-wrap justify-content-between align-items-baseline gap-2 mb-3">
                  <h3 className="fp-heading-sm mb-0">Pelatihan &amp; Kolaborasi Terbaru</h3>
                  <a
                    href="about.html"
                    className="small fw-semibold text-decoration-none fp-arrow-link"
                  >
                    <span>Lihat selengkapnya</span>
                    <i className="bi bi-arrow-right" aria-hidden="true" />
                  </a>
                </div>
              </Reveal>

              <StaggerGroup className="fp-ledger-list" stagger={0.07}>
                {experienceTimeline.map((exp) => (
                  <StaggerItem key={exp.title}>
                    <div className="fp-ledger-item">
                      <div className="fp-mono small fp-text-muted">{exp.period}</div>
                      <div>
                        <div className="fp-accent-text small fw-semibold mb-1">
                          {exp.organization}
                        </div>
                        <h4 className="h6 mb-1">{exp.title}</h4>
                        <p className="fp-text-muted small mb-0">{exp.details}</p>
                      </div>
                    </div>
                  </StaggerItem>
                ))}
              </StaggerGroup>
            </Col>
          </Row>
        </Container>
      </section>

      <section className="fp-section" aria-labelledby="cta-heading">
        <Container>
          <Reveal>
            <div className="fp-cta-band p-4 p-md-5 d-flex flex-column flex-lg-row align-items-lg-center justify-content-between gap-4">
              <div>
                <p className="fp-section-eyebrow mb-2">Kolaborasi &amp; Diskusi</p>
                <h2 id="cta-heading" className="fp-heading-md mb-2">
                  Tertarik berdiskusi atau berkolaborasi?
                </h2>
                <p className="fp-text-muted mb-0">
                  Terbuka untuk diskusi proyek web, pengembangan backend Node.js/MySQL, serta peluang
                  belajar dan magang di bidang rekayasa perangkat lunak.
                </p>
              </div>
              <div className="d-flex flex-wrap gap-2 flex-shrink-0">
                <Button href="about.html" variant="outline-secondary">
                  Kenali Lebih Lanjut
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
