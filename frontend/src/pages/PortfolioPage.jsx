import { useEffect, useMemo, useState } from 'react';
import { Alert, Col, Container, Row, Spinner, Toast, ToastContainer } from 'react-bootstrap';
import { motion } from 'motion/react';
import Layout from '../components/layout/Layout';
import CategoryTabs from '../components/portfolio/CategoryTabs';
import ProjectGrid from '../components/portfolio/ProjectGrid';
import ProjectModal from '../components/portfolio/ProjectModal';
import { EASE_SMOOTH, StaggerGroup, StaggerItem } from '../components/motion/MotionPrimitives';
import { fetchProjectDetail, fetchProjects } from '../lib/api';
import { fallbackCategories, fallbackProjects } from '../data/fallbackProjects';

export default function PortfolioPage() {
  const [projects, setProjects] = useState(fallbackProjects);
  const [categories, setCategories] = useState(fallbackCategories);
  const [activeCategory, setActiveCategory] = useState('all');
  const [loadingList, setLoadingList] = useState(true);
  const [usingFallback, setUsingFallback] = useState(false);

  const [selectedProject, setSelectedProject] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [loadingDetail, setLoadingDetail] = useState(false);

  const [toastState, setToastState] = useState({ show: false, title: '', message: '' });

  useEffect(() => {
    let active = true;

    async function loadAllProjects() {
      setLoadingList(true);
      try {
        const res = await fetchProjects({ limit: 50 });
        if (!active) return;
        if (Array.isArray(res.data) && res.data.length > 0) {
          setProjects(res.data);
          if (Array.isArray(res.meta?.categories) && res.meta.categories.length > 0) {
            setCategories(res.meta.categories);
          }
          setUsingFallback(false);
        }
      } catch {
        if (!active) return;
        setUsingFallback(true);
      } finally {
        if (active) setLoadingList(false);
      }
    }

    loadAllProjects();
    return () => {
      active = false;
    };
  }, []);

  const filteredProjects = useMemo(() => {
    if (activeCategory === 'all') return projects;
    return projects.filter((p) => p.category?.slug === activeCategory);
  }, [projects, activeCategory]);

  const handleOpenDetail = async (projectSummary) => {
    const localFallback = fallbackProjects.find((item) => item.slug === projectSummary.slug);
    setSelectedProject(localFallback || projectSummary);
    setModalOpen(true);

    if (usingFallback) return;

    setLoadingDetail(true);
    try {
      const res = await fetchProjectDetail(projectSummary.slug);
      if (res.data) {
        const merged = {
          ...res.data,
          images:
            res.data.images && res.data.images.length > 1
              ? res.data.images
              : localFallback?.images || res.data.images,
        };
        setSelectedProject(merged);
      }
    } catch {
      if (localFallback) setSelectedProject(localFallback);
    } finally {
      setLoadingDetail(false);
    }
  };

  const handleCopyRepo = async (url, title) => {
    try {
      await navigator.clipboard.writeText(url);
      setToastState({
        show: true,
        title: 'Tautan Disalin',
        message: `URL repositori ${title} telah disalin ke clipboard.`,
      });
    } catch {
      setToastState({
        show: true,
        title: 'Gagal Menyalin',
        message: 'Browser membatasi akses clipboard. Buka tautan GitHub secara langsung.',
      });
    }
  };

  return (
    <Layout activePage="portfolio" breadcrumbLabel="Portfolio">
      <section className="fp-page-header fp-band" aria-labelledby="portfolio-heading">
        <Container>
          <Row className="align-items-center gy-4">
            <Col lg={8}>
              <StaggerGroup immediate stagger={0.07}>
                <StaggerItem>
                  <p className="fp-section-eyebrow mb-2">Karya &amp; Repositori</p>
                </StaggerItem>
                <StaggerItem>
                  <h1 id="portfolio-heading" className="fp-page-title mb-3">
                    Portofolio Proyek ({projects.length})
                  </h1>
                </StaggerItem>
                <StaggerItem>
                  <p className="fp-text-muted mb-0">
                    Repositori orisinal &amp; kolaborasi utama dari akun GitHub{' '}
                    <span className="fp-mono">@kar1mmmm</span>. Gunakan tab kategori untuk menyaring
                    dan klik kartu proyek untuk melihat rinciannya.
                  </p>
                </StaggerItem>
              </StaggerGroup>
            </Col>
            <Col lg={4}>
              <motion.div
                className="fp-page-summary"
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: 0.14, ease: EASE_SMOOTH }}
              >
                {categories.map((cat) => (
                  <div key={cat.slug} className="fp-summary-row">
                    <span className="fp-text-muted">{cat.name}</span>
                    <span className="fp-mono fw-semibold">{cat.count} proyek</span>
                  </div>
                ))}
              </motion.div>
            </Col>
          </Row>
        </Container>
      </section>

      <section className="fp-section" aria-label="Daftar proyek portofolio">
        <Container>
          {usingFallback ? (
            <Alert variant="warning" className="mb-4 small d-flex align-items-center gap-2">
              <i className="bi bi-info-circle" aria-hidden="true" />
              <span>
                Server API lokal tidak terdeteksi — menampilkan data cadangan lokal ({projects.length} repositori
                nyata). Jalankan server backend untuk mengambil data langsung dari MySQL.
              </span>
            </Alert>
          ) : null}

          <div className="fp-filter-bar">
            <CategoryTabs
              categories={categories}
              activeCategory={activeCategory}
              totalCount={projects.length}
              onSelect={setActiveCategory}
            />
            <div className="small fp-mono fp-text-muted">
              Menampilkan {filteredProjects.length} dari {projects.length} proyek
            </div>
          </div>

          {loadingList ? (
            <div className="py-5 text-center">
              <Spinner animation="border" role="status" size="sm" className="me-2" />
              <span className="fp-text-muted">Memuat daftar proyek...</span>
            </div>
          ) : (
            <ProjectGrid
              projects={filteredProjects}
              onOpenDetail={handleOpenDetail}
              featureFirst={activeCategory === 'all'}
            />
          )}
        </Container>
      </section>

      <ProjectModal
        project={selectedProject}
        loading={loadingDetail}
        show={modalOpen}
        onHide={() => setModalOpen(false)}
        onCopyRepo={handleCopyRepo}
      />

      <ToastContainer position="bottom-end" className="p-3 position-fixed fp-toast-container">
        <Toast
          show={toastState.show}
          onClose={() => setToastState((prev) => ({ ...prev, show: false }))}
          delay={3500}
          autohide
        >
          <Toast.Header>
            <i className="bi bi-check-circle fp-accent-text me-2" aria-hidden="true" />
            <strong className="me-auto">{toastState.title}</strong>
          </Toast.Header>
          <Toast.Body className="small">{toastState.message}</Toast.Body>
        </Toast>
      </ToastContainer>
    </Layout>
  );
}
