import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Button, Col, Container, Row, Spinner, Toast, ToastContainer } from 'react-bootstrap';
import Layout from '../components/layout/Layout';
import CategoryTabs from '../components/portfolio/CategoryTabs';
import ProjectGrid from '../components/portfolio/ProjectGrid';
import FloatingPreviewList from '../components/portfolio/FloatingPreviewList';
import ProjectModal from '../components/portfolio/ProjectModal';
import { AnimatedCounter } from '../components/motion/MotionPrimitives';
import { fetchProjectDetail, fetchProjects } from '../lib/api';
import {
  fallbackCategories,
  fallbackProjects,
  normalizeProjectMedia,
} from '../data/fallbackProjects';

function getInitialPortfolioQuery() {
  if (typeof window === 'undefined') return { category: 'all', projectSlug: '' };
  const params = new URLSearchParams(window.location.search);
  const cat = params.get('category') || 'all';
  const validCategory =
    cat === 'all' || fallbackCategories.some((c) => c.slug === cat) ? cat : 'all';
  return {
    category: validCategory,
    projectSlug: params.get('project') || '',
  };
}

export default function PortfolioPage() {
  const initialQuery = useMemo(() => getInitialPortfolioQuery(), []);
  const [projects, setProjects] = useState(fallbackProjects);
  const [categories, setCategories] = useState(fallbackCategories);
  const [activeCategory, setActiveCategory] = useState(initialQuery.category);
  const [viewMode, setViewMode] = useState('showcase');
  const [showAllProjects, setShowAllProjects] = useState(false);
  const [loadingList, setLoadingList] = useState(true);
  const [usingFallback, setUsingFallback] = useState(false);

  const [selectedProject, setSelectedProject] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [loadingDetail, setLoadingDetail] = useState(false);
  const deepLinkOpenedRef = useRef(false);

  const [toastState, setToastState] = useState({
    show: false,
    variant: 'success',
    title: '',
    message: '',
  });

  const handleOpenDetail = useCallback(
    async (projectSummary, fallbackMode = usingFallback) => {
      const localFallback = fallbackProjects.find((item) => item.slug === projectSummary.slug);
      setSelectedProject(localFallback || projectSummary);
      setModalOpen(true);

      if (fallbackMode) return;

      setLoadingDetail(true);
      try {
        const res = await fetchProjectDetail(projectSummary.slug);
        if (res.data) {
          const normalized = normalizeProjectMedia(res.data);
          const merged = {
            ...normalized,
            images:
              normalized.images && normalized.images.length > 1
                ? normalized.images
                : localFallback?.images || normalized.images,
          };
          setSelectedProject(merged);
        }
      } catch {
        if (localFallback) setSelectedProject(localFallback);
      } finally {
        setLoadingDetail(false);
      }
    },
    [usingFallback]
  );

  useEffect(() => {
    let active = true;

    async function loadAllProjects() {
      setLoadingList(true);
      let loadedProjects = fallbackProjects;
      let isFallback = false;

      try {
        const res = await fetchProjects({ limit: 50 });
        if (!active) return;
        if (Array.isArray(res.data) && res.data.length > 0) {
          const normalized = res.data.map(normalizeProjectMedia);
          loadedProjects = normalized;
          setProjects(normalized);
          if (Array.isArray(res.meta?.categories) && res.meta.categories.length > 0) {
            setCategories(res.meta.categories);
          }
          setUsingFallback(false);
        }
      } catch {
        if (!active) return;
        isFallback = true;
        setUsingFallback(true);
      } finally {
        if (active) {
          setLoadingList(false);
          if (initialQuery.projectSlug && !deepLinkOpenedRef.current) {
            const target = loadedProjects.find((p) => p.slug === initialQuery.projectSlug);
            if (target) {
              deepLinkOpenedRef.current = true;
              handleOpenDetail(target, isFallback);
            }
          }
        }
      }
    }

    loadAllProjects();
    return () => {
      active = false;
    };
  }, [initialQuery.projectSlug, handleOpenDetail]);

  const filteredProjects = useMemo(() => {
    if (activeCategory === 'all') return projects;
    return projects.filter((p) => p.category?.slug === activeCategory);
  }, [projects, activeCategory]);

  const isCuratedMode = activeCategory === 'all' && !showAllProjects && filteredProjects.length > 7;
  const displayedProjects = isCuratedMode ? filteredProjects.slice(0, 7) : filteredProjects;

  const handleSelectCategory = (key) => {
    setActiveCategory(key || 'all');
  };

  const handleCopyRepo = async (url, title) => {
    try {
      await navigator.clipboard.writeText(url);
      setToastState({
        show: true,
        variant: 'success',
        title: 'Tautan Disalin',
        message: `URL repositori ${title} telah disalin ke clipboard.`,
      });
      return true;
    } catch {
      setToastState({
        show: true,
        variant: 'danger',
        title: 'Gagal Menyalin',
        message: 'Browser membatasi akses clipboard. Buka tautan GitHub secara langsung.',
      });
      return false;
    }
  };

  return (
    <Layout activePage="portfolio" breadcrumbLabel="Portfolio">
      <section className="fp-page-header fp-band" aria-labelledby="portfolio-heading">
        <Container>
          <Row className="align-items-center gy-4">
            <Col lg={8}>
              <div className="mb-2">
                <span className="fp-eyebrow">Portofolio Karya</span>
              </div>
              <h1 id="portfolio-heading" className="fp-page-title mb-3">
                Portofolio Proyek ({projects.length})
              </h1>
              <p className="fp-text-muted mb-0">
                Repositori asli dan proyek kolaborasi dari akun GitHub @kar1mmmm. Saring menurut
                kategori atau klik kartu mana saja untuk melihat rinciannya.
              </p>
            </Col>
            <Col lg={4}>
              <div className="fp-header-metrics">
                {categories.map((cat) => (
                  <div key={cat.slug} className="fp-header-metric">
                    <div className="fp-header-metric-label">{cat.name}</div>
                    <div className="fp-header-metric-value fp-mono">
                      <AnimatedCounter value={cat.count} /> repo
                    </div>
                  </div>
                ))}
              </div>
            </Col>
          </Row>
        </Container>
      </section>

      <section className="fp-section" aria-label="Daftar proyek portofolio">
        <Container>
          <div className="fp-filter-bar">
            <CategoryTabs
              categories={categories}
              activeCategory={activeCategory}
              totalCount={projects.length}
              onSelect={handleSelectCategory}
            />
            <div className="d-flex flex-wrap align-items-center gap-3">
              <div className="small fp-mono fp-text-muted d-flex flex-wrap align-items-center gap-2">
                <span>
                  Menampilkan {displayedProjects.length} dari {filteredProjects.length} proyek
                </span>
                {usingFallback ? (
                  <span role="status">· {projects.length} repo lokal</span>
                ) : null}
              </div>

              <div className="fp-view-switch" role="group" aria-label="Mode tampilan daftar proyek">
                <button
                  type="button"
                  className={`fp-view-switch-btn${viewMode === 'showcase' ? ' is-active' : ''}`}
                  aria-pressed={viewMode === 'showcase'}
                  onClick={() => setViewMode('showcase')}
                >
                  <i className="bi bi-grid" aria-hidden="true" />
                  <span>Showcase</span>
                </button>
                <button
                  type="button"
                  className={`fp-view-switch-btn${viewMode === 'index' ? ' is-active' : ''}`}
                  aria-pressed={viewMode === 'index'}
                  onClick={() => setViewMode('index')}
                >
                  <i className="bi bi-list-ul" aria-hidden="true" />
                  <span>Indeks</span>
                </button>
              </div>
            </div>
          </div>

          {loadingList ? (
            <div className="py-5 text-center">
              <Spinner animation="border" role="status" size="sm" className="me-2" />
              <span className="fp-text-muted">Memuat daftar proyek...</span>
            </div>
          ) : (
            <>
              {viewMode === 'index' ? (
                <FloatingPreviewList
                  projects={displayedProjects}
                  onSelectProject={handleOpenDetail}
                />
              ) : (
                <ProjectGrid
                  projects={displayedProjects}
                  onOpenDetail={handleOpenDetail}
                  featureFirst={activeCategory === 'all'}
                />
              )}

              {activeCategory === 'all' && filteredProjects.length > 7 ? (
                <div className="mt-5 pt-2 d-flex justify-content-center">
                  <Button
                    type="button"
                    variant="outline-secondary"
                    onClick={() => setShowAllProjects((prev) => !prev)}
                  >
                    <i
                      className={`bi ${showAllProjects ? 'bi-chevron-up' : 'bi-chevron-down'}`}
                      aria-hidden="true"
                    />
                    <span>
                      {showAllProjects
                        ? 'Tampilkan 7 Proyek Unggulan'
                        : `Tampilkan Semua ${filteredProjects.length} Proyek (+${filteredProjects.length - 7} repositori lainnya)`}
                    </span>
                  </Button>
                </div>
              ) : null}
            </>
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
            <i
              className={`bi ${
                toastState.variant === 'success'
                  ? 'bi-check-circle text-success'
                  : 'bi-exclamation-triangle text-danger'
              } me-2`}
              aria-hidden="true"
            />
            <strong className="me-auto">{toastState.title}</strong>
          </Toast.Header>
          <Toast.Body className="small">{toastState.message}</Toast.Body>
        </Toast>
      </ToastContainer>
    </Layout>
  );
}
