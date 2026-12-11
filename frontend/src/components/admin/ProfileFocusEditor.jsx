import { useCallback, useEffect, useState } from 'react';
import { Alert, Button, Card, Col, Form, Row, Spinner, Tab, Tabs } from 'react-bootstrap';
import { fetchAdminContent, updateAdminContentSection } from '../../lib/api';

function toSlugId(value) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

export default function ProfileFocusEditor({ csrfToken, onNotify, onUnauthorized }) {
  const [profile, setProfile] = useState(null);
  const [focusAreas, setFocusAreas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [savingKey, setSavingKey] = useState('');

  const loadContent = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetchAdminContent();
      setProfile(res.data?.profile || null);
      setFocusAreas(res.data?.focusAreas || []);
    } catch (err) {
      if (err.status === 401) {
        onUnauthorized();
        return;
      }
      setError(err.message || 'Gagal memuat data profil dan bidang fokus.');
    } finally {
      setLoading(false);
    }
  }, [onUnauthorized]);

  useEffect(() => {
    loadContent();
  }, [loadContent]);

  const updateProfileField = (field, value) => {
    setProfile((prev) => ({ ...prev, [field]: value }));
  };

  const updateMission = (idx, value) => {
    setProfile((prev) => ({
      ...prev,
      missions: prev.missions.map((m, i) => (i === idx ? value : m)),
    }));
  };

  const addMission = () => {
    setProfile((prev) => ({
      ...prev,
      missions: [...(prev.missions || []), ''],
    }));
  };

  const removeMission = (idx) => {
    setProfile((prev) => ({
      ...prev,
      missions: prev.missions.filter((_, i) => i !== idx),
    }));
  };

  const updateSocial = (idx, field, value) => {
    setProfile((prev) => ({
      ...prev,
      socials: prev.socials.map((s, i) => (i === idx ? { ...s, [field]: value } : s)),
    }));
  };

  const addSocial = () => {
    setProfile((prev) => ({
      ...prev,
      socials: [
        ...(prev.socials || []),
        { label: '', handle: '', url: 'https://', icon: 'bi-link-45deg' },
      ],
    }));
  };

  const removeSocial = (idx) => {
    setProfile((prev) => ({
      ...prev,
      socials: prev.socials.filter((_, i) => i !== idx),
    }));
  };

  const handleSaveProfile = async (event) => {
    event.preventDefault();
    setSavingKey('profile');
    try {
      const cleanProfile = {
        ...profile,
        missions: (profile.missions || []).map((m) => m.trim()).filter(Boolean),
      };
      const res = await updateAdminContentSection('profile', cleanProfile, csrfToken);
      setProfile(res.data.data);
      onNotify('success', 'Profil Disimpan', 'Konten profil & kontak telah diperbarui di database.');
    } catch (err) {
      if (err.status === 401) {
        onUnauthorized();
        return;
      }
      const details = (err.details || []).map((d) => `${d.field}: ${d.message}`).join(' • ');
      onNotify('danger', 'Validasi Profil Gagal', details || err.message);
    } finally {
      setSavingKey('');
    }
  };

  const updateFocusItem = (idx, field, value) => {
    setFocusAreas((prev) =>
      prev.map((item, i) => {
        if (i !== idx) return item;
        const next = { ...item, [field]: value };
        if (field === 'title' && !item.id) {
          next.id = toSlugId(value);
        }
        return next;
      })
    );
  };

  const addFocusItem = () => {
    setFocusAreas((prev) => [
      ...prev,
      {
        id: `fokus-${prev.length + 1}`,
        icon: 'bi-code-square',
        title: '',
        description: '',
        proof: '',
      },
    ]);
  };

  const removeFocusItem = (idx) => {
    setFocusAreas((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSaveFocus = async (event) => {
    event.preventDefault();
    setSavingKey('focusAreas');
    try {
      const res = await updateAdminContentSection('focusAreas', focusAreas, csrfToken);
      setFocusAreas(res.data.data);
      onNotify('success', 'Bidang Fokus Disimpan', 'Kartu bidang fokus halaman Home telah diperbarui.');
    } catch (err) {
      if (err.status === 401) {
        onUnauthorized();
        return;
      }
      const details = (err.details || []).map((d) => `${d.field}: ${d.message}`).join(' • ');
      onNotify('danger', 'Validasi Gagal', details || err.message);
    } finally {
      setSavingKey('');
    }
  };

  if (loading) {
    return (
      <div className="py-5 text-center">
        <Spinner animation="border" size="sm" className="me-2" />
        <span className="fp-text-muted">Memuat konten profil...</span>
      </div>
    );
  }

  if (error || !profile) {
    return <Alert variant="danger">{error || 'Data profil tidak tersedia.'}</Alert>;
  }

  return (
    <div className="d-flex flex-column gap-3">
      <div>
        <h2 className="fp-heading-md mb-1">Editor Profil, Kontak &amp; Bidang Fokus</h2>
        <p className="small fp-text-muted mb-0">
          Perubahan yang disimpan di sini akan langsung memperbarui halaman Home, About, Contact, Navbar, dan Footer.
        </p>
      </div>

      <Tabs defaultActiveKey="profile" className="fp-tabs">
        <Tab eventKey="profile" title="Profil & Kontak">
          <Form onSubmit={handleSaveProfile}>
            <Card className="fp-card mt-3">
              <Card.Body className="p-4">
                <Row className="g-3">
                  <Col md={5}>
                    <Form.Group controlId="prof-fullname">
                      <Form.Label className="small fw-semibold">Nama Lengkap</Form.Label>
                      <Form.Control
                        value={profile.fullName}
                        onChange={(e) => updateProfileField('fullName', e.target.value)}
                        required
                      />
                    </Form.Group>
                  </Col>
                  <Col md={4}>
                    <Form.Group controlId="prof-shortname">
                      <Form.Label className="small fw-semibold">Nama Navbar</Form.Label>
                      <Form.Control
                        value={profile.shortName}
                        onChange={(e) => updateProfileField('shortName', e.target.value)}
                        required
                      />
                    </Form.Group>
                  </Col>
                  <Col md={3}>
                    <Form.Group controlId="prof-monogram">
                      <Form.Label className="small fw-semibold">Monogram</Form.Label>
                      <Form.Control
                        value={profile.monogram}
                        onChange={(e) => updateProfileField('monogram', e.target.value)}
                        maxLength={6}
                        required
                      />
                    </Form.Group>
                  </Col>

                  <Col md={6}>
                    <Form.Group controlId="prof-role">
                      <Form.Label className="small fw-semibold">Peran / Jabatan</Form.Label>
                      <Form.Control
                        value={profile.role}
                        onChange={(e) => updateProfileField('role', e.target.value)}
                        required
                      />
                    </Form.Group>
                  </Col>
                  <Col md={6}>
                    <Form.Group controlId="prof-campus">
                      <Form.Label className="small fw-semibold">Kampus / Prodi</Form.Label>
                      <Form.Control
                        value={profile.campus}
                        onChange={(e) => updateProfileField('campus', e.target.value)}
                        required
                      />
                    </Form.Group>
                  </Col>

                  <Col md={4}>
                    <Form.Group controlId="prof-nim">
                      <Form.Label className="small fw-semibold">NIM</Form.Label>
                      <Form.Control
                        value={profile.nim}
                        onChange={(e) => updateProfileField('nim', e.target.value)}
                        required
                      />
                    </Form.Group>
                  </Col>
                  <Col md={4}>
                    <Form.Group controlId="prof-cohort">
                      <Form.Label className="small fw-semibold">Angkatan / Semester</Form.Label>
                      <Form.Control
                        value={profile.cohort}
                        onChange={(e) => updateProfileField('cohort', e.target.value)}
                        required
                      />
                    </Form.Group>
                  </Col>
                  <Col md={4}>
                    <Form.Group controlId="prof-location">
                      <Form.Label className="small fw-semibold">Lokasi Singkat</Form.Label>
                      <Form.Control
                        value={profile.location}
                        onChange={(e) => updateProfileField('location', e.target.value)}
                        required
                      />
                    </Form.Group>
                  </Col>

                  <Col md={6}>
                    <Form.Group controlId="prof-email">
                      <Form.Label className="small fw-semibold">Email Publik</Form.Label>
                      <Form.Control
                        type="email"
                        value={profile.email}
                        onChange={(e) => updateProfileField('email', e.target.value)}
                        required
                      />
                    </Form.Group>
                  </Col>
                  <Col md={6}>
                    <Form.Group controlId="prof-phone">
                      <Form.Label className="small fw-semibold">Nomor Telepon</Form.Label>
                      <Form.Control
                        value={profile.phone}
                        onChange={(e) => updateProfileField('phone', e.target.value)}
                        required
                      />
                    </Form.Group>
                  </Col>

                  <Col xs={12}>
                    <Form.Group controlId="prof-address">
                      <Form.Label className="small fw-semibold">Alamat Lengkap</Form.Label>
                      <Form.Control
                        value={profile.address}
                        onChange={(e) => updateProfileField('address', e.target.value)}
                        required
                      />
                    </Form.Group>
                  </Col>

                  <Col md={6}>
                    <Form.Group controlId="prof-career">
                      <Form.Label className="small fw-semibold">Target Karier Dekat</Form.Label>
                      <Form.Control
                        value={profile.careerTarget}
                        onChange={(e) => updateProfileField('careerTarget', e.target.value)}
                        required
                      />
                    </Form.Group>
                  </Col>
                  <Col md={6}>
                    <Form.Group controlId="prof-longterm">
                      <Form.Label className="small fw-semibold">Target Jangka Panjang</Form.Label>
                      <Form.Control
                        value={profile.longTermTarget}
                        onChange={(e) => updateProfileField('longTermTarget', e.target.value)}
                        required
                      />
                    </Form.Group>
                  </Col>

                  <Col md={6}>
                    <Form.Group controlId="prof-avatar">
                      <Form.Label className="small fw-semibold">URL Foto Profil</Form.Label>
                      <Form.Control
                        value={profile.avatarUrl}
                        onChange={(e) => updateProfileField('avatarUrl', e.target.value)}
                        required
                      />
                    </Form.Group>
                  </Col>
                  <Col md={6}>
                    <Form.Group controlId="prof-avatar-alt">
                      <Form.Label className="small fw-semibold">Alt Text Foto Profil</Form.Label>
                      <Form.Control
                        value={profile.avatarAlt}
                        onChange={(e) => updateProfileField('avatarAlt', e.target.value)}
                        required
                      />
                    </Form.Group>
                  </Col>

                  <Col xs={12}>
                    <Form.Group controlId="prof-map">
                      <Form.Label className="small fw-semibold">URL Embed Google Maps</Form.Label>
                      <Form.Control
                        type="url"
                        value={profile.mapEmbedUrl}
                        onChange={(e) => updateProfileField('mapEmbedUrl', e.target.value)}
                        required
                      />
                    </Form.Group>
                  </Col>

                  <Col xs={12}>
                    <Form.Group controlId="prof-tagline">
                      <Form.Label className="small fw-semibold">Tagline Hero (Home)</Form.Label>
                      <Form.Control
                        as="textarea"
                        rows={2}
                        value={profile.tagline}
                        onChange={(e) => updateProfileField('tagline', e.target.value)}
                        required
                      />
                    </Form.Group>
                  </Col>

                  <Col xs={12}>
                    <Form.Group controlId="prof-summary">
                      <Form.Label className="small fw-semibold">Ringkasan Profil (About)</Form.Label>
                      <Form.Control
                        as="textarea"
                        rows={3}
                        value={profile.aboutSummary}
                        onChange={(e) => updateProfileField('aboutSummary', e.target.value)}
                        required
                      />
                    </Form.Group>
                  </Col>

                  <Col xs={12}>
                    <Form.Group controlId="prof-vision">
                      <Form.Label className="small fw-semibold">Visi</Form.Label>
                      <Form.Control
                        as="textarea"
                        rows={2}
                        value={profile.vision}
                        onChange={(e) => updateProfileField('vision', e.target.value)}
                        required
                      />
                    </Form.Group>
                  </Col>

                  <Col xs={12}>
                    <div className="d-flex justify-content-between align-items-center mb-2 pt-2 border-top">
                      <span className="small fw-semibold">Daftar Misi</span>
                      <Button type="button" size="sm" variant="outline-secondary" onClick={addMission}>
                        Tambah Misi
                      </Button>
                    </div>
                    {(profile.missions || []).map((mission, idx) => (
                      <div key={idx} className="d-flex gap-2 mb-2">
                        <Form.Control
                          size="sm"
                          value={mission}
                          onChange={(e) => updateMission(idx, e.target.value)}
                          required
                        />
                        <Button
                          type="button"
                          size="sm"
                          variant="outline-danger"
                          disabled={profile.missions.length <= 1}
                          onClick={() => removeMission(idx)}
                        >
                          <i className="bi bi-trash" aria-hidden="true" />
                        </Button>
                      </div>
                    ))}
                  </Col>

                  <Col xs={12}>
                    <div className="d-flex justify-content-between align-items-center mb-2 pt-2 border-top">
                      <span className="small fw-semibold">Tautan Media Sosial</span>
                      <Button type="button" size="sm" variant="outline-secondary" onClick={addSocial}>
                        Tambah Tautan
                      </Button>
                    </div>
                    {(profile.socials || []).map((social, idx) => (
                      <Row key={idx} className="g-2 mb-2 align-items-center">
                        <Col md={2}>
                          <Form.Control
                            size="sm"
                            placeholder="Label"
                            value={social.label}
                            onChange={(e) => updateSocial(idx, 'label', e.target.value)}
                            required
                          />
                        </Col>
                        <Col md={3}>
                          <Form.Control
                            size="sm"
                            placeholder="Handle"
                            value={social.handle}
                            onChange={(e) => updateSocial(idx, 'handle', e.target.value)}
                            required
                          />
                        </Col>
                        <Col md={4}>
                          <Form.Control
                            size="sm"
                            placeholder="URL https://... atau mailto:..."
                            value={social.url}
                            onChange={(e) => updateSocial(idx, 'url', e.target.value)}
                            required
                          />
                        </Col>
                        <Col md={2}>
                          <Form.Control
                            size="sm"
                            placeholder="bi-github"
                            value={social.icon}
                            onChange={(e) => updateSocial(idx, 'icon', e.target.value)}
                            className="fp-mono"
                            required
                          />
                        </Col>
                        <Col md={1} className="text-end">
                          <Button
                            type="button"
                            size="sm"
                            variant="outline-danger"
                            onClick={() => removeSocial(idx)}
                            aria-label="Hapus tautan sosial"
                          >
                            <i className="bi bi-x-lg" aria-hidden="true" />
                          </Button>
                        </Col>
                      </Row>
                    ))}
                  </Col>
                </Row>

                <div className="mt-4 pt-3 border-top d-flex justify-content-end">
                  <Button type="submit" variant="primary" disabled={savingKey === 'profile'}>
                    {savingKey === 'profile' ? 'Menyimpan...' : 'Simpan Profil & Kontak'}
                  </Button>
                </div>
              </Card.Body>
            </Card>
          </Form>
        </Tab>

        <Tab eventKey="focus" title={`Bidang Fokus (${focusAreas.length})`}>
          <Form onSubmit={handleSaveFocus}>
            <div className="d-flex flex-column gap-3 mt-3">
              {focusAreas.map((item, idx) => (
                <Card key={idx} className="fp-card">
                  <Card.Body className="p-4">
                    <div className="d-flex justify-content-between align-items-center mb-3">
                      <div className="d-flex align-items-center gap-2">
                        <span className="fp-icon-box fp-icon-box-sm" aria-hidden="true">
                          <i className={`bi ${item.icon}`} />
                        </span>
                        <span className="fw-semibold small">Kartu Fokus #{idx + 1}</span>
                      </div>
                      <Button
                        type="button"
                        size="sm"
                        variant="outline-danger"
                        disabled={focusAreas.length <= 1}
                        onClick={() => removeFocusItem(idx)}
                      >
                        Hapus
                      </Button>
                    </div>

                    <Row className="g-3">
                      <Col md={4}>
                        <Form.Group>
                          <Form.Label className="small fw-semibold">ID Slug</Form.Label>
                          <Form.Control
                            size="sm"
                            className="fp-mono"
                            value={item.id}
                            onChange={(e) => updateFocusItem(idx, 'id', e.target.value.toLowerCase())}
                            required
                          />
                        </Form.Group>
                      </Col>
                      <Col md={4}>
                        <Form.Group>
                          <Form.Label className="small fw-semibold">Kelas Ikon (Bootstrap Icons)</Form.Label>
                          <Form.Control
                            size="sm"
                            className="fp-mono"
                            value={item.icon}
                            onChange={(e) => updateFocusItem(idx, 'icon', e.target.value)}
                            required
                          />
                        </Form.Group>
                      </Col>
                      <Col md={4}>
                        <Form.Group>
                          <Form.Label className="small fw-semibold">Judul</Form.Label>
                          <Form.Control
                            size="sm"
                            value={item.title}
                            onChange={(e) => updateFocusItem(idx, 'title', e.target.value)}
                            required
                          />
                        </Form.Group>
                      </Col>
                      <Col md={8}>
                        <Form.Group>
                          <Form.Label className="small fw-semibold">Deskripsi</Form.Label>
                          <Form.Control
                            as="textarea"
                            rows={2}
                            size="sm"
                            value={item.description}
                            onChange={(e) => updateFocusItem(idx, 'description', e.target.value)}
                            required
                          />
                        </Form.Group>
                      </Col>
                      <Col md={4}>
                        <Form.Group>
                          <Form.Label className="small fw-semibold">Bukti / Referensi</Form.Label>
                          <Form.Control
                            size="sm"
                            value={item.proof}
                            onChange={(e) => updateFocusItem(idx, 'proof', e.target.value)}
                            required
                          />
                        </Form.Group>
                      </Col>
                    </Row>
                  </Card.Body>
                </Card>
              ))}

              <div className="d-flex justify-content-between align-items-center">
                <Button
                  type="button"
                  variant="outline-secondary"
                  onClick={addFocusItem}
                  disabled={focusAreas.length >= 8}
                >
                  <i className="bi bi-plus-lg me-1" aria-hidden="true" />
                  Tambah Bidang Fokus
                </Button>
                <Button type="submit" variant="primary" disabled={savingKey === 'focusAreas'}>
                  {savingKey === 'focusAreas' ? 'Menyimpan...' : 'Simpan Bidang Fokus'}
                </Button>
              </div>
            </div>
          </Form>
        </Tab>
      </Tabs>
    </div>
  );
}
