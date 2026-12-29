import { useCallback, useEffect, useState } from 'react';
import { Alert, Button, Card, Col, Form, Row, Spinner } from 'react-bootstrap';
import { SKILL_TIER_PRESETS, isPrimarySkillTier } from '../../data/siteData';
import { fetchAdminContent, updateAdminContentSection } from '../../lib/api';

function normalizeEditableSkillGroups(groups) {
  if (!Array.isArray(groups)) return [];
  return groups.map((g) => ({
    group: typeof g?.group === 'string' ? g.group : '',
    items: Array.isArray(g?.items)
      ? g.items.map((item) => ({
          name: typeof item?.name === 'string' ? item.name : '',
          label: typeof item?.label === 'string' ? item.label : '',
          context:
            typeof item?.context === 'string'
              ? item.context
              : typeof item?.tooltip === 'string'
                ? item.tooltip
                : '',
        }))
      : [],
  }));
}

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
      setSkillGroups(normalizeEditableSkillGroups(res.data?.skillGroups));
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
        items: [{ name: '', label: 'Aktif Dipakai', context: '' }],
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
              items: [...g.items, { name: '', label: 'Aktif Dipakai', context: '' }],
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
          label: item.label.trim(),
          context: item.context.trim(),
        })),
      }));
      const res = await updateAdminContentSection('skillGroups', normalized, csrfToken);
      setSkillGroups(normalizeEditableSkillGroups(res.data.data));
      onNotify('success', 'Skills Disimpan', 'Daftar keahlian dan konteks proyek telah diperbarui.');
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
      <div>
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-2">
          <div>
            <h2 className="fp-heading-md mb-1">Editor Keahlian &amp; Konteks Proyek</h2>
            <p className="small fp-text-muted mb-0">
              Mengatur kelompok teknologi, kategori pemakaian, dan bukti proyek nyata yang tampil di halaman Home &amp; About.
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
        <p className="small fp-text-muted mt-2 mb-0">
          Catatan: Label <span className="fw-semibold">Fokus Utama</span> dan{' '}
          <span className="fw-semibold">Harian</span> otomatis ditandai dengan warna aksen utama di halaman publik.
        </p>
      </div>

      <datalist id="fp-skill-tier-presets">
        {SKILL_TIER_PRESETS.map((preset) => (
          <option key={preset} value={preset} />
        ))}
      </datalist>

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
                  aria-label="Nama kelompok skill"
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
              {group.items.map((skill, si) => {
                const nameId = `fp-skill-name-${gi}-${si}`;
                const labelId = `fp-skill-label-${gi}-${si}`;
                const contextId = `fp-skill-context-${gi}-${si}`;
                const previewLabel = skill.label.trim() || 'Aktif Dipakai';
                const badgeClass = isPrimarySkillTier(previewLabel)
                  ? 'fp-badge-category'
                  : 'fp-badge-stack';

                return (
                  <div key={si} className="p-3 rounded border fp-admin-skill-row">
                    <Row className="g-2 align-items-start">
                      <Col md={5}>
                        <Form.Label htmlFor={nameId} className="small fp-text-muted mb-1">
                          Nama Teknologi
                        </Form.Label>
                        <Form.Control
                          id={nameId}
                          size="sm"
                          value={skill.name}
                          onChange={(e) => updateSkill(gi, si, 'name', e.target.value)}
                          placeholder="mis. JavaScript (ES6+)"
                          required
                        />
                      </Col>
                      <Col md={4}>
                        <Form.Label htmlFor={labelId} className="small fp-text-muted mb-1">
                          Kategori Pemakaian
                        </Form.Label>
                        <Form.Control
                          id={labelId}
                          size="sm"
                          list="fp-skill-tier-presets"
                          value={skill.label}
                          onChange={(e) => updateSkill(gi, si, 'label', e.target.value)}
                          placeholder="Fokus Utama / Aktif Dipakai"
                          required
                        />
                      </Col>
                      <Col md={2}>
                        <div className="small fp-text-muted mb-1">Pratinjau</div>
                        <div className="pt-1">
                          <span className={`${badgeClass} d-inline-block mw-100 text-truncate`}>
                            {previewLabel}
                          </span>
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
                        <Form.Label htmlFor={contextId} className="small fp-text-muted mb-1">
                          Bukti Penggunaan / Konteks Proyek
                        </Form.Label>
                        <Form.Control
                          id={contextId}
                          as="textarea"
                          rows={2}
                          size="sm"
                          placeholder="Jelaskan dipakai di repositori atau proyek mana saja..."
                          value={skill.context}
                          onChange={(e) => updateSkill(gi, si, 'context', e.target.value)}
                          required
                        />
                      </Col>
                    </Row>
                  </div>
                );
              })}
            </div>
          </Card.Body>
        </Card>
      ))}
    </Form>
  );
}
