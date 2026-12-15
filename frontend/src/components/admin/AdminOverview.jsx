import { useCallback, useEffect, useState } from 'react';
import { Alert, Button, Card, Col, Row, Spinner } from 'react-bootstrap';
import { fetchAdminStats } from '../../lib/api';

function formatTimestamp(isoString) {
  if (!isoString) return 'Belum tercatat';
  try {
    return new Intl.DateTimeFormat('id-ID', {
      dateStyle: 'medium',
      timeStyle: 'short',
    }).format(new Date(isoString));
  } catch {
    return isoString;
  }
}

export default function AdminOverview({ onNavigate, onUnauthorized }) {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadStats = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetchAdminStats();
      setStats(res.data);
    } catch (err) {
      if (err.status === 401) {
        onUnauthorized();
        return;
      }
      setError(err.message || 'Gagal memuat ringkasan statistik CMS.');
    } finally {
      setLoading(false);
    }
  }, [onUnauthorized]);

  useEffect(() => {
    loadStats();
  }, [loadStats]);

  if (loading) {
    return (
      <div className="py-5 text-center">
        <Spinner animation="border" size="sm" className="me-2" />
        <span className="fp-text-muted">Memuat ringkasan CMS...</span>
      </div>
    );
  }

  if (error) {
    return (
      <Alert variant="danger" className="d-flex justify-content-between align-items-center">
        <span>{error}</span>
        <Button size="sm" variant="outline-danger" onClick={loadStats}>
          Muat Ulang
        </Button>
      </Alert>
    );
  }

  const statCards = [
    {
      label: 'Total Proyek',
      value: stats?.projectsCount ?? 0,
      icon: 'bi-kanban',
      action: 'projects',
      actionLabel: 'Kelola Proyek',
    },
    {
      label: 'Kategori Portofolio',
      value: stats?.categoriesCount ?? 0,
      icon: 'bi-tags',
      action: 'categories',
      actionLabel: 'Kelola Kategori',
    },
    {
      label: 'Total Pesan Masuk',
      value: stats?.totalMessages ?? 0,
      icon: 'bi-envelope',
      action: 'messages',
      actionLabel: 'Buka Kotak Masuk',
    },
    {
      label: 'Pesan Belum Dibaca',
      value: stats?.unreadMessages ?? 0,
      icon: 'bi-envelope-exclamation',
      action: 'messages',
      actionLabel: 'Tinjau Pesan',
    },
  ];

  return (
    <div className="d-flex flex-column gap-4">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2">
        <div>
          <h2 className="fp-heading-md mb-1">Ringkasan Sistem CMS</h2>
          <p className="small fp-text-muted mb-0">
            Pembaruan konten terakhir: {formatTimestamp(stats?.lastContentUpdatedAt)}
          </p>
        </div>
        <Button variant="outline-secondary" size="sm" onClick={loadStats}>
          <i className="bi bi-arrow-clockwise me-1" aria-hidden="true" />
          Segarkan
        </Button>
      </div>

      <Row className="g-3">
        {statCards.map((card) => (
          <Col key={card.label} xs={12} sm={6} xl={3}>
            <Card className="fp-card h-100">
              <Card.Body className="p-4 d-flex flex-column justify-content-between gap-3">
                <div className="d-flex justify-content-between align-items-start gap-2">
                  <div>
                    <div className="small fp-text-muted mb-1">{card.label}</div>
                    <div className="fs-3 fw-semibold fp-mono">{card.value}</div>
                  </div>
                  <span className="fp-icon-box" aria-hidden="true">
                    <i className={`bi ${card.icon}`} />
                  </span>
                </div>
                <Button
                  size="sm"
                  variant="outline-secondary"
                  className="align-self-start"
                  onClick={() => onNavigate(card.action)}
                >
                  {card.actionLabel}
                </Button>
              </Card.Body>
            </Card>
          </Col>
        ))}
      </Row>

      <Row className="g-4">
        <Col lg={7}>
          <Card className="fp-card h-100">
            <Card.Body className="p-4">
              <h3 className="h6 mb-3">Aksi Cepat Manajemen Konten</h3>
              <div className="d-flex flex-wrap gap-2">
                <Button variant="primary" size="sm" onClick={() => onNavigate('projects')}>
                  <i className="bi bi-plus-circle me-1" aria-hidden="true" />
                  Kelola Proyek
                </Button>
                <Button variant="outline-secondary" size="sm" onClick={() => onNavigate('profile')}>
                  <i className="bi bi-person-badge me-1" aria-hidden="true" />
                  Edit Profil &amp; Fokus
                </Button>
                <Button variant="outline-secondary" size="sm" onClick={() => onNavigate('timeline')}>
                  <i className="bi bi-clock-history me-1" aria-hidden="true" />
                  Edit Timeline &amp; Prestasi
                </Button>
                <Button variant="outline-secondary" size="sm" onClick={() => onNavigate('skills')}>
                  <i className="bi bi-bar-chart-steps me-1" aria-hidden="true" />
                  Edit Keahlian
                </Button>
                <Button variant="outline-secondary" size="sm" onClick={() => onNavigate('reports')}>
                  <i className="bi bi-journal-text me-1" aria-hidden="true" />
                  Laporan Praktikum
                </Button>
              </div>
            </Card.Body>
          </Card>
        </Col>

        <Col lg={5}>
          <Card className="fp-card h-100">
            <Card.Body className="p-4">
              <h3 className="h6 mb-3">Pratinjau Halaman Publik</h3>
              <div className="d-flex flex-wrap gap-2">
                <a href="index.html" target="_blank" rel="noopener noreferrer" className="btn btn-outline-secondary btn-sm">
                  Home
                </a>
                <a href="about.html" target="_blank" rel="noopener noreferrer" className="btn btn-outline-secondary btn-sm">
                  About
                </a>
                <a href="portofolio.html" target="_blank" rel="noopener noreferrer" className="btn btn-outline-secondary btn-sm">
                  Portfolio
                </a>
                <a href="report.html" target="_blank" rel="noopener noreferrer" className="btn btn-outline-secondary btn-sm">
                  Report
                </a>
                <a href="kontak.html" target="_blank" rel="noopener noreferrer" className="btn btn-outline-secondary btn-sm">
                  Contact
                </a>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </div>
  );
}
