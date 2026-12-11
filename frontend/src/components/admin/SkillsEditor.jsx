import { useCallback, useEffect, useState } from 'react';
import { Alert, Button, Card, Col, Form, ProgressBar, Row, Spinner } from 'react-bootstrap';
import { fetchAdminContent, updateAdminContentSection } from '../../lib/api';

export default function SkillsEditor({ csrfToken, onNotify, onUnauthorized }) {
  const [skillGroups, setSkillGroups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const loadSkills = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetchAdminContent();
      setSkillGroups(res.data?.skillGroups || []);
    } catch (err) {
      if (err.status === 401) {
        onUnauthorized();
        return;
      }
      setError(err.message || 'Gagal memuat daftar keahlian.');
    } finally {
      setLoading(false);
    }
  }, [onUnauthorized]);

  useEffect(() => {
    loadSkills();
  }, [loadSkills]);

  const updateGroupName = (groupIdx, name) => {
    setSkillGroups((prev) =>
      prev.map((g, i) => (i === groupIdx ? { ...g, group: name } : g))
    );
  };

  const addGroup = () => {
    setSkillGroups((prev) => [
      ...prev,
      {
        group: 'Kelompok Keahlian Baru',
        items: [{ name: '', level: 70, label: 'Aktif Dipakai', tooltip: '' }],
      },
    ]);
  };

  const removeGroup = (groupIdx) => {
    setSkillGroups((prev) => prev.filter((_, i) => i !== groupIdx));
  };

  const updateSkill = (groupIdx, itemIdx, field, value) => {
    setSkillGroups((prev) =>
      prev.map((g, gi) => {
        if (gi !== groupIdx) return g;
        return {
          ...g,
          items: g.items.map((item, ii) => (ii === itemIdx ? { ...item, [field]: value } : item)),
        };
      })
    );
  };

  const addSkill = (groupIdx) => {
    setSkillGroups((prev) =>
      prev.map((g, gi) =>
        gi === groupIdx
          ? {
              ...g,
              items: [...g.items, { name: '', level: 75, label: 'Aktif Dipakai', tooltip: '' }],
            }
          : g
      )
    );
  };

  const removeSkill = (groupIdx, itemIdx) => {
    setSkillGroups((prev) =>
      prev.map((g, gi) =>
        gi === groupIdx ? { ...g, items: g.items.filter((_, ii) => ii !== itemIdx) } : g
      )
    );
  };

  const handleSave = async (event) => {
    event.preventDefault();
    setSaving(true);
    try {
      const normalized = skillGroups.map((g) => ({
        group: g.group.trim(),
        items: g.items.map((item) => ({
          name: item.name.trim(),
          level: Math.max(0, Math.min(100, Number(item.level) || 0)),
          label: item.label.trim(),
          tooltip: item.tooltip.trim(),
        })),
      }));
      const res = await updateAdminContentSection('skillGroups', normalized, csrfToken);
      setSkillGroups(res.data.data);
      onNotify('success', 'Skills Disimpan', 'Daftar keahlian dan progress bar telah diperbarui.');
    } catch (err) {
      if (err.status === 401) {
        onUnauthorized();
        return;
      }
      const details = (err.details || []).map((d) => `${d.field}: ${d.message}`).join(' • ');
      onNotify('danger', 'Gagal Menyimpan Skills', details || err.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="py-5 text-center">
        <Spinner animation="border" size="sm" className="me-2" />
        <span className="fp-text-muted">Memuat daftar keahlian...</span>
      </div>
    );
  }

  if (error) {
    return <Alert variant="danger">{error}</Alert>;
  }

  return (
    <Form onSubmit={handleSave} className="d-flex flex-column gap-4">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2">
        <div>
          <h2 className="fp-heading-md mb-1">Editor Keahlian &amp; Progress Bar</h2>
          <p className="small fp-text-muted mb-0">
            Mengatur kelompok skill, nilai persentase progress bar, dan teks tooltip di halaman Home &amp; About.
          </p>
        </div>
        <div className="d-flex gap-2">
          <Button
            type="button"
            variant="outline-secondary"
            size="sm"
            onClick={addGroup}
            disabled={skillGroups.length >= 8}
          >
            <i className="bi bi-plus-lg me-1" aria-hidden="true" />
            Tambah Grup
          </Button>
          <Button type="submit" variant="primary" size="sm" disabled={saving}>
            {saving ? 'Menyimpan...' : 'Simpan Semua Skills'}
          </Button>
        </div>
      </div>

      {skillGroups.map((group, gi) => (
        <Card key={gi} className="fp-card">
          <Card.Body className="p-4">
            <Row className="g-2 align-items-center pb-3 mb-3 border-bottom">
              <Col>
                <Form.Control
                  value={group.group}
                  onChange={(e) => updateGroupName(gi, e.target.value)}
                  className="fw-semibold"
                  placeholder="Nama kelompok skill"
                  required
                />
              </Col>
              <Col xs="auto" className="d-flex gap-2">
                <Button
                  type="button"
                  size="sm"
                  variant="outline-secondary"
                  onClick={() => addSkill(gi)}
                >
                  + Skill
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="outline-danger"
                  disabled={skillGroups.length <= 1}
                  onClick={() => removeGroup(gi)}
                >
                  Hapus Grup
                </Button>
              </Col>
            </Row>

            <div className="d-flex flex-column gap-3">
              {group.items.map((skill, si) => (
                <div key={si} className="p-3 rounded border fp-admin-skill-row">
                  <Row className="g-2 align-items-center">
                    <Col md={4}>
                      <Form.Label className="small fp-text-muted mb-1">Nama Teknologi</Form.Label>
                      <Form.Control
                        size="sm"
                        value={skill.name}
                        onChange={(e) => updateSkill(gi, si, 'name', e.target.value)}
                        required
                      />
                    </Col>
                    <Col md={3}>
                      <Form.Label className="small fp-text-muted mb-1">Label Kategori</Form.Label>
                      <Form.Control
                        size="sm"
                        value={skill.label}
                        onChange={(e) => updateSkill(gi, si, 'label', e.target.value)}
                        placeholder="Fokus Utama"
                        required
                      />
                    </Col>
                    <Col md={4}>
                      <Form.Label className="small fp-text-muted mb-1">
                        Tingkat Penguasaan ({skill.level}%)
                      </Form.Label>
                      <div className="d-flex align-items-center gap-2">
                        <Form.Range
                          min={0}
                          max={100}
                          value={skill.level}
                          onChange={(e) => updateSkill(gi, si, 'level', Number(e.target.value))}
                        />
                        <Form.Control
                          type="number"
                          size="sm"
                          min={0}
                          max={100}
                          style={{ width: '72px' }}
                          className="fp-mono"
                          value={skill.level}
                          onChange={(e) => updateSkill(gi, si, 'level', Number(e.target.value))}
                          required
                        />
                      </div>
                    </Col>
                    <Col md={1} className="text-end pt-md-4">
                      <Button
                        type="button"
                        size="sm"
                        variant="outline-danger"
                        disabled={group.items.length <= 1}
                        onClick={() => removeSkill(gi, si)}
                        aria-label="Hapus skill"
                      >
                        <i className="bi bi-trash" aria-hidden="true" />
                      </Button>
                    </Col>
                    <Col xs={12}>
                      <Form.Control
                        size="sm"
                        placeholder="Teks tooltip penjelasan konteks proyek..."
                        value={skill.tooltip}
                        onChange={(e) => updateSkill(gi, si, 'tooltip', e.target.value)}
                        required
                      />
                    </Col>
                    <Col xs={12}>
                      <ProgressBar now={Number(skill.level) || 0} style={{ height: '6px' }} />
                    </Col>
                  </Row>
                </div>
              ))}
            </div>
          </Card.Body>
        </Card>
      ))}
    </Form>
  );
}
