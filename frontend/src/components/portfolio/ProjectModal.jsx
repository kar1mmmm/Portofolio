import { Badge, Button, Carousel, Modal, Spinner } from 'react-bootstrap';

export default function ProjectModal({ project, loading, show, onHide, onCopyRepo }) {
  const images =
    project?.images && project.images.length > 0
      ? project.images
      : project
        ? [{ id: 0, url: project.thumbnailUrl, alt: project.thumbnailAlt, caption: null }]
        : [];

  return (
    <Modal show={show} onHide={onHide} size="lg" centered aria-labelledby="project-detail-title">
      <Modal.Header closeButton className="fp-modal-header">
        <div className="d-flex flex-column gap-1">
          <div className="d-flex align-items-center gap-2">
            {project?.category?.name ? (
              <Badge bg="" className="fp-badge-category">
                {project.category.name}
              </Badge>
            ) : null}
            {project?.year ? <span className="fp-mono fp-text-muted">{project.year}</span> : null}
          </div>
          <Modal.Title id="project-detail-title" className="h4 mb-0">
            {project?.title || 'Detail Proyek'}
          </Modal.Title>
        </div>
      </Modal.Header>

      <Modal.Body className="p-4">
        {loading ? (
          <div className="py-5 text-center">
            <Spinner animation="border" role="status" size="sm" className="me-2" />
            <span className="fp-text-muted">Memuat detail proyek...</span>
          </div>
        ) : project ? (
          <>
            {images.length > 1 ? (
              <Carousel className="fp-carousel mb-4" indicators controls>
                {images.map((img) => (
                  <Carousel.Item key={img.id || img.url}>
                    <img
                      src={img.url}
                      alt={img.alt}
                      width="800"
                      height="450"
                      className="img-fluid fp-modal-media w-100"
                    />
                    {img.caption ? (
                      <p className="small fp-text-muted text-center mt-2 mb-0">{img.caption}</p>
                    ) : null}
                  </Carousel.Item>
                ))}
              </Carousel>
            ) : images[0] ? (
              <figure className="mb-4">
                <img
                  src={images[0].url}
                  alt={images[0].alt}
                  width="800"
                  height="450"
                  className="img-fluid fp-modal-media w-100"
                />
                {images[0].caption ? (
                  <figcaption className="small fp-text-muted mt-2">{images[0].caption}</figcaption>
                ) : null}
              </figure>
            ) : null}

            <div className="fp-modal-specs mb-4">
              <div>
                <div className="small fp-text-muted mb-1">Peran</div>
                <div className="fw-semibold small">{project.role || 'Developer'}</div>
              </div>
              <div>
                <div className="small fp-text-muted mb-1">Kategori</div>
                <div className="fw-semibold small">{project.category?.name || '-'}</div>
              </div>
              <div>
                <div className="small fp-text-muted mb-1">Tahun Rilis</div>
                <div className="fw-semibold small fp-mono">{project.year || '-'}</div>
              </div>
            </div>

            <div className="mb-4">
              <h3 className="h6 mb-2">Deskripsi Lengkap</h3>
              <p className="fp-text-muted mb-0">
                {project.fullDescription || project.shortDescription}
              </p>
            </div>

            {Array.isArray(project.highlights) && project.highlights.length > 0 ? (
              <div className="mb-4">
                <h3 className="h6 mb-2">Poin Teknis Utama</h3>
                <ul className="fp-text-muted small ps-3 mb-0 d-flex flex-column gap-1">
                  {project.highlights.map((point) => (
                    <li key={point}>{point}</li>
                  ))}
                </ul>
              </div>
            ) : null}

            <div>
              <h3 className="h6 mb-2">Teknologi yang Digunakan</h3>
              <div className="d-flex flex-wrap gap-2">
                {(project.techStack || []).map((tech) => (
                  <span key={tech} className="fp-badge-stack">
                    {tech}
                  </span>
                ))}
              </div>
            </div>
          </>
        ) : null}
      </Modal.Body>

      <Modal.Footer className="d-flex flex-wrap justify-content-between gap-2">
        <div className="d-flex flex-wrap gap-2">
          {project?.repoUrl ? (
            <>
              <Button
                href={project.repoUrl}
                target="_blank"
                rel="noopener noreferrer"
                variant="primary"
                size="sm"
              >
                <i className="bi bi-github me-2" aria-hidden="true" />
                Repositori GitHub
              </Button>
              <Button
                type="button"
                variant="outline-secondary"
                size="sm"
                onClick={() => onCopyRepo(project.repoUrl, project.title)}
              >
                <i className="bi bi-clipboard me-2" aria-hidden="true" />
                Salin Tautan
              </Button>
            </>
          ) : null}
          {project?.liveUrl ? (
            <Button
              href={project.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              variant="outline-secondary"
              size="sm"
            >
              <i className="bi bi-box-arrow-up-right me-2" aria-hidden="true" />
              Demo Langsung
            </Button>
          ) : null}
        </div>
        <Button type="button" variant="secondary" size="sm" onClick={onHide}>
          Tutup
        </Button>
      </Modal.Footer>
    </Modal>
  );
}
