import { Badge, Button, Card, Row } from 'react-bootstrap';
import { AnimatePresence, motion } from 'motion/react';
import { EASE_SMOOTH } from '../motion/MotionPrimitives';

export default function ProjectGrid({ projects, onOpenDetail, featureFirst = false }) {
  if (projects.length === 0) {
    return (
      <div className="fp-card p-5 text-center">
        <i className="bi bi-folder2-open fs-2 fp-text-muted d-block mb-2" aria-hidden="true" />
        <p className="mb-0 fp-text-muted">Belum ada proyek pada kategori ini.</p>
      </div>
    );
  }

  return (
    <Row className="g-4">
      <AnimatePresence mode="popLayout">
        {projects.map((project, index) => {
          const isFeatured = featureFirst && index === 0;
          return (
            <motion.div
              key={project.slug}
              layout
              initial={{ opacity: 0, y: 14, scale: 0.97 }}
              animate={{
                opacity: 1,
                y: 0,
                scale: 1,
                transition: {
                  duration: 0.3,
                  delay: Math.min(index * 0.025, 0.18),
                  ease: EASE_SMOOTH,
                },
              }}
              exit={{
                opacity: 0,
                scale: 0.96,
                transition: { duration: 0.16, ease: EASE_SMOOTH },
              }}
              transition={{
                layout: { duration: 0.28, ease: EASE_SMOOTH },
              }}
              className={isFeatured ? 'col-12 col-lg-8' : 'col-12 col-md-6 col-lg-4'}
            >
              <Card
                className={`fp-card fp-card-interactive h-100${isFeatured ? ' fp-card-feature' : ''}`}
              >
                <div className="fp-project-thumb-wrap">
                  <div className="fp-project-thumb-frame">
                    <img
                      src={project.thumbnailUrl}
                      alt={project.thumbnailAlt}
                      width="800"
                      height="450"
                      loading={index < 4 ? 'eager' : 'lazy'}
                      className="fp-project-thumb"
                    />
                  </div>
                  {isFeatured && (project.role || (project.highlights && project.highlights.length > 0)) ? (
                    <div className="fp-feature-caption d-none d-lg-block">
                      {project.role ? (
                        <div className="fp-mono fp-accent-text small fw-semibold mb-2">
                          {project.role}
                        </div>
                      ) : null}
                      {Array.isArray(project.highlights) && project.highlights.length > 0 ? (
                        <ul className="list-unstyled small fp-text-muted mb-0 d-flex flex-column gap-1">
                          {project.highlights.slice(0, 2).map((point) => (
                            <li key={point} className="d-flex align-items-baseline gap-2">
                              <i className="bi bi-check2 fp-accent-text flex-shrink-0" aria-hidden="true" />
                              <span>{point}</span>
                            </li>
                          ))}
                        </ul>
                      ) : null}
                    </div>
                  ) : null}
                </div>
                <Card.Body className="d-flex flex-column p-4">
                  <div className="d-flex justify-content-between align-items-center gap-2 mb-2">
                    <Badge bg="" className="fp-badge-category">
                      {project.category?.name}
                    </Badge>
                    <span className="fp-mono fp-text-muted">{project.year}</span>
                  </div>

                  <Card.Title as="h2" className={isFeatured ? 'fp-heading-md mb-2' : 'h6 mb-2'}>
                    {project.title}
                  </Card.Title>

                  <Card.Text className="fp-text-muted small flex-grow-1 mb-3">
                    {project.shortDescription}
                  </Card.Text>

                  <div className="d-flex flex-wrap gap-1">
                    {(project.techStack || []).slice(0, isFeatured ? 5 : 3).map((tech) => (
                      <span key={tech} className="fp-badge-stack">
                        {tech}
                      </span>
                    ))}
                  </div>

                  <div className="d-flex justify-content-between align-items-center gap-2 mt-4 pt-3 border-top">
                    <Button
                      type="button"
                      variant="link"
                      size="sm"
                      className="fp-card-detail-btn stretched-link"
                      onClick={() => onOpenDetail(project)}
                    >
                      <span>Lihat Detail</span>
                      <i className="bi bi-arrow-right" aria-hidden="true" />
                    </Button>

                    {project.liveUrl ? (
                      <span className="small fp-text-muted d-inline-flex align-items-center gap-1">
                        <i className="bi bi-globe2" aria-hidden="true" />
                        <span>Live</span>
                      </span>
                    ) : (
                      <span className="small fp-text-muted d-inline-flex align-items-center gap-1">
                        <i className="bi bi-github" aria-hidden="true" />
                        <span>GitHub</span>
                      </span>
                    )}
                  </div>
                </Card.Body>
              </Card>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </Row>
  );
}
