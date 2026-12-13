import { useRef, useState } from 'react';
import { Button, Col, Container, Row } from 'react-bootstrap';
import { motion } from 'motion/react';
import { useSiteContent } from '../../lib/SiteContentContext';
import { handleTablistKeyDown } from '../../lib/tablistKeyboard';
import { AnimatedCounter, SPRING_PILL } from '../motion/MotionPrimitives';

const STAGE_SPECS = [
  {
    slug: 'corallink',
    tabLabel: 'CoralLink',
    fallbackAddress: 'corallink.web.id',
  },
  {
    slug: 'therealannakav',
    tabLabel: 'AnnaKav GUI',
    fallbackAddress: 'kar1mmmm/TheRealAnnaKav',
  },
  {
    slug: 'nexuscore',
    tabLabel: 'NexusCore',
    fallbackAddress: 'kar1mmmm/NexusCore',
  },
];

function formatProjectAddress(project, fallbackAddress) {
  if (project?.liveUrl) {
    return project.liveUrl.replace(/^https?:\/\//, '').replace(/\/$/, '');
  }
  if (project?.repoUrl) {
    return project.repoUrl.replace(/^https?:\/\/github\.com\//, '');
  }
  return fallbackAddress;
}

export default function HeroSection({ totalProjects = 17, allProjects = [] }) {
  const { profile } = useSiteContent();
  const [stageIndex, setStageIndex] = useState(0);
  const stageTabRefs = useRef([]);

  const githubSocial = (profile.socials || []).find((s) => s.label?.toLowerCase() === 'github');
  const githubUrl = githubSocial?.url || 'https://github.com/kar1mmmm';
  const githubHandle = githubSocial?.handle || '@kar1mmmm';
  const liveBuilds = allProjects.filter((p) => Boolean(p.liveUrl));

  const stageItems = STAGE_SPECS.map((spec, idx) => {
    const matched =
      allProjects.find((p) => p.slug === spec.slug) ||
      allProjects[idx] || {
        slug: spec.slug,
        title: spec.tabLabel,
        thumbnailUrl: `/images/projects/${spec.slug}.webp`,
        thumbnailAlt: `Tangkapan layar ${spec.tabLabel}`,
        repoUrl: githubUrl,
        techStack: ['React', 'Node.js'],
      };
    return {
      ...matched,
      tabLabel: spec.tabLabel,
      addressLabel: formatProjectAddress(matched, spec.fallbackAddress),
    };
  });

  const activeStage = stageItems[stageIndex] || stageItems[0];
  const externalUrl = activeStage.liveUrl || activeStage.repoUrl || githubUrl;
  const externalLabel = activeStage.liveUrl ? 'Live Site' : 'Repositori';
  const externalIcon = activeStage.liveUrl ? 'bi-box-arrow-up-right' : 'bi-github';

  return (
    <section className="fp-hero fp-band" aria-labelledby="hero-heading">
      <Container>
        <Row className="align-items-center gy-5">
          <Col lg={6}>
            <div className="fp-hero-identity mb-3">
              <span className="fp-status-dot" aria-hidden="true" />
              <span>{profile.fullName}</span>
              <span aria-hidden="true">·</span>
              <span className="fp-hero-meta">{githubHandle}</span>
            </div>

            <h1 id="hero-heading" className="fp-display mb-3">
              Merancang antarmuka web, REST API, dan sistem keamanan.
            </h1>

            <p className="fp-text-lead mb-4">{profile.tagline}</p>

            <div className="d-flex flex-wrap align-items-center gap-3">
              <Button href="portofolio.html" variant="primary">
                <i className="bi bi-grid-1x2" aria-hidden="true" />
                <span>Lihat {totalProjects} Karya</span>
              </Button>
              <Button href="kontak.html" variant="outline-secondary">
                <i className="bi bi-envelope" aria-hidden="true" />
                <span>Hubungi Saya</span>
              </Button>
              <a
                href={githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="fp-arrow-link small fw-semibold text-decoration-none px-1 d-inline-flex align-items-center"
              >
                <i className="bi bi-github" aria-hidden="true" />
                <span>GitHub</span>
                <i className="bi bi-arrow-up-right" aria-hidden="true" />
              </a>
            </div>

            <div className="fp-hero-facts" aria-label="Ringkasan rekam jejak karya">
              <div className="fp-hero-fact">
                <div className="fp-hero-fact-value">
                  <AnimatedCounter value={totalProjects} />
                </div>
                <div className="fp-hero-fact-label">Repositori Publik</div>
              </div>
              <div className="fp-hero-fact">
                <div className="fp-hero-fact-value">
                  <AnimatedCounter value={45} />
                </div>
                <div className="fp-hero-fact-label">Commit di CoralLink</div>
              </div>
              <div className="fp-hero-fact">
                <div className="fp-hero-fact-value">
                  <AnimatedCounter value={liveBuilds.length || 3} />
                </div>
                <div className="fp-hero-fact-label">Aplikasi Web Live</div>
              </div>
            </div>
          </Col>

          <Col lg={6}>
            <div className="fp-work-stage" aria-label="Pratinjau langsung karya unggulan">
              <div className="fp-stage-tabs" role="tablist" aria-label="Pilih pratinjau karya">
                {stageItems.map((item, idx) => {
                  const isActive = idx === stageIndex;
                  return (
                    <button
                      key={item.slug}
                      ref={(el) => {
                        stageTabRefs.current[idx] = el;
                      }}
                      type="button"
                      role="tab"
                      tabIndex={isActive ? 0 : -1}
                      aria-selected={isActive}
                      className={`fp-stage-tab${isActive ? ' active' : ''}`}
                      onClick={() => setStageIndex(idx)}
                      onKeyDown={(e) =>
                        handleTablistKeyDown(e, {
                          index: idx,
                          count: stageItems.length,
                          buttonRefs: stageTabRefs,
                          onSelect: setStageIndex,
                        })
                      }
                    >
                      {isActive ? (
                        <motion.span
                          layoutId="hero-stage-pill"
                          className="fp-stage-pill"
                          transition={SPRING_PILL}
                        />
                      ) : null}
                      <span className="text-truncate">{item.tabLabel}</span>
                    </button>
                  );
                })}
              </div>

              <div className="fp-stage-window">
                <div className="fp-stage-chrome">
                  <div className="fp-stage-dots" aria-hidden="true">
                    <span />
                    <span />
                    <span />
                  </div>
                  <span className="fp-stage-address">{activeStage.addressLabel}</span>
                  <a
                    href={externalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="fp-stage-ext"
                  >
                    <span>{externalLabel}</span>
                    <i className={`bi ${externalIcon}`} aria-hidden="true" />
                  </a>
                </div>

                <div className="fp-stage-viewport">
                  {stageItems.map((item, idx) => (
                    <img
                      key={item.slug}
                      src={item.thumbnailUrl}
                      alt={item.thumbnailAlt}
                      width="800"
                      height="450"
                      loading="eager"
                      decoding="async"
                      className={`fp-stage-frame${idx === stageIndex ? ' is-active' : ''}`}
                    />
                  ))}
                </div>

                <div className="fp-stage-footer">
                  <div className="d-flex flex-wrap gap-1">
                    {(activeStage.techStack || []).slice(0, 3).map((tech) => (
                      <span key={tech} className="fp-stage-chip">
                        {tech}
                      </span>
                    ))}
                  </div>
                  <a
                    href={`portofolio.html?project=${encodeURIComponent(activeStage.slug)}`}
                    className="fp-stage-case-link fp-arrow-link"
                  >
                    <span>Detail Karya</span>
                    <i className="bi bi-arrow-right" aria-hidden="true" />
                  </a>
                </div>
              </div>
            </div>
          </Col>
        </Row>
      </Container>
    </section>
  );
}
