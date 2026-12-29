import { useCallback, useEffect, useState } from 'react';
import {
  Badge,
  Button,
  Col,
  Container,
  Nav,
  Navbar,
  Row,
  Spinner,
  Toast,
  ToastContainer,
} from 'react-bootstrap';
import { fetchCurrentAdmin, logoutAdmin } from '../lib/api';
import { applyTheme, getInitialTheme } from '../lib/theme';
import AdminLogin from '../components/admin/AdminLogin';
import AdminOverview from '../components/admin/AdminOverview';
import ProjectsManager from '../components/admin/ProjectsManager';
import CategoriesManager from '../components/admin/CategoriesManager';
import ProfileFocusEditor from '../components/admin/ProfileFocusEditor';
import TimelineEditor from '../components/admin/TimelineEditor';
import SkillsEditor from '../components/admin/SkillsEditor';
import ReportsEditor from '../components/admin/ReportsEditor';
import MessagesInbox from '../components/admin/MessagesInbox';
import BrandLogo from '../components/layout/BrandLogo';

const ADMIN_SECTIONS = [
  { key: 'overview', label: 'Ringkasan', icon: 'bi-speedometer2' },
  { key: 'projects', label: 'Proyek', icon: 'bi-kanban' },
  { key: 'categories', label: 'Kategori', icon: 'bi-tags' },
  { key: 'profile', label: 'Profil & Fokus', icon: 'bi-person-badge' },
  { key: 'timeline', label: 'Timeline', icon: 'bi-clock-history' },
  { key: 'skills', label: 'Skills', icon: 'bi-layers' },
  { key: 'reports', label: 'Laporan Praktikum', icon: 'bi-journal-text' },
  { key: 'messages', label: 'Pesan Masuk', icon: 'bi-envelope' },
];

export default function AdminPage() {
  const [theme, setTheme] = useState(getInitialTheme);
  const [checkingSession, setCheckingSession] = useState(true);
  const [session, setSession] = useState(null); // { user, csrfToken }
  const [sessionNotice, setSessionNotice] = useState('');
  const [activeSection, setActiveSection] = useState('overview');
  const [toast, setToast] = useState({ show: false, variant: 'success', title: '', message: '' });

  useEffect(() => {
    applyTheme(theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  useEffect(() => {
    let active = true;
    async function verifySession() {
      try {
        const res = await fetchCurrentAdmin();
        if (!active) return;
        if (res?.data?.user && res?.data?.csrfToken) {
          setSession(res.data);
        }
      } catch {
        // Tidak ada sesi aktif; tampilkan layar login
      } finally {
        if (active) setCheckingSession(false);
      }
    }
    verifySession();
    return () => {
      active = false;
    };
  }, []);

  const notify = useCallback((variant, title, message) => {
    setToast({ show: true, variant, title, message });
  }, []);

  const handleUnauthorized = useCallback(() => {
    setSession(null);
    setSessionNotice('Sesi admin telah berakhir atau tidak valid. Silakan login kembali.');
  }, []);

  const handleLoginSuccess = (authData) => {
    setSessionNotice('');
    setSession(authData);
    setActiveSection('overview');
  };

  const handleLogout = async () => {
    try {
      await logoutAdmin(session?.csrfToken);
    } catch {
      // Tetap bersihkan sesi lokal di memory
    } finally {
      setSession(null);
      setSessionNotice('');
    }
  };

  if (checkingSession) {
    return (
      <div className="min-vh-100 d-flex align-items-center justify-content-center">
        <Spinner animation="border" size="sm" className="me-2" />
        <span className="fp-text-muted small">Memeriksa sesi CMS...</span>
      </div>
    );
  }

  if (!session) {
    return (
      <AdminLogin
        onSuccess={handleLoginSuccess}
        sessionNotice={sessionNotice}
        theme={theme}
        onToggleTheme={toggleTheme}
      />
    );
  }

  const renderSection = () => {
    switch (activeSection) {
      case 'overview':
        return (
          <AdminOverview
            onNavigate={setActiveSection}
            onUnauthorized={handleUnauthorized}
          />
        );
      case 'projects':
        return (
          <ProjectsManager
            csrfToken={session.csrfToken}
            onNotify={notify}
            onUnauthorized={handleUnauthorized}
          />
        );
      case 'categories':
        return (
          <CategoriesManager
            csrfToken={session.csrfToken}
            onNotify={notify}
            onUnauthorized={handleUnauthorized}
          />
        );
      case 'profile':
        return (
          <ProfileFocusEditor
            csrfToken={session.csrfToken}
            onNotify={notify}
            onUnauthorized={handleUnauthorized}
          />
        );
      case 'timeline':
        return (
          <TimelineEditor
            csrfToken={session.csrfToken}
            onNotify={notify}
            onUnauthorized={handleUnauthorized}
          />
        );
      case 'skills':
        return (
          <SkillsEditor
            csrfToken={session.csrfToken}
            onNotify={notify}
            onUnauthorized={handleUnauthorized}
          />
        );
      case 'reports':
        return (
          <ReportsEditor
            csrfToken={session.csrfToken}
            onNotify={notify}
            onUnauthorized={handleUnauthorized}
          />
        );
      case 'messages':
        return (
          <MessagesInbox
            csrfToken={session.csrfToken}
            onNotify={notify}
            onUnauthorized={handleUnauthorized}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div className="min-vh-100 d-flex flex-column">
      <Navbar className="fp-navbar border-bottom sticky-top">
        <Container fluid="xl">
          <Navbar.Brand href="admin.html" className="fp-brand">
            <span className="fp-brand-mark" aria-hidden="true">
              <BrandLogo />
            </span>
            <span>CMS Dashboard</span>
          </Navbar.Brand>

          <div className="d-flex align-items-center gap-2">
            <a
              href="index.html"
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-outline-secondary btn-sm d-none d-sm-inline-flex align-items-center gap-1"
            >
              <i className="bi bi-box-arrow-up-right" aria-hidden="true" />
              <span>Lihat Website</span>
            </a>

            <button
              type="button"
              className="fp-theme-toggle"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'Aktifkan mode terang' : 'Aktifkan mode gelap'}
            >
              <i className={`bi ${theme === 'dark' ? 'bi-sun' : 'bi-moon-stars'}`} aria-hidden="true" />
            </button>

            <Badge bg="secondary" className="d-none d-md-inline-flex align-items-center gap-1 py-2 px-3">
              <i className="bi bi-person-circle" aria-hidden="true" />
              <span>{session.user.displayName}</span>
            </Badge>

            <Button variant="outline-danger" size="sm" onClick={handleLogout}>
              <i className="bi bi-box-arrow-right me-1" aria-hidden="true" />
              <span className="d-none d-sm-inline">Keluar</span>
            </Button>
          </div>
        </Container>
      </Navbar>

      <Container fluid="xl" className="py-4 flex-grow-1">
        <Row className="g-4 align-items-start">
          <Col lg={3}>
            <aside className="fp-admin-sidebar p-3" aria-label="Menu navigasi CMS">
              <div className="small fw-semibold fp-text-muted px-2 pb-2 mb-2 border-bottom d-none d-lg-block">
                Manajemen Konten
              </div>
              <Nav className="flex-row flex-lg-column gap-1 flex-nowrap overflow-auto pb-1 pb-lg-0">
                {ADMIN_SECTIONS.map((item) => {
                  const isActive = activeSection === item.key;
                  return (
                    <Nav.Link
                      key={item.key}
                      as="button"
                      type="button"
                      onClick={() => setActiveSection(item.key)}
                      className={`fp-admin-nav-btn ${isActive ? 'active' : ''}`}
                    >
                      <i className={`bi ${item.icon} me-2`} aria-hidden="true" />
                      <span className="text-nowrap">{item.label}</span>
                    </Nav.Link>
                  );
                })}
              </Nav>
            </aside>
          </Col>

          <Col lg={9}>
            <main id="admin-main">{renderSection()}</main>
          </Col>
        </Row>
      </Container>

      <ToastContainer position="bottom-end" className="p-3 position-fixed fp-toast-container">
        <Toast
          show={toast.show}
          onClose={() => setToast((prev) => ({ ...prev, show: false }))}
          delay={4000}
          autohide
        >
          <Toast.Header>
            <i
              className={`bi ${
                toast.variant === 'danger'
                  ? 'bi-x-circle text-danger'
                  : 'bi-check-circle text-success'
              } me-2`}
              aria-hidden="true"
            />
            <strong className="me-auto">{toast.title}</strong>
          </Toast.Header>
          <Toast.Body className="small">{toast.message}</Toast.Body>
        </Toast>
      </ToastContainer>
    </div>
  );
}
