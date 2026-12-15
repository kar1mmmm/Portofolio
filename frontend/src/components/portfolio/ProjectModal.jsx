import { useEffect, useRef, useState } from 'react';
import { Badge, Button, Carousel, Modal, Spinner } from 'react-bootstrap';
import { getProjectRefId, getRepoPath } from '../../lib/projectMedia';

export default function ProjectModal({ project, loading, show, onHide, onCopyRepo }) {
  const [slideIndex, setSlideIndex] = useState(0);
  const [copyStatus, setCopyStatus] = useState('idle');
  const copyTimerRef = useRef(null);

  const images =
    project?.images && project.images.length > 0
      ? project.images
      : project
        ? [{ id: 0, url: project.thumbnailUrl, alt: project.thumbnailAlt, caption: null }]
        : [];

  useEffect(() => {
    setSlideIndex(0);
    setCopyStatus('idle');
    if (copyTimerRef.current) {
      clearTimeout(copyTimerRef.current);
      copyTimerRef.current = null;
    }
  }, [project?.slug, show]);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    };
  }, []);

  const handlePrevSlide = () => {
    if (images.length <= 1) return;
    setSlideIndex((prev) => (prev - 1 + images.length) % images.length);
  };

  const handleNextSlide = () => {
    if (images.length <= 1) return;
    setSlideIndex((prev) => (prev + 1) % images.length);
  };

  const handleCopyClick = async () => {
    if (!project?.repoUrl) return;
    const ok = await onCopyRepo(project.repoUrl, project.title);
    setCopyStatus(ok ? 'copied' : 'error');
    if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    copyTimerRef.current = setTimeout(() => {
      setCopyStatus('idle');
    }, 1800);
  };

  const activeCaption = images[slideIndex]?.caption;

  return (
    <Modal show={show} onHide={onHide} size="lg" centered aria-labelledby="project-detail-title">
      <Modal.Header closeButton className="fp-modal-header">
        <div className="d-flex flex-column gap-1">
          <div className="d-flex flex-wrap align-items-center gap-2">
            {project?.category?.name ? (
              <Badge bg="" className="fp-badge-category">
                {project.category.name}
              </Badge>
            ) : null}
            {project ? (
              <span className="fp-tech-label">
                {getRepoPath(project)} · {getProjectRefId(project)}
              </span>
            ) : null}
            {project?.year ? <span className="fp-tech-label">· {project.year}</span> : null}
          </div>
          <Modal.Title id="project-detail-title" className="fp-heading-md mb-0">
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
              <div className="mb-4">
                <div className="fp-carousel">
                  <Carousel
                    activeIndex={slideIndex}
                    onSelect={setSlideIndex}
                    interval={null}
                    indicators={false}
                    controls={false}
                  >
                    {images.map((img) => (
                      <Carousel.Item key={img.id || img.url}>
                        <img
                          src={img.url}
                          alt={img.alt}
                          width="800"
                          height="450"
                          loading="eager"
                          className="img-fluid fp-modal-media w-100"
                        />
                      </Carousel.Item>
                    ))}
                  </Carousel>
                </div>

                <div className="fp-modal-carousel-bar">
                  <button
                    type="button"
                    className="fp-modal-nav-btn flex-shrink-0"
                    onClick={handlePrevSlide}
                    aria-label="Gambar proyek sebelumnya"
                  >
                    <i className="bi bi-chevron-left" aria-hidden="true" />
                  </button>
                  <div className="text-center px-2">
                    <div className="fp-mono small fw-semibold fp-accent-text">
                      0{slideIndex + 1} / 0{images.length}
                    </div>
                    {activeCaption ? (
                      <div className="small fp-text-muted">{activeCaption}</div>
                    ) : null}
                  </div>
                  <button
                    type="button"
                    className="fp-modal-nav-btn flex-shrink-0"
                    onClick={handleNextSlide}
                    aria-label="Gambar proyek berikutnya"
                  >
                    <i className="bi bi-chevron-right" aria-hidden="true" />
                  </button>
                </div>
              </div>
            ) : images[0] ? (
              <figure className="mb-4">
                <img
                  src={images[0].url}
                  alt={images[0].alt}
                  width="800"
                  height="450"
                  loading="eager"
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
                className="fp-copy-btn"
                onClick={handleCopyClick}
              >
                {copyStatus === 'copied' ? (
                  <>
                    <i className="bi bi-check2 me-2 text-success" aria-hidden="true" />
                    <span>Tautan Tersalin</span>
                  </>
                ) : copyStatus === 'error' ? (
                  <>
                    <i className="bi bi-exclamation-circle me-2 text-danger" aria-hidden="true" />
                    <span>Gagal Menyalin</span>
                  </>
                ) : (
                  <>
                    <i className="bi bi-clipboard me-2" aria-hidden="true" />
                    <span>Salin Tautan</span>
                  </>
                )}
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
