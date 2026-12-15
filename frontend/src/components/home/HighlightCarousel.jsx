import { useRef, useState } from 'react';
import { Badge, Button, Carousel, Col, Container, Row } from 'react-bootstrap';
import { motion } from 'motion/react';
import SectionHeader from '../layout/SectionHeader';
import DualScreenCollage from '../portfolio/DualScreenCollage';
import { handleTablistKeyDown } from '../../lib/tablistKeyboard';
import { SPRING_PILL } from '../motion/MotionPrimitives';

const RAIL_SHORT_LABELS = {
  'telco-customer-churn-prediction': 'Telco Churn ML',
};

function getRailLabel(project) {
  return RAIL_SHORT_LABELS[project.slug] || project.title;
}

export default function HighlightCarousel({ projects, totalProjects = 17, statusNote = null }) {
  const slides = projects.slice(0, 5);
  const [activeIndex, setActiveIndex] = useState(0);
  const tabRefs = useRef([]);
  const safeIndex = Math.min(activeIndex, Math.max(0, slides.length - 1));

  const handlePrev = () => {
    if (slides.length <= 1) return;
    setActiveIndex((prev) => (prev - 1 + slides.length) % slides.length);
  };

  const handleNext = () => {
    if (slides.length <= 1) return;
    setActiveIndex((prev) => (prev + 1) % slides.length);
  };

  return (
    <section className="fp-section fp-section-subtle" aria-labelledby="highlight-heading">
      <Container>
        <SectionHeader
          eyebrow="Karya Pilihan"
          title="Lima proyek utama lebih dekat"
          headingId="highlight-heading"
          lead="Dari platform konservasi live, REST API modular, aplikasi desktop Electron, hingga pipeline Machine Learning."
          action={
            <div className="d-flex flex-wrap align-items-center justify-content-between gap-3">
              <div className="d-flex align-items-center gap-3">
                <div className="fp-dossier-counter">
                  0{safeIndex + 1}{' '}
                  <span className="fp-text-muted fw-normal">/ 0{slides.length}</span>
                </div>
                {slides.length > 1 ? (
                  <div className="fp-dossier-controls">
                    <button
                      type="button"
                      className="fp-dossier-ctrl-btn"
                      aria-label="Slide sebelumnya"
                      onClick={handlePrev}
                    >
                      <i className="bi bi-arrow-left" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      className="fp-dossier-ctrl-btn"
                      aria-label="Slide berikutnya"
                      onClick={handleNext}
                    >
                      <i className="bi bi-arrow-right" aria-hidden="true" />
                    </button>
                  </div>
                ) : null}
              </div>

              <div className="d-flex flex-wrap align-items-center gap-3">
                <Button href="portofolio.html" variant="outline-secondary" size="sm">
                  <span>Semua {totalProjects} Proyek</span>
                  <i className="bi bi-arrow-right" aria-hidden="true" />
                </Button>
                {statusNote ? (
                  <span className="small fp-text-muted" role="status">
                    {statusNote}
                  </span>
                ) : null}
              </div>
            </div>
          }
        />

        <div className="fp-carousel-shell">
          <div className="fp-carousel-rail mb-4" role="tablist" aria-label="Pilih proyek unggulan">
            {slides.map((project, idx) => {
              const isActive = idx === safeIndex;
              return (
                <button
                  key={project.slug}
                  ref={(el) => {
                    tabRefs.current[idx] = el;
                  }}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  tabIndex={isActive ? 0 : -1}
                  className={`fp-carousel-rail-btn${isActive ? ' active' : ''}`}
                  onClick={() => setActiveIndex(idx)}
                  onKeyDown={(e) =>
                    handleTablistKeyDown(e, {
                      index: idx,
                      count: slides.length,
                      buttonRefs: tabRefs,
                      onSelect: setActiveIndex,
                    })
                  }
                >
                  {isActive ? (
                    <motion.span
                      layoutId="highlight-rail-pill"
                      className="fp-carousel-rail-pill"
                      transition={SPRING_PILL}
                      aria-hidden="true"
                    />
                  ) : null}
                  <span>{getRailLabel(project)}</span>
                </button>
              );
            })}
          </div>

          <div className="fp-carousel position-relative">
            <Carousel
              activeIndex={safeIndex}
              onSelect={setActiveIndex}
              interval={7000}
              pause="hover"
              indicators
              controls={false}
            >
              {slides.map((project, slideIdx) => (
                <Carousel.Item key={project.slug}>
                  <div className="py-3 py-md-4 px-1">
                    <Row className="align-items-center gy-4 gx-lg-5">
                      <Col lg={7} className={slideIdx % 2 === 1 ? 'order-lg-2' : ''}>
                        <DualScreenCollage
                          project={project}
                          align={slideIdx % 2 === 1 ? 'left' : 'right'}
                          priority
                        />
                      </Col>

                      <Col lg={5} className={slideIdx % 2 === 1 ? 'order-lg-1' : ''}>
                        <div className="d-flex align-items-center justify-content-between gap-2 mb-3">
                          <Badge bg="" className="fp-badge-category">
                            {project.category?.name}
                          </Badge>
                          <span className="fp-mono small fp-text-muted">{project.year}</span>
                        </div>

                        <h3 className="fp-heading-md mb-1">{project.title}</h3>
                        {project.role ? (
                          <div className="small fp-text-muted mb-3">{project.role}</div>
                        ) : null}
                        <p className="fp-text-muted small mb-3">{project.shortDescription}</p>

                        {Array.isArray(project.highlights) && project.highlights.length > 0 ? (
                          <ul className="list-unstyled small fp-text-muted mb-3 d-flex flex-column gap-2">
                            {project.highlights.slice(0, 2).map((point) => (
                              <li key={point} className="d-flex align-items-baseline gap-2">
                                <i
                                  className="bi bi-check2 fp-accent-text flex-shrink-0"
                                  aria-hidden="true"
                                />
                                <span>{point}</span>
                              </li>
                            ))}
                          </ul>
                        ) : null}

                        <div className="d-flex flex-wrap gap-1 mb-4">
                          {(project.techStack || []).slice(0, 4).map((tech) => (
                            <span key={tech} className="fp-badge-stack">
                              {tech}
                            </span>
                          ))}
                        </div>

                        <div className="d-flex flex-wrap gap-2">
                          <Button
                            href={`portofolio.html?project=${encodeURIComponent(project.slug)}`}
                            variant="primary"
                            size="sm"
                          >
                            <span>Detail Proyek</span>
                            <i className="bi bi-arrow-right" aria-hidden="true" />
                          </Button>
                          {project.liveUrl ? (
                            <a
                              href={project.liveUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="btn btn-outline-secondary btn-sm"
                            >
                              <span>Buka Situs</span>
                              <i className="bi bi-arrow-up-right" aria-hidden="true" />
                            </a>
                          ) : (
                            <a
                              href={project.repoUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="btn btn-outline-secondary btn-sm"
                            >
                              <i className="bi bi-github" aria-hidden="true" />
                              <span>Repositori</span>
                            </a>
                          )}
                        </div>
                      </Col>
                    </Row>
                  </div>
                </Carousel.Item>
              ))}
            </Carousel>
          </div>
        </div>
      </Container>
    </section>
  );
}
