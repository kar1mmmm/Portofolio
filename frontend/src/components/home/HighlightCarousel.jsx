import { useRef, useState } from 'react';
import { Badge, Button, Carousel, Col, Container, Row } from 'react-bootstrap';
import { motion } from 'motion/react';
import { handleTablistKeyDown } from '../../lib/tablistKeyboard';
import { getMediaChromeLabel } from '../../lib/projectMedia';
import SectionHeader from '../layout/SectionHeader';
import { Reveal, SPRING_PILL } from '../motion/MotionPrimitives';

const RAIL_SHORT_LABELS = {
  'telco-customer-churn-prediction': 'Telco Churn ML',
};

export default function HighlightCarousel({ projects, totalProjects = 17, statusNote = null }) {
  const slides = projects.slice(0, 5);
  const [activeIndex, setActiveIndex] = useState(0);
  const railTabRefs = useRef([]);

  const handlePrev = () => {
    if (slides.length <= 1) return;
    setActiveIndex((prev) => (prev - 1 + slides.length) % slides.length);
  };

  const handleNext = () => {
    if (slides.length <= 1) return;
    setActiveIndex((prev) => (prev + 1) % slides.length);
  };

  return (
    <section className="fp-section fp-showcase-stage" aria-labelledby="highlight-heading">
      <Container>
        <SectionHeader
          index="01"
          eyebrow="Sorotan Karya"
          title="Karya Unggulan & Studi Kasus"
          headingId="highlight-heading"
          lead="Lima proyek pilihan lintas aplikasi web kolaboratif, backend REST API, keamanan desktop, dan Machine Learning."
          action={
            <div className="d-flex flex-wrap align-items-center gap-3">
              <Button
                href="portofolio.html"
                variant="outline-secondary"
                className="fp-arrow-link"
              >
                <span>Semua {totalProjects} Karya</span>
                <i className="bi bi-arrow-right" aria-hidden="true" />
              </Button>
              {statusNote ? (
                <span className="fp-mono small fp-text-muted" role="status">
                  {statusNote}
                </span>
              ) : null}
            </div>
          }
        />

        <Reveal delay={0.04}>
          <div className="fp-carousel-shell">
            {slides.length > 1 ? (
              <div
                className="fp-carousel-rail"
                role="tablist"
                aria-label="Pilih sorotan proyek unggulan"
              >
                {slides.map((project, idx) => {
                  const isSelected = idx === activeIndex;
                  const shortTitle = RAIL_SHORT_LABELS[project.slug] || project.title;
                  return (
                    <button
                      key={project.slug}
                      ref={(el) => {
                        railTabRefs.current[idx] = el;
                      }}
                      type="button"
                      role="tab"
                      tabIndex={isSelected ? 0 : -1}
                      aria-selected={isSelected}
                      title={project.title}
                      className={`fp-carousel-rail-btn${isSelected ? ' active' : ''}`}
                      onClick={() => setActiveIndex(idx)}
                      onKeyDown={(e) =>
                        handleTablistKeyDown(e, {
                          index: idx,
                          count: slides.length,
                          buttonRefs: railTabRefs,
                          onSelect: setActiveIndex,
                          stopPropagation: true,
                        })
                      }
                    >
                      {isSelected ? (
                        <motion.span
                          layoutId="showcase-rail-pill"
                          className="fp-carousel-rail-pill"
                          transition={SPRING_PILL}
                        />
                      ) : null}
                      <span className="fp-mono small">0{idx + 1}</span>
                      <span className="text-truncate">{shortTitle}</span>
                    </button>
                  );
                })}
              </div>
            ) : null}

            <div className="fp-carousel position-relative">
              <Carousel
                activeIndex={activeIndex}
                onSelect={setActiveIndex}
                interval={6000}
                pause="hover"
                indicators
                controls={false}
              >
                {slides.map((project, idx) => (
                  <Carousel.Item key={project.slug}>
                    <div className="fp-carousel-slide">
                      <Row className="align-items-center gy-4 mx-0 px-md-3">
                        <Col lg={7}>
                          <div className="fp-carousel-media">
                            <div className="fp-media-chrome">
                              <span className="text-truncate">{getMediaChromeLabel(project)}</span>
                              <span className="flex-shrink-0">
                                {project.liveUrl ? 'Live' : 'GitHub'}
                              </span>
                            </div>
                            <img
                              src={project.thumbnailUrl}
                              alt={project.thumbnailAlt}
                              width="800"
                              height="450"
                              loading="eager"
                              decoding="async"
                              className="img-fluid"
                            />
                          </div>
                        </Col>
                        <Col lg={5}>
                          <div className="d-flex align-items-center justify-content-between gap-2 mb-2">
                            <div className="d-flex align-items-center gap-2">
                              <Badge bg="" className="fp-badge-category">
                                {project.category?.name}
                              </Badge>
                              <span className="fp-mono fp-text-muted">{project.year}</span>
                            </div>
                            <span className="fp-mono fp-text-muted small text-nowrap">
                              0{idx + 1} / 0{slides.length}
                            </span>
                          </div>

                          <h3 className="fp-heading-md mb-1">{project.title}</h3>
                          {project.role ? (
                            <div className="fp-mono fp-accent-text small fw-semibold mb-3">
                              {project.role}
                            </div>
                          ) : null}
                          <p className="fp-text-muted small fp-line-clamp-2 mb-3">
                            {project.shortDescription}
                          </p>

                          {Array.isArray(project.highlights) && project.highlights.length > 0 ? (
                            <ul className="list-unstyled small fp-text-muted mb-3 d-flex flex-column gap-1">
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

                          <div className="fp-mono small fp-text-muted mb-4">
                            {(project.techStack || []).slice(0, 4).join(' · ')}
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
                                <i className="bi bi-box-arrow-up-right" aria-hidden="true" />
                                <span>Demo Langsung</span>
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

              {slides.length > 1 ? (
                <>
                  <button
                    type="button"
                    className="carousel-control-prev"
                    aria-label="Slide sebelumnya"
                    onClick={handlePrev}
                  >
                    <span className="carousel-control-prev-icon" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    className="carousel-control-next"
                    aria-label="Slide berikutnya"
                    onClick={handleNext}
                  >
                    <span className="carousel-control-next-icon" aria-hidden="true" />
                  </button>
                </>
              ) : null}
            </div>
          </div>
        </Reveal>
      </Container>
    </section>
  );
}
