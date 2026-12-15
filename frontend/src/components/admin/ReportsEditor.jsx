import { useCallback, useEffect, useState } from 'react';
import { Alert, Badge, Button, Card, Col, Form, Row, Spinner } from 'react-bootstrap';
import { fetchAdminContent, updateAdminContentSection } from '../../lib/api';

const FILE_TYPE_OPTIONS = [
  'PDF',
  'Google Drive',
  'DOCX',
  'GitHub',
  'Notion',
  'Web / Lainnya',
];

function toSlugId(value) {
  return String(value || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

function createEmptyWeek(nextNumber, practicumSlug) {
  return {
    id: `${practicumSlug || 'praktikum'}-pekan-${nextNumber}-${Date.now().toString(36)}`,
    weekNumber: nextNumber,
    title: `Pekan ${nextNumber}: `,
    date: '',
    fileType: 'PDF',
    fileUrl: '',
    repoUrl: '',
    summary: '',
    published: true,
  };
}

function createEmptyPracticum(index) {
  const id = `praktikum-${index + 1}-${Date.now().toString(36)}`;
  return {
    id,
    name: '',
    courseCode: '',
    semester: '',
    description: '',
    published: true,
    weeks: [],
  };
}

export default function ReportsEditor({ csrfToken, onNotify, onUnauthorized }) {
  const [practicums, setPracticums] = useState([]);
  const [collapsedMap, setCollapsedMap] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const loadReports = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetchAdminContent();
      const raw = Array.isArray(res.data?.practicumReports) ? res.data.practicumReports : [];
      setPracticums(
        raw.map((item, idx) => ({
          id: item.id || `praktikum-${idx + 1}`,
          name: item.name || '',
          courseCode: item.courseCode || '',
          semester: item.semester || '',
          description: item.description || '',
          published: item.published !== false,
          weeks: Array.isArray(item.weeks)
            ? item.weeks.map((w, wIdx) => ({
                id: w.id || `${item.id || idx}-pekan-${wIdx + 1}`,
                weekNumber: Number(w.weekNumber) || wIdx + 1,
                title: w.title || '',
                date: w.date || '',
                fileType: w.fileType || 'PDF',
                fileUrl: w.fileUrl || '',
                repoUrl: w.repoUrl || '',
                summary: w.summary || '',
                published: w.published !== false,
              }))
            : [],
        }))
      );
    } catch (err) {
      if (err.status === 401) {
        onUnauthorized();
        return;
      }
      setError(err.message || 'Gagal memuat data laporan praktikum.');
    } finally {
      setLoading(false);
    }
  }, [onUnauthorized]);

  useEffect(() => {
    loadReports();
  }, [loadReports]);

  const toggleCollapsed = (id) => {
    setCollapsedMap((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const addPracticum = () => {
    setPracticums((prev) => [...prev, createEmptyPracticum(prev.length)]);
  };

  const removePracticum = (pIdx) => {
    setPracticums((prev) => prev.filter((_, i) => i !== pIdx));
  };

  const movePracticum = (pIdx, direction) => {
    const target = pIdx + direction;
    setPracticums((prev) => {
      if (target < 0 || target >= prev.length) return prev;
      const copy = [...prev];
      const [moved] = copy.splice(pIdx, 1);
      copy.splice(target, 0, moved);
      return copy;
    });
  };

  const updatePracticumField = (pIdx, field, value) => {
    setPracticums((prev) =>
      prev.map((item, i) => {
        if (i !== pIdx) return item;
        const next = { ...item, [field]: value };
        if (field === 'name' && (!item.id || item.id.startsWith('praktikum-'))) {
          const slug = toSlugId(value);
          if (slug) next.id = slug;
        }
        return next;
      })
    );
  };

  const addWeek = (pIdx) => {
    setPracticums((prev) =>
      prev.map((item, i) => {
        if (i !== pIdx) return item;
        const maxWeek = item.weeks.reduce(
          (max, w) => Math.max(max, Number(w.weekNumber) || 0),
          0
        );
        return {
          ...item,
          weeks: [...item.weeks, createEmptyWeek(maxWeek + 1, item.id)],
        };
      })
    );
  };

  const updateWeekField = (pIdx, wIdx, field, value) => {
    setPracticums((prev) =>
      prev.map((item, i) => {
        if (i !== pIdx) return item;
        return {
          ...item,
          weeks: item.weeks.map((w, j) => (j === wIdx ? { ...w, [field]: value } : w)),
        };
      })
    );
  };

  const moveWeek = (pIdx, wIdx, direction) => {
    setPracticums((prev) =>
      prev.map((item, i) => {
        if (i !== pIdx) return item;
        const target = wIdx + direction;
        if (target < 0 || target >= item.weeks.length) return item;
        const copy = [...item.weeks];
        const [moved] = copy.splice(wIdx, 1);
        copy.splice(target, 0, moved);
        return { ...item, weeks: copy };
      })
    );
  };

  const removeWeek = (pIdx, wIdx) => {
    setPracticums((prev) =>
      prev.map((item, i) => {
        if (i !== pIdx) return item;
        return {
          ...item,
          weeks: item.weeks.filter((_, j) => j !== wIdx),
        };
      })
    );
  };

  const handleSave = async (event) => {
    event.preventDefault();
    setSaving(true);
    try {
      const normalized = practicums.map((item, idx) => {
        const cleanId = toSlugId(item.id || item.name) || `praktikum-${idx + 1}`;
        return {
          id: cleanId,
          name: item.name.trim(),
          courseCode: item.courseCode.trim(),
          semester: item.semester.trim(),
          description: item.description.trim(),
          published: Boolean(item.published),
          weeks: (item.weeks || []).map((w, wIdx) => ({
            id: w.id || `${cleanId}-pekan-${Number(w.weekNumber) || wIdx + 1}`,
            weekNumber: Math.max(1, Number(w.weekNumber) || wIdx + 1),
            title: w.title.trim(),
            date: w.date.trim(),
            fileType: w.fileType || 'PDF',
            fileUrl: w.fileUrl.trim(),
            repoUrl: w.repoUrl.trim(),
            summary: w.summary.trim(),
            published: Boolean(w.published),
          })),
        };
      });

      const res = await updateAdminContentSection('practicumReports', normalized, csrfToken);
      setPracticums(Array.isArray(res.data?.data) ? res.data.data : normalized);
      onNotify(
        'success',
        'Laporan Praktikum Disimpan',
        'Struktur praktikum dan daftar laporan per pekan berhasil diperbarui.'
      );
    } catch (err) {
      if (err.status === 401) {
        onUnauthorized();
        return;
      }
      const details = (err.details || []).map((d) => `${d.field}: ${d.message}`).join(' • ');
      onNotify(
        'danger',
        'Gagal Menyimpan Laporan Praktikum',
        details || err.message || 'Pastikan backend API mendukung key konten "practicumReports".'
      );
    } finally {
      setSaving(false);
    }
  };

  const totalWeeksCount = practicums.reduce((sum, item) => sum + item.weeks.length, 0);

  if (loading) {
    return (
      <div className="py-5 text-center">
        <Spinner animation="border" size="sm" className="me-2" />
        <span className="fp-text-muted">Memuat data laporan praktikum...</span>
      </div>
    );
  }

  if (error) {
    return (
      <Alert variant="danger" className="d-flex justify-content-between align-items-center">
        <span>{error}</span>
        <Button size="sm" variant="outline-danger" onClick={loadReports}>
          Muat Ulang
        </Button>
      </Alert>
    );
  }

  return (
    <Form onSubmit={handleSave} className="d-flex flex-column gap-4">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2">
        <div>
          <h2 className="fp-heading-md mb-1">Editor Laporan Praktikum</h2>
          <p className="small fp-text-muted mb-0">
            Buat field mata praktikum (mis. Praktikum A) lalu tambahkan field laporan untuk setiap
            pekan di dalamnya. Perubahan tampil langsung di halaman{' '}
            <a href="report.html" target="_blank" rel="noopener noreferrer">
              Report
            </a>
            .
          </p>
        </div>
        <div className="d-flex flex-wrap gap-2">
          <Button type="button" variant="outline-secondary" size="sm" onClick={addPracticum}>
            <i className="bi bi-plus-lg me-1" aria-hidden="true" />
            Tambah Praktikum
          </Button>
          <Button type="submit" variant="primary" size="sm" disabled={saving}>
            {saving ? 'Menyimpan...' : 'Simpan Semua Laporan'}
          </Button>
        </div>
      </div>

      <div className="d-flex flex-wrap align-items-center gap-3 small fp-mono fp-text-muted">
        <span>{practicums.length} mata praktikum</span>
        <span>·</span>
        <span>{totalWeeksCount} slot pekan</span>
      </div>

      {practicums.length === 0 ? (
        <Card className="fp-card">
          <Card.Body className="p-5 text-center">
            <span className="fp-icon-box mx-auto mb-3" aria-hidden="true">
              <i className="bi bi-journal-plus" />
            </span>
            <h3 className="h6 mb-2">Belum Ada Mata Praktikum</h3>
            <p className="small fp-text-muted mb-3">
              Klik tombol di bawah untuk membuat praktikum pertama (misalnya &ldquo;Praktikum
              A&rdquo;), lalu tambahkan laporan per pekan di dalamnya saat semester depan dimulai.
            </p>
            <Button type="button" variant="primary" size="sm" onClick={addPracticum}>
              <i className="bi bi-plus-lg me-1" aria-hidden="true" />
              Buat Praktikum Pertama
            </Button>
          </Card.Body>
        </Card>
      ) : (
        practicums.map((practicum, pIdx) => {
          const isCollapsed = Boolean(collapsedMap[practicum.id]);
          return (
            <Card key={practicum.id || pIdx} className="fp-card">
              <Card.Body className="p-4">
                <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 pb-3 mb-3 border-bottom">
                  <div className="d-flex flex-wrap align-items-center gap-2">
                    <span className="fp-mono small fw-semibold">
                      Praktikum #{pIdx + 1}
                      {practicum.name ? ':' : ''}
                    </span>
                    {practicum.name ? (
                      <span className="fw-semibold small">{practicum.name}</span>
                    ) : null}
                    <Badge bg={practicum.published ? 'primary' : 'secondary'}>
                      {practicum.published ? 'Publik' : 'Draft'}
                    </Badge>
                    <span className="small fp-mono fp-text-muted">
                      ({practicum.weeks.length} pekan)
                    </span>
                  </div>

                  <div className="d-flex flex-wrap gap-1">
                    <Button
                      type="button"
                      size="sm"
                      variant="outline-secondary"
                      onClick={() => toggleCollapsed(practicum.id)}
                      aria-expanded={!isCollapsed}
                    >
                      <i
                        className={`bi ${isCollapsed ? 'bi-chevron-down' : 'bi-chevron-up'} me-1`}
                        aria-hidden="true"
                      />
                      {isCollapsed ? 'Buka' : 'Ringkas'}
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline-secondary"
                      disabled={pIdx === 0}
                      onClick={() => movePracticum(pIdx, -1)}
                      aria-label="Naikkan urutan praktikum"
                    >
                      <i className="bi bi-arrow-up" aria-hidden="true" />
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline-secondary"
                      disabled={pIdx === practicums.length - 1}
                      onClick={() => movePracticum(pIdx, 1)}
                      aria-label="Turunkan urutan praktikum"
                    >
                      <i className="bi bi-arrow-down" aria-hidden="true" />
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline-danger"
                      onClick={() => removePracticum(pIdx)}
                      aria-label="Hapus praktikum"
                    >
                      <i className="bi bi-trash" aria-hidden="true" />
                    </Button>
                  </div>
                </div>

                {!isCollapsed ? (
                  <>
                    <Row className="g-3 mb-4">
                      <Col md={5}>
                        <Form.Group controlId={`prac-name-${pIdx}`}>
                          <Form.Label className="small fw-semibold">Nama Praktikum *</Form.Label>
                          <Form.Control
                            size="sm"
                            value={practicum.name}
                            onChange={(e) => updatePracticumField(pIdx, 'name', e.target.value)}
                            placeholder="Contoh: Praktikum Basis Data"
                            required
                          />
                        </Form.Group>
                      </Col>
                      <Col md={3}>
                        <Form.Group controlId={`prac-slug-${pIdx}`}>
                          <Form.Label className="small fw-semibold">ID Slug *</Form.Label>
                          <Form.Control
                            size="sm"
                            className="fp-mono"
                            value={practicum.id}
                            onChange={(e) =>
                              updatePracticumField(pIdx, 'id', toSlugId(e.target.value))
                            }
                            placeholder="praktikum-a"
                            required
                          />
                        </Form.Group>
                      </Col>
                      <Col md={2}>
                        <Form.Group controlId={`prac-code-${pIdx}`}>
                          <Form.Label className="small fw-semibold">Kode MK</Form.Label>
                          <Form.Control
                            size="sm"
                            className="fp-mono"
                            value={practicum.courseCode}
                            onChange={(e) =>
                              updatePracticumField(pIdx, 'courseCode', e.target.value)
                            }
                            placeholder="IF2104"
                          />
                        </Form.Group>
                      </Col>
                      <Col md={2} className="d-flex align-items-end">
                        <Form.Check
                          type="switch"
                          id={`prac-pub-${pIdx}`}
                          label="Publik"
                          checked={practicum.published}
                          onChange={(e) =>
                            updatePracticumField(pIdx, 'published', e.target.checked)
                          }
                        />
                      </Col>

                      <Col md={4}>
                        <Form.Group controlId={`prac-sem-${pIdx}`}>
                          <Form.Label className="small fw-semibold">Semester</Form.Label>
                          <Form.Control
                            size="sm"
                            value={practicum.semester}
                            onChange={(e) =>
                              updatePracticumField(pIdx, 'semester', e.target.value)
                            }
                            placeholder="Semester 4 (Genap 2026/2027)"
                          />
                        </Form.Group>
                      </Col>
                      <Col md={8}>
                        <Form.Group controlId={`prac-desc-${pIdx}`}>
                          <Form.Label className="small fw-semibold">Deskripsi Singkat</Form.Label>
                          <Form.Control
                            size="sm"
                            value={practicum.description}
                            onChange={(e) =>
                              updatePracticumField(pIdx, 'description', e.target.value)
                            }
                            placeholder="Ringkasan ruang lingkup praktikum (opsional)"
                          />
                        </Form.Group>
                      </Col>
                    </Row>

                    <div className="pt-3 border-top">
                      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
                        <div className="small fw-semibold">
                          <i className="bi bi-calendar-week me-2" aria-hidden="true" />
                          Field Laporan per Pekan ({practicum.weeks.length})
                        </div>
                        <Button
                          type="button"
                          size="sm"
                          variant="outline-secondary"
                          onClick={() => addWeek(pIdx)}
                        >
                          <i className="bi bi-plus-lg me-1" aria-hidden="true" />
                          Tambah Pekan
                        </Button>
                      </div>

                      {practicum.weeks.length === 0 ? (
                        <div className="p-3 rounded border fp-admin-skill-row text-center small fp-text-muted">
                          Belum ada field pekan di dalam praktikum ini. Klik &ldquo;Tambah
                          Pekan&rdquo; untuk menambahkan laporan Pekan 1, Pekan 2, dst.
                        </div>
                      ) : (
                        <div className="d-flex flex-column gap-3">
                          {practicum.weeks.map((week, wIdx) => (
                            <div
                              key={week.id || wIdx}
                              className="p-3 rounded border fp-admin-skill-row"
                            >
                              <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-2">
                                <div className="d-flex align-items-center gap-2">
                                  <span className="fp-badge-category fp-mono">
                                    Pekan {String(week.weekNumber || wIdx + 1).padStart(2, '0')}
                                  </span>
                                  <Form.Check
                                    type="switch"
                                    id={`week-pub-${pIdx}-${wIdx}`}
                                    label={week.published ? 'Publik' : 'Draft'}
                                    checked={week.published}
                                    onChange={(e) =>
                                      updateWeekField(pIdx, wIdx, 'published', e.target.checked)
                                    }
                                    className="small mb-0"
                                  />
                                </div>

                                <div className="d-flex gap-1">
                                  <Button
                                    type="button"
                                    size="sm"
                                    variant="outline-secondary"
                                    disabled={wIdx === 0}
                                    onClick={() => moveWeek(pIdx, wIdx, -1)}
                                    aria-label="Naikkan urutan pekan"
                                  >
                                    <i className="bi bi-arrow-up" aria-hidden="true" />
                                  </Button>
                                  <Button
                                    type="button"
                                    size="sm"
                                    variant="outline-secondary"
                                    disabled={wIdx === practicum.weeks.length - 1}
                                    onClick={() => moveWeek(pIdx, wIdx, 1)}
                                    aria-label="Turunkan urutan pekan"
                                  >
                                    <i className="bi bi-arrow-down" aria-hidden="true" />
                                  </Button>
                                  <Button
                                    type="button"
                                    size="sm"
                                    variant="outline-danger"
                                    onClick={() => removeWeek(pIdx, wIdx)}
                                    aria-label="Hapus pekan"
                                  >
                                    <i className="bi bi-trash" aria-hidden="true" />
                                  </Button>
                                </div>
                              </div>

                              <Row className="g-2">
                                <Col md={2}>
                                  <Form.Group controlId={`week-num-${pIdx}-${wIdx}`}>
                                    <Form.Label className="small fp-text-muted mb-1">
                                      Pekan ke- *
                                    </Form.Label>
                                    <Form.Control
                                      type="number"
                                      min={1}
                                      max={52}
                                      size="sm"
                                      className="fp-mono"
                                      value={week.weekNumber}
                                      onChange={(e) =>
                                        updateWeekField(
                                          pIdx,
                                          wIdx,
                                          'weekNumber',
                                          Number(e.target.value)
                                        )
                                      }
                                      required
                                    />
                                  </Form.Group>
                                </Col>
                                <Col md={5}>
                                  <Form.Group controlId={`week-title-${pIdx}-${wIdx}`}>
                                    <Form.Label className="small fp-text-muted mb-1">
                                      Judul / Topik Modul *
                                    </Form.Label>
                                    <Form.Control
                                      size="sm"
                                      value={week.title}
                                      onChange={(e) =>
                                        updateWeekField(pIdx, wIdx, 'title', e.target.value)
                                      }
                                      placeholder="Contoh: Modul 1: Pengenalan SQL"
                                      required
                                    />
                                  </Form.Group>
                                </Col>
                                <Col md={3}>
                                  <Form.Group controlId={`week-date-${pIdx}-${wIdx}`}>
                                    <Form.Label className="small fp-text-muted mb-1">
                                      Tanggal
                                    </Form.Label>
                                    <Form.Control
                                      type="date"
                                      size="sm"
                                      value={week.date}
                                      onChange={(e) =>
                                        updateWeekField(pIdx, wIdx, 'date', e.target.value)
                                      }
                                    />
                                  </Form.Group>
                                </Col>
                                <Col md={2}>
                                  <Form.Group controlId={`week-type-${pIdx}-${wIdx}`}>
                                    <Form.Label className="small fp-text-muted mb-1">
                                      Format
                                    </Form.Label>
                                    <Form.Select
                                      size="sm"
                                      value={week.fileType}
                                      onChange={(e) =>
                                        updateWeekField(pIdx, wIdx, 'fileType', e.target.value)
                                      }
                                    >
                                      {FILE_TYPE_OPTIONS.map((opt) => (
                                        <option key={opt} value={opt}>
                                          {opt}
                                        </option>
                                      ))}
                                    </Form.Select>
                                  </Form.Group>
                                </Col>

                                <Col md={6}>
                                  <Form.Group controlId={`week-file-${pIdx}-${wIdx}`}>
                                    <Form.Label className="small fp-text-muted mb-1">
                                      URL / Path File Laporan
                                    </Form.Label>
                                    <Form.Control
                                      size="sm"
                                      value={week.fileUrl}
                                      onChange={(e) =>
                                        updateWeekField(pIdx, wIdx, 'fileUrl', e.target.value)
                                      }
                                      placeholder="https://drive.google.com/... atau /reports/..."
                                    />
                                  </Form.Group>
                                </Col>
                                <Col md={6}>
                                  <Form.Group controlId={`week-repo-${pIdx}-${wIdx}`}>
                                    <Form.Label className="small fp-text-muted mb-1">
                                      URL Source Code / GitHub (Opsional)
                                    </Form.Label>
                                    <Form.Control
                                      size="sm"
                                      value={week.repoUrl}
                                      onChange={(e) =>
                                        updateWeekField(pIdx, wIdx, 'repoUrl', e.target.value)
                                      }
                                      placeholder="https://github.com/kar1mmmm/..."
                                    />
                                  </Form.Group>
                                </Col>

                                <Col xs={12}>
                                  <Form.Group controlId={`week-summary-${pIdx}-${wIdx}`}>
                                    <Form.Label className="small fp-text-muted mb-1">
                                      Ringkasan / Catatan Laporan (Opsional)
                                    </Form.Label>
                                    <Form.Control
                                      as="textarea"
                                      rows={2}
                                      size="sm"
                                      value={week.summary}
                                      onChange={(e) =>
                                        updateWeekField(pIdx, wIdx, 'summary', e.target.value)
                                      }
                                      placeholder="Catatan singkat materi, hasil percobaan, atau evaluasi pekan ini..."
                                    />
                                  </Form.Group>
                                </Col>
                              </Row>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </>
                ) : null}
              </Card.Body>
            </Card>
          );
        })
      )}

      {practicums.length > 0 ? (
        <div className="d-flex justify-content-between align-items-center">
          <Button type="button" variant="outline-secondary" onClick={addPracticum}>
            <i className="bi bi-plus-lg me-1" aria-hidden="true" />
            Tambah Praktikum
          </Button>
          <Button type="submit" variant="primary" disabled={saving}>
            {saving ? 'Menyimpan...' : 'Simpan Semua Laporan'}
          </Button>
        </div>
      ) : null}
    </Form>
  );
}
