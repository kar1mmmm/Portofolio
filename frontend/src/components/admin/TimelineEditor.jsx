import { useCallback, useEffect, useState } from 'react';
import { Alert, Button, Card, Col, Form, Row, Spinner, Tab, Tabs } from 'react-bootstrap';
import { fetchAdminContent, updateAdminContentSection } from '../../lib/api';

function TimelineListSection({
  title,
  items,
  fields,
  newEntryTemplate,
  saving,
  onChange,
  onSave,
}) {
  const handleItemChange = (idx, field, value) => {
    onChange(items.map((item, i) => (i === idx ? { ...item, [field]: value } : item)));
  };

  const handleMove = (idx, direction) => {
    const target = idx + direction;
    if (target < 0 || target >= items.length) return;
    const copy = [...items];
    const [moved] = copy.splice(idx, 1);
    copy.splice(target, 0, moved);
    onChange(copy);
  };

  const handleRemove = (idx) => {
    onChange(items.filter((_, i) => i !== idx));
  };

  const handleAdd = () => {
    onChange([...items, { ...newEntryTemplate }]);
  };

  return (
    <Form onSubmit={onSave}>
      <div className="d-flex flex-column gap-3 mt-3">
        {items.length === 0 ? (
          <Card className="fp-card">
            <Card.Body className="p-4 text-center fp-text-muted small">
              Belum ada entri untuk {title}.
            </Card.Body>
          </Card>
        ) : (
          items.map((item, idx) => (
            <Card key={idx} className="fp-card">
              <Card.Body className="p-4">
                <div className="d-flex justify-content-between align-items-center mb-3">
                  <span className="fw-semibold small fp-mono">Entri #{idx + 1}</span>
                  <div className="d-flex gap-1">
                    <Button
                      type="button"
                      size="sm"
                      variant="outline-secondary"
                      disabled={idx === 0}
                      onClick={() => handleMove(idx, -1)}
                      aria-label="Naikkan urutan"
                    >
                      <i className="bi bi-arrow-up" aria-hidden="true" />
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline-secondary"
                      disabled={idx === items.length - 1}
                      onClick={() => handleMove(idx, 1)}
                      aria-label="Turunkan urutan"
                    >
                      <i className="bi bi-arrow-down" aria-hidden="true" />
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="outline-danger"
                      onClick={() => handleRemove(idx)}
                      aria-label="Hapus entri"
                    >
                      <i className="bi bi-trash" aria-hidden="true" />
                    </Button>
                  </div>
                </div>

                <Row className="g-3">
                  {fields.map((field) => (
                    <Col key={field.name} md={field.col || 6}>
                      <Form.Group>
                        <Form.Label className="small fw-semibold">{field.label}</Form.Label>
                        <Form.Control
                          as={field.multiline ? 'textarea' : 'input'}
                          rows={field.multiline ? 3 : undefined}
                          size="sm"
                          value={item[field.name] || ''}
                          onChange={(e) => handleItemChange(idx, field.name, e.target.value)}
                          required
                        />
                      </Form.Group>
                    </Col>
                  ))}
                </Row>
              </Card.Body>
            </Card>
          ))
        )}

        <div className="d-flex justify-content-between align-items-center">
          <Button type="button" variant="outline-secondary" onClick={handleAdd}>
            <i className="bi bi-plus-lg me-1" aria-hidden="true" />
            Tambah Entri {title}
          </Button>
          <Button type="submit" variant="primary" disabled={saving}>
            {saving ? 'Menyimpan...' : `Simpan ${title}`}
          </Button>
        </div>
      </div>
    </Form>
  );
}

export default function TimelineEditor({ csrfToken, onNotify, onUnauthorized }) {
  const [education, setEducation] = useState([]);
  const [experience, setExperience] = useState([]);
  const [achievement, setAchievement] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [savingKey, setSavingKey] = useState('');

  const loadContent = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetchAdminContent();
      setEducation(res.data?.educationTimeline || []);
      setExperience(res.data?.experienceTimeline || []);
      setAchievement(res.data?.achievementTimeline || []);
    } catch (err) {
      if (err.status === 401) {
        onUnauthorized();
        return;
      }
      setError(err.message || 'Gagal memuat data timeline.');
    } finally {
      setLoading(false);
    }
  }, [onUnauthorized]);

  useEffect(() => {
    loadContent();
  }, [loadContent]);

  const saveSection = async (key, data, setter, label) => {
    setSavingKey(key);
    try {
      const res = await updateAdminContentSection(key, data, csrfToken);
      setter(res.data.data);
      onNotify('success', `${label} Disimpan`, `Data ${label} berhasil diperbarui.`);
    } catch (err) {
      if (err.status === 401) {
        onUnauthorized();
        return;
      }
      const details = (err.details || []).map((d) => `${d.field}: ${d.message}`).join(' • ');
      onNotify('danger', `Gagal Menyimpan ${label}`, details || err.message);
    } finally {
      setSavingKey('');
    }
  };

  if (loading) {
    return (
      <div className="py-5 text-center">
        <Spinner animation="border" size="sm" className="me-2" />
        <span className="fp-text-muted">Memuat data timeline...</span>
      </div>
    );
  }

  if (error) {
    return <Alert variant="danger">{error}</Alert>;
  }

  return (
    <div className="d-flex flex-column gap-3">
      <div>
        <h2 className="fp-heading-md mb-1">Editor Pendidikan, Pengalaman &amp; Pencapaian</h2>
        <p className="small fp-text-muted mb-0">
          Mengatur isi Accordion Timeline di halaman About dan bagian rekam jejak di halaman Home.
        </p>
      </div>

      <Tabs defaultActiveKey="education" className="fp-tabs">
        <Tab eventKey="education" title={`Pendidikan (${education.length})`}>
          <TimelineListSection
            title="Pendidikan"
            items={education}
            saving={savingKey === 'educationTimeline'}
            onChange={setEducation}
            onSave={(e) => {
              e.preventDefault();
              saveSection('educationTimeline', education, setEducation, 'Pendidikan');
            }}
            newEntryTemplate={{ period: '', institution: '', title: '', details: '' }}
            fields={[
              { name: 'period', label: 'Periode (misal: 2025 – Sekarang)', col: 4 },
              { name: 'institution', label: 'Nama Sekolah / Kampus', col: 8 },
              { name: 'title', label: 'Program / Jurusan', col: 12 },
              { name: 'details', label: 'Rincian', col: 12, multiline: true },
            ]}
          />
        </Tab>

        <Tab eventKey="experience" title={`Pengalaman (${experience.length})`}>
          <TimelineListSection
            title="Pengalaman"
            items={experience}
            saving={savingKey === 'experienceTimeline'}
            onChange={setExperience}
            onSave={(e) => {
              e.preventDefault();
              saveSection('experienceTimeline', experience, setExperience, 'Pengalaman');
            }}
            newEntryTemplate={{ period: '', organization: '', title: '', details: '' }}
            fields={[
              { name: 'period', label: 'Tahun / Periode', col: 4 },
              { name: 'organization', label: 'Organisasi / Proyek', col: 8 },
              { name: 'title', label: 'Peran / Judul', col: 12 },
              { name: 'details', label: 'Deskripsi Kontribusi', col: 12, multiline: true },
            ]}
          />
        </Tab>

        <Tab eventKey="achievement" title={`Pencapaian (${achievement.length})`}>
          <TimelineListSection
            title="Pencapaian"
            items={achievement}
            saving={savingKey === 'achievementTimeline'}
            onChange={setAchievement}
            onSave={(e) => {
              e.preventDefault();
              saveSection('achievementTimeline', achievement, setAchievement, 'Pencapaian');
            }}
            newEntryTemplate={{ period: '', title: '', details: '' }}
            fields={[
              { name: 'period', label: 'Tahun / Periode', col: 4 },
              { name: 'title', label: 'Judul Pencapaian', col: 8 },
              { name: 'details', label: 'Detail Pencapaian', col: 12, multiline: true },
            ]}
          />
        </Tab>
      </Tabs>
    </div>
  );
}
