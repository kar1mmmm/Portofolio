import { Badge, Button, Carousel, Col, Container, Row } from 'react-bootstrap';
import SectionHeader from '../layout/SectionHeader';
import { Reveal } from '../motion/MotionPrimitives';

export default function HighlightCarousel({ projects, totalProjects = 17 }) {
  const slides = projects.slice(0, 5);

  return (
    <section
      className="fp-section fp-showcase-stage"
      aria-labelledby="highlight-heading"
    >
      <Container>
        <SectionHeader
          index="02"
          eyebrow="Sorotan Karya"
          title="Proyek Unggulan Terpilih"
          headingId="highlight-heading"
          lead="Lima proyek nyata yang merepresentasikan rentang eksplorasi web kolaboratif, backend, keamanan sistem, dan data."
          action={
            <Button
              href="portofolio.html"
              variant="outline-secondary"
              className="fp-arrow-link"
            >
              <span>Lihat Semua {totalProjects} Proyek</span>
              <i className="bi bi-arrow-right" aria-hidden="true" />
            </Button>
          }
        />

        <Reveal delay={0.08}>
          <div className="fp-carousel-shell">
            <Carousel className="fp-carousel" interval={6000} pause="hover" indicators controls>
              {slides.map((project, idx) => (
                <Carousel.Item key={project.slug}>
                  <div className="fp-carousel-slide">
                    <Row className="align-items-center gy-4 mx-0 px-md-3">
                      <Col lg={7}>
                        <div className="fp-carousel-media">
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
                        <div className="d-flex align-items-center justify-content-between gap-2 mb-3">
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

                        <h3 className="fp-heading-md mb-3">{project.title}</h3>
                        <p className="fp-text-muted mb-4">{project.shortDescription}</p>

                        <div className="d-flex flex-wrap gap-2 mb-4">
                          {(project.techStack || []).slice(0, 5).map((tech) => (
                            <span key={tech} className="fp-badge-stack fp-mono">
                              {tech}
                            </span>
                          ))}
                        </div>

                        <div className="d-flex flex-wrap gap-2">
                          <Button
                            href={project.repoUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            variant="primary"
                            size="sm"
                          >
                            <i className="bi bi-github" aria-hidden="true" />
                            <span>Buka Repositori</span>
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
                          ) : null}
                          <a href="portofolio.html" className="btn btn-outline-secondary btn-sm">
                            <span>Detail di Portofolio</span>
                          </a>
                        </div>
                      </Col>
                    </Row>
                  </div>
                </Carousel.Item>
              ))}
            </Carousel>
          </div>
        </Reveal>
      </Container>
    </section>
  );
}
