import { Badge, Button, Card, Col, Row } from 'react-bootstrap';
import { getMediaChromeLabel } from '../../lib/projectMedia';
import DualScreenCollage from './DualScreenCollage';

export default function ProjectGrid({ projects, onOpenDetail, featureFirst = false }) {
  if (projects.length === 0) {
    return (
      <div className="py-5 text-center border-top border-bottom">
        <i className="bi bi-folder2-open fs-2 fp-text-muted d-block mb-2" aria-hidden="true" />
        <p className="mb-0 fp-text-muted">Belum ada proyek pada kategori ini.</p>
      </div>
    );
  }

  const total = projects.length;

  return (
    <Row className="g-4 g-lg-5">
      {projects.map((project, index) => {
        const repoLabel = getMediaChromeLabel(project);

        if (featureFirst && index < 3) {
          const isReversed = index % 2 === 1;
          return (
            <Col key={project.slug} xs={12}>
              <Card className="fp-spread-card">
                <Row className="align-items-center gy-4 gx-lg-5">
                  <Col lg={7} className={isReversed ? 'order-lg-2' : ''}>
                    <DualScreenCollage
                      project={project}
                      align={isReversed ? 'left' : 'right'}
                      priority={index < 2}
                    />
                  </Col>

                  <Col lg={5} className={isReversed ? 'order-lg-1' : ''}>
                    <div className="d-flex justify-content-between align-items-center gap-2 mb-3">
                      <Badge bg="" className="fp-badge-category">
                        {project.category?.name}
                      </Badge>
                      <div className="d-flex align-items-center gap-3">
                        {project.liveUrl ? <span className="fp-live-pill">Live ↗</span> : null}
                        <span className="fp-mono small fp-text-muted">{project.year}</span>
                      </div>
                    </div>

                    <h2 className="fp-heading-lg mb-2">{project.title}</h2>
                    {project.role ? (
                      <div className="small fp-text-muted mb-3">{project.role}</div>
                    ) : null}

                    <p className="fp-text-muted mb-3">{project.shortDescription}</p>

                    {Array.isArray(project.highlights) && project.highlights.length > 0 ? (
                      <ul className="list-unstyled small fp-text-muted mb-4 d-flex flex-column gap-2">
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
                      {(project.techStack || []).slice(0, 5).map((tech) => (
                        <span key={tech} className="fp-badge-stack">
                          {tech}
                        </span>
                      ))}
                    </div>

                    <div className="d-flex flex-wrap align-items-center gap-3">
                      <Button
                        type="button"
                        variant="primary"
                        size="sm"
                        onClick={() => onOpenDetail(project)}
                      >
                        <span>Lihat studi kasus</span>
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
                      ) : project.repoUrl ? (
                        <a
                          href={project.repoUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn btn-outline-secondary btn-sm"
                        >
                          <i className="bi bi-github" aria-hidden="true" />
                          <span>Repositori</span>
                        </a>
                      ) : null}
                    </div>
                  </Col>
                </Row>
              </Card>
            </Col>
          );
        }

        let isBento = false;
        let colClass = 'col-12 col-md-6 col-lg-4';

        if (featureFirst) {
          if (index === 3) {
            colClass = 'col-12 col-md-6 col-lg-7';
            isBento = true;
          } else if (index === 4) {
            colClass = 'col-12 col-md-6 col-lg-5';
            isBento = true;
          } else if (total === 7 && index === 5) {
            colClass = 'col-12 col-md-6 col-lg-5';
            isBento = true;
          } else if (total === 7 && index === 6) {
            colClass = 'col-12 col-md-6 col-lg-7';
            isBento = true;
          } else if (total === 6 && index === 5) {
            colClass = 'col-12';
          }
        } else if (total === 4) {
          colClass =
            index === 0 || index === 3
              ? 'col-12 col-md-6 col-lg-7'
              : 'col-12 col-md-6 col-lg-5';
          isBento = true;
        }

        return (
          <div key={project.slug} className={colClass}>
            <Card className={`fp-open-project-card h-100${isBento ? ' fp-card-bento' : ''}`}>
              <div className="fp-project-frame">
                <img
                  src={project.thumbnailUrl}
                  alt={project.thumbnailAlt}
                  width="800"
                  height="450"
                  loading={index < 4 ? 'eager' : 'lazy'}
                  className="fp-project-thumb"
                />
              </div>

              <Card.Body className="d-flex flex-column px-0 pt-3 pb-2">
                <div className="d-flex justify-content-between align-items-center gap-2 mb-2">
                  <Badge bg="" className="fp-badge-category">
                    {project.category?.name}
                  </Badge>
                  <div className="d-flex align-items-center gap-2">
                    {project.liveUrl ? <span className="fp-live-pill">Live ↗</span> : null}
                    <span className="fp-mono small fp-text-muted">{project.year}</span>
                  </div>
                </div>

                <Card.Title as="h2" className="fp-heading-sm mb-2">
                  {project.title}
                </Card.Title>

                <Card.Text className="fp-text-muted small fp-line-clamp-2 mb-3">
                  {project.shortDescription}
                </Card.Text>

                <div className="d-flex flex-wrap gap-1 mt-auto pt-1">
                  {(project.techStack || []).slice(0, 3).map((tech) => (
                    <span key={tech} className="fp-badge-stack">
                      {tech}
                    </span>
                  ))}
                </div>

                <div className="d-flex justify-content-between align-items-center gap-2 pt-3">
                  <Button
                    type="button"
                    variant="link"
                    size="sm"
                    className="fp-card-detail-btn stretched-link flex-shrink-0"
                    onClick={() => onOpenDetail(project)}
                  >
                    <span>Lihat detail</span>
                    <i className="bi bi-arrow-right" aria-hidden="true" />
                  </Button>

                  <span className="fp-mono small fp-text-muted text-truncate">{repoLabel}</span>
                </div>
              </Card.Body>
            </Card>
          </div>
        );
      })}
    </Row>
  );
}
