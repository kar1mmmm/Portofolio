import { useState } from 'react';
import { Button, Col, Container, Row } from 'react-bootstrap';
import { AnimatePresence, motion } from 'motion/react';
import { useSiteContent } from '../../lib/SiteContentContext';
import {
  AnimatedCounter,
  EASE_SMOOTH,
  SPRING_PILL,
  StaggerGroup,
  StaggerItem,
} from '../motion/MotionPrimitives';

const SNAPSHOT_TABS = [
  { id: 'live', label: 'Aplikasi Web Live' },
  { id: 'systems', label: 'Sistem & Backend' },
];

export default function HeroSection({ totalProjects = 17, totalCategories = 4, allProjects = [] }) {
  const { profile } = useSiteContent();
  const [activeTab, setActiveTab] = useState('live');
  const githubSocial = (profile.socials || []).find((s) => s.label?.toLowerCase() === 'github');
  const githubUrl = githubSocial?.url || 'https://github.com/kar1mmmm';
  const githubHandle = githubSocial?.handle || '@kar1mmmm';

  const liveBuilds = allProjects.filter((p) => Boolean(p.liveUrl));
  const systemBuilds = allProjects
    .filter((p) => p.category?.slug === 'backend-keamanan')
    .slice(0, 3);

  const visibleItems = activeTab === 'live' ? liveBuilds.slice(0, 3) : systemBuilds;

  return (
    <section className="fp-hero fp-band" aria-labelledby="hero-heading">
      <Container>
        <Row className="align-items-center gy-5">
          <Col lg={7}>
            <StaggerGroup immediate stagger={0.07}>
              <StaggerItem>
                <div className="fp-eyebrow-pill mb-4">
                  <i className="bi bi-code-slash" aria-hidden="true" />
                  <span>{profile.campus}</span>
                </div>
              </StaggerItem>

              <StaggerItem>
                <h1 id="hero-heading" className="fp-display mb-2">
                  {profile.fullName}
                </h1>
                <p className="fp-hero-role mb-3">{profile.role}</p>
              </StaggerItem>

              <StaggerItem>
                <p className="fp-text-lead mb-4">{profile.tagline}</p>
              </StaggerItem>

              <StaggerItem>
                <div className="d-flex flex-wrap gap-3">
                  <Button href="portofolio.html" variant="primary">
                    <i className="bi bi-grid-1x2" aria-hidden="true" />
                    <span>Lihat Portofolio ({totalProjects})</span>
                  </Button>
                  <Button href="kontak.html" variant="outline-secondary">
                    <i className="bi bi-envelope" aria-hidden="true" />
                    <span>Hubungi Saya</span>
                  </Button>
                  <a
                    href={githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-outline-secondary"
                  >
                    <i className="bi bi-github" aria-hidden="true" />
                    <span>GitHub {githubHandle}</span>
                  </a>
                </div>
              </StaggerItem>

              <StaggerItem>
                <div className="fp-hero-facts" aria-label="Ringkasan profil dan karya">
                  <div className="fp-hero-fact">
                    <div className="fp-hero-fact-value">
                      <AnimatedCounter value={totalProjects} />
                    </div>
                    <div className="fp-hero-fact-label">Repositori Publik</div>
                  </div>
                  <div className="fp-hero-fact">
                    <div className="fp-hero-fact-value">
                      <AnimatedCounter value={totalCategories} />
                    </div>
                    <div className="fp-hero-fact-label">Kategori Proyek</div>
                  </div>
                  <div className="fp-hero-fact">
                    <div className="fp-hero-fact-value">
                      <AnimatedCounter value={liveBuilds.length || 3} />
                    </div>
                    <div className="fp-hero-fact-label">Aplikasi Web Live</div>
                  </div>
                  <div className="fp-hero-fact">
                    <div className="fp-hero-fact-value">Sem. 3</div>
                    <div className="fp-hero-fact-label">{profile.location}</div>
                  </div>
                </div>
              </StaggerItem>
            </StaggerGroup>
          </Col>

          <Col lg={5}>
            <motion.aside
              className="fp-hero-card"
              aria-label="Ringkasan proyek aktif dan profil teknis"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.16, ease: EASE_SMOOTH }}
            >
              <div className="fp-hero-card-top">
                <span className="fp-mono small fw-semibold">Akses Cepat Karya</span>
                <span className="fp-badge-category fp-mono">{githubHandle}</span>
              </div>

              <div className="fp-hero-switcher" role="group" aria-label="Pilih kategori ringkasan">
                {SNAPSHOT_TABS.map((tab) => {
                  const isActive = tab.id === activeTab;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      className={`fp-hero-switch-btn${isActive ? ' active' : ''}`}
                      onClick={() => setActiveTab(tab.id)}
                      aria-pressed={isActive}
                    >
                      {isActive ? (
                        <motion.span
                          layoutId="hero-bento-pill"
                          className="fp-hero-switch-pill"
                          transition={SPRING_PILL}
                          aria-hidden="true"
                        />
                      ) : null}
                      <span>{tab.label}</span>
                    </button>
                  );
                })}
              </div>

              <div className="fp-hero-card-body">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeTab}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.22, ease: EASE_SMOOTH }}
                  >
                    {visibleItems.map((item, idx) => {
                      const targetUrl = activeTab === 'live' && item.liveUrl ? item.liveUrl : item.repoUrl;
                      return (
                        <a
                          key={item.slug}
                          href={targetUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="fp-hero-live-item"
                        >
                          <div className="d-flex align-items-baseline pe-2">
                            <span className="fp-index fp-mono me-3 flex-shrink-0">
                              {String(idx + 1).padStart(2, '0')}
                            </span>
                            <div>
                              <div className="fw-semibold small mb-1">{item.title}</div>
                              <div className="fp-text-muted small">
                                {(item.techStack || []).slice(0, 3).join(' • ')}
                              </div>
                            </div>
                          </div>
                          <i
                            className="bi bi-arrow-up-right fp-accent-text flex-shrink-0"
                            aria-hidden="true"
                          />
                        </a>
                      );
                    })}
                  </motion.div>
                </AnimatePresence>
              </div>

              <div className="fp-hero-card-foot">
                <div className="fp-summary-row">
                  <span className="fp-text-muted">Fokus Utama</span>
                  <span className="fw-semibold text-end">React, Node.js, Express, MySQL</span>
                </div>
                <div className="fp-summary-row">
                  <span className="fp-text-muted">Target Karier</span>
                  <span className="fw-semibold text-end">
                    {profile.careerTarget} &rarr; CTO
                  </span>
                </div>
              </div>
            </motion.aside>
          </Col>
        </Row>
      </Container>
    </section>
  );
}
