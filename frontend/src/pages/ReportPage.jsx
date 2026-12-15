import { useMemo, useState } from 'react';
import { Badge, Button, Card, Col, Container, Form, Row, Toast, ToastContainer } from 'react-bootstrap';
import Layout from '../components/layout/Layout';
import PracticumTabs from '../components/report/PracticumTabs';
import ReportDetailModal from '../components/report/ReportDetailModal';
import { useSiteContent } from '../lib/SiteContentContext';

function isSafeReportUrl(url = '') {
  const trimmed = String(url).trim();
  return (
    trimmed.startsWith('https://') ||
    trimmed.startsWith('http://') ||
    trimmed.startsWith('/')
  );
}

function formatWeekCode(weekNumber) {
  const num = Number(weekNumber);
  if (!Number.isFinite(num) || num <= 0) return 'Pekan';
  return `Pekan ${String(num).padStart(2, '0')}`;
}

function getFileIcon(fileType = '') {
  const type = String(fileType).toLowerCase();
  if (type.includes('pdf')) return 'bi-file-earmark-pdf';
  if (type.includes('doc')) return 'bi-file-earmark-word';
  if (type.includes('github')) return 'bi-github';
  if (type.includes('drive')) return 'bi-cloud-arrow-down';
  if (type.includes('notion')) return 'bi-journal-richtext';
  return 'bi-file-earmark-text';
}

function normalizePublishedPracticums(rawList) {
  if (!Array.isArray(rawList)) return [];

  return rawList
    .filter((item) => item && typeof item === 'object' && item.published !== false && item.name)
    .map((item, idx) => {
      const weeks = Array.isArray(item.weeks)
        ? item.weeks
            .filter((w) => w && typeof w === 'object' && w.published !== false && w.title)
            .map((w, wIdx) => ({
              id: w.id || `${item.id || idx}-w-${wIdx + 1}`,
              weekNumber: Number(w.weekNumber) || wIdx + 1,
              title: String(w.title || '').trim(),
              date: String(w.date || '').trim(),
              summary: String(w.summary || '').trim(),
              fileUrl: String(w.fileUrl || '').trim(),
              fileType: String(w.fileType || 'PDF').trim(),
              repoUrl: String(w.repoUrl || '').trim(),
              published: w.published !== false,
            }))
            .sort((a, b) => a.weekNumber - b.weekNumber)
        : [];

      return {
        id: item.id || `praktikum-${idx + 1}`,
        name: String(item.name || '').trim(),
        courseCode: String(item.courseCode || '').trim(),
        semester: String(item.semester || '').trim(),
        description: String(item.description || '').trim(),
        published: item.published !== false,
        weeks,
      };
    });
}

function ReportPageContent() {
  const { practicumReports } = useSiteContent();
  const [activePracticum, setActivePracticum] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedItem, setSelectedItem] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [toastState, setToastState] = useState({
    show: false,
    variant: 'success',
    title: '',
    message: '',
  });

  const practicums = useMemo(
    () => normalizePublishedPracticums(practicumReports),
    [practicumReports]
  );

  const totalWeeks = useMemo(
    () => practicums.reduce((sum, item) => sum + item.weeks.length, 0),
    [practicums]
  );

  const latestSemester = useMemo(() => {
    const found = practicums.find((item) => item.semester);
    return found?.semester || 'Semester Depan';
  }, [practicums]);

  const effectiveActiveTab = useMemo(() => {
    if (activePracticum === 'all') return 'all';
    return practicums.some((item) => item.id === activePracticum) ? activePracticum : 'all';
  }, [activePracticum, practicums]);

  const filteredPracticums = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return practicums
      .filter((item) => effectiveActiveTab === 'all' || item.id === effectiveActiveTab)
      .map((item) => {
        if (!q) return item;
        const practicumMatches =
          item.name.toLowerCase().includes(q) ||
          item.courseCode.toLowerCase().includes(q) ||
          item.semester.toLowerCase().includes(q) ||
          item.description.toLowerCase().includes(q);

        if (practicumMatches) return item;

        const matchingWeeks = item.weeks.filter(
          (w) =>
            w.title.toLowerCase().includes(q) ||
            w.summary.toLowerCase().includes(q) ||
            formatWeekCode(w.weekNumber).toLowerCase().includes(q) ||
            w.fileType.toLowerCase().includes(q)
        );
        return { ...item, weeks: matchingWeeks };
      })
      .filter((item) => !q || item.weeks.length > 0 || item.name.toLowerCase().includes(q));
  }, [practicums, effectiveActiveTab, searchQuery]);

  const visibleWeeksCount = useMemo(
    () => filteredPracticums.reduce((sum, item) => sum + item.weeks.length, 0),
    [filteredPracticums]
  );

  const handleOpenDetail = (practicum, week) => {
    setSelectedItem({ practicum, week });
    setModalOpen(true);
  };

  const handleCopyUrl = async (url, label) => {
    try {
      await navigator.clipboard.writeText(url);
      setToastState({
        show: true,
        variant: 'success',
        title: 'Tautan Disalin',
        message: `Tautan laporan ${label} telah disalin ke clipboard.`,
      });
      return true;
    } catch {
      setToastState({
        show: true,
        variant: 'danger',
        title: 'Gagal Menyalin',
        message: 'Browser membatasi akses clipboard. Buka tautan laporan secara langsung.',
      });
      return false;
    }
  };

  return (
    <>
      <section className="fp-page-header fp-band" aria-labelledby="report-page-heading">
        <Container>
          <Row className="align-items-center gy-4">
            <Col lg={8}>
              <div className="mb-2">
                <span className="fp-eyebrow">Arsip Akademik</span>
              </div>
              <h1 id="report-page-heading" className="fp-page-title mb-3">
                Laporan Praktikum
              </h1>
              <p className="fp-text-muted mb-0">
                Arsip laporan praktikum S1 Informatika Universitas Andalas, disusun per mata
                praktikum dan urutan pekan kuliah.
              </p>
            </Col>
            <Col lg={4}>
              <div className="fp-header-metrics">
                <div className="fp-header-metric">
                  <div className="fp-header-metric-label">Mata Praktikum</div>
                  <div className="fp-header-metric-value fp-mono">
                    {practicums.length} praktikum
                  </div>
                </div>
                <div className="fp-header-metric">
                  <div className="fp-header-metric-label">Laporan Pekan</div>
                  <div className="fp-header-metric-value fp-mono">{totalWeeks} pekan</div>
                </div>
                <div className="fp-header-metric">
                  <div className="fp-header-metric-label">Periode</div>
                  <div className="fp-header-metric-value">{latestSemester}</div>
                </div>
                <div className="fp-header-metric">
                  <div className="fp-header-metric-label">Status Arsip</div>
                  <div className="fp-header-metric-value">
                    {practicums.length > 0 ? 'Aktif Terpublikasi' : 'Siap Digunakan'}
                  </div>
                </div>
              </div>
            </Col>
          </Row>
        </Container>
      </section>

      <section className="fp-section" aria-label="Daftar laporan praktikum">
        <Container>
          {practicums.length === 0 ? (
            <Card className="fp-card">
                <Card.Body className="p-4 p-lg-5">
                  <Row className="gy-4 align-items-start">
                    <Col lg={7}>
                      <div className="d-flex align-items-center gap-3 mb-3">
                        <span className="fp-icon-box" aria-hidden="true">
                          <i className="bi bi-journal-text" />
                        </span>
                        <Badge bg="" className="fp-badge-category">
                          Menunggu Semester Depan
                        </Badge>
                      </div>
                      <h2 className="fp-heading-md mb-3">
                        Belum Ada Laporan Praktikum Terunggah
                      </h2>
                      <p className="fp-text-lead mb-4">
                        Halaman ini telah disiapkan sebagai arsip resmi laporan praktikum untuk
                        semester mendatang. Setiap mata praktikum dan laporan per pekan akan tampil
                        otomatis di sini segera setelah ditambahkan melalui CMS.
                      </p>
                      <div className="d-flex flex-wrap gap-2">
                        <a href="portofolio.html" className="btn btn-primary btn-sm">
                          <i className="bi bi-kanban" aria-hidden="true" />
                          <span>Lihat Portofolio Proyek</span>
                        </a>
                        <a href="about.html" className="btn btn-outline-secondary btn-sm">
                          <i className="bi bi-person" aria-hidden="true" />
                          <span>Tentang Saya</span>
                        </a>
                      </div>
                    </Col>

                    <Col lg={5}>
                      <div className="fp-report-blueprint p-4">
                        <div className="small fw-semibold fp-mono mb-3">
                          Struktur Arsip Terencana
                        </div>
                        <div className="fp-quiet-list">
                          <div className="fp-report-blueprint-row">
                            <span className="fp-mono small fw-semibold">01</span>
                            <div>
                              <div className="small fw-semibold">Kelompok Mata Praktikum</div>
                              <div className="small fp-text-muted">
                                Setiap praktikum dibuat sebagai entri terpisah (mis. Praktikum A,
                                Praktikum B).
                              </div>
                            </div>
                          </div>
                          <div className="fp-report-blueprint-row">
                            <span className="fp-mono small fw-semibold">02</span>
                            <div>
                              <div className="small fw-semibold">Field Laporan per Pekan</div>
                              <div className="small fp-text-muted">
                                Di dalam tiap praktikum tersedia slot laporan Pekan 01, Pekan 02,
                                dan seterusnya beserta tautan berkas &amp; kode.
                              </div>
                            </div>
                          </div>
                          <div className="fp-report-blueprint-row">
                            <span className="fp-mono small fw-semibold">03</span>
                            <div>
                              <div className="small fw-semibold">Terintegrasi CMS Admin</div>
                              <div className="small fp-text-muted">
                                Pengelolaan mata praktikum dan pembaruan laporan mingguan dilakukan
                                langsung dari panel CMS.
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </Col>
                  </Row>
                </Card.Body>
              </Card>
          ) : (
            <>
              <div className="fp-filter-bar mb-4">
                <PracticumTabs
                  practicums={practicums}
                  activePracticum={effectiveActiveTab}
                  totalWeeks={totalWeeks}
                  onSelect={setActivePracticum}
                />

                <div className="fp-report-search-wrap">
                  <Form.Control
                    type="search"
                    size="sm"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Cari modul, topik, atau pekan..."
                    aria-label="Cari laporan praktikum"
                  />
                </div>
              </div>

              <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4 small fp-mono fp-text-muted">
                <span>
                  Menampilkan {filteredPracticums.length} praktikum · {visibleWeeksCount} laporan
                  pekan
                </span>
                {searchQuery ? (
                  <Button
                    type="button"
                    size="sm"
                    variant="outline-secondary"
                    onClick={() => setSearchQuery('')}
                  >
                    Reset Pencarian
                  </Button>
                ) : null}
              </div>

              {filteredPracticums.length === 0 ? (
                <Card className="fp-card">
                  <Card.Body className="p-5 text-center">
                    <i className="bi bi-search fs-4 fp-text-muted d-block mb-2" aria-hidden="true" />
                    <p className="fw-semibold mb-1">Laporan tidak ditemukan</p>
                    <p className="small fp-text-muted mb-3">
                      Tidak ada praktikum atau laporan pekan yang cocok dengan kata kunci &ldquo;
                      {searchQuery}&rdquo;.
                    </p>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline-secondary"
                      onClick={() => {
                        setSearchQuery('');
                        setActivePracticum('all');
                      }}
                    >
                      Tampilkan Semua Laporan
                    </Button>
                  </Card.Body>
                </Card>
              ) : (
                <div className="d-flex flex-column gap-4">
                  {filteredPracticums.map((practicum) => (
                    <Card key={practicum.id} className="fp-card">
                        <Card.Body className="p-4">
                          <div className="d-flex flex-wrap justify-content-between align-items-start gap-3 pb-3 mb-3 border-bottom">
                            <div>
                              <div className="d-flex flex-wrap align-items-center gap-2 mb-2">
                                {practicum.courseCode ? (
                                  <Badge bg="" className="fp-badge-category fp-mono">
                                    {practicum.courseCode}
                                  </Badge>
                                ) : null}
                                {practicum.semester ? (
                                  <span className="small fp-mono fp-text-muted">
                                    {practicum.semester}
                                  </span>
                                ) : null}
                              </div>
                              <h2 className="fp-heading-sm mb-1">{practicum.name}</h2>
                              {practicum.description ? (
                                <p className="small fp-text-muted mb-0 fp-report-group-desc">
                                  {practicum.description}
                                </p>
                              ) : null}
                            </div>

                            <div className="fp-mono small fp-report-count-pill">
                              {practicum.weeks.length} pekan
                            </div>
                          </div>

                          {practicum.weeks.length === 0 ? (
                            <div className="py-3 small fp-text-muted">
                              <i className="bi bi-hourglass-split me-2" aria-hidden="true" />
                              Belum ada laporan pekan yang dipublikasikan untuk praktikum ini.
                            </div>
                          ) : (
                            <div className="fp-report-week-list">
                              {practicum.weeks.map((week) => {
                                const hasFile = isSafeReportUrl(week.fileUrl);
                                const hasRepo = isSafeReportUrl(week.repoUrl);
                                return (
                                  <div key={week.id} className="fp-report-week-row">
                                    <div className="fp-report-week-meta">
                                      <span className="fp-badge-category fp-mono">
                                        {formatWeekCode(week.weekNumber)}
                                      </span>
                                      {week.date ? (
                                        <span className="small fp-mono fp-text-muted">
                                          {week.date}
                                        </span>
                                      ) : null}
                                    </div>

                                    <div className="fp-report-week-body">
                                      <div className="d-flex flex-wrap align-items-center gap-2 mb-1">
                                        <h3 className="h6 mb-0">{week.title}</h3>
                                        {week.fileType ? (
                                          <span className="fp-report-type-tag fp-mono">
                                            <i
                                              className={`bi ${getFileIcon(week.fileType)} me-1`}
                                              aria-hidden="true"
                                            />
                                            {week.fileType}
                                          </span>
                                        ) : null}
                                      </div>
                                      {week.summary ? (
                                        <p className="small fp-text-muted mb-0 fp-report-week-summary">
                                          {week.summary}
                                        </p>
                                      ) : null}
                                    </div>

                                    <div className="fp-report-week-actions">
                                      <Button
                                        type="button"
                                        size="sm"
                                        variant="outline-secondary"
                                        onClick={() => handleOpenDetail(practicum, week)}
                                      >
                                        Detail
                                      </Button>
                                      {hasFile ? (
                                        <a
                                          href={week.fileUrl}
                                          target="_blank"
                                          rel="noopener noreferrer"
                                          className="btn btn-primary btn-sm"
                                        >
                                          <i
                                            className="bi bi-box-arrow-up-right"
                                            aria-hidden="true"
                                          />
                                          <span>Laporan</span>
                                        </a>
                                      ) : (
                                        <span className="small fp-mono fp-text-muted">
                                          Belum diunggah
                                        </span>
                                      )}
                                      {hasRepo ? (
                                        <a
                                          href={week.repoUrl}
                                          target="_blank"
                                          rel="noopener noreferrer"
                                          className="btn btn-outline-secondary btn-sm"
                                          aria-label={`Source code ${week.title}`}
                                          title="Source Code"
                                        >
                                          <i className="bi bi-github" aria-hidden="true" />
                                        </a>
                                      ) : null}
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          )}
                        </Card.Body>
                      </Card>
                  ))}
                </div>
              )}
            </>
          )}
        </Container>
      </section>

      <ReportDetailModal
        item={selectedItem}
        show={modalOpen}
        onHide={() => setModalOpen(false)}
        onCopyUrl={handleCopyUrl}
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
    </>
  );
}

export default function ReportPage() {
  return (
    <Layout activePage="report" breadcrumbLabel="Report">
      <ReportPageContent />
    </Layout>
  );
}
