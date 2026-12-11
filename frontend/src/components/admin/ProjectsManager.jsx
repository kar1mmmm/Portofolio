import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Alert,
  Badge,
  Button,
  Card,
  Col,
  Form,
  Modal,
  Row,
  Spinner,
  Table,
} from 'react-bootstrap';
import {
  createAdminProject,
  deleteAdminProject,
  fetchAdminCategories,
  fetchAdminProjects,
  updateAdminProject,
} from '../../lib/api';

function toSlug(value) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

function isPreviewableUrl(url = '') {
  return url.startsWith('/') || url.startsWith('http://') || url.startsWith('https://');
}

function emptyProjectForm(categories) {
  return {
    title: '',
    slug: '',
    categoryId: categories[0]?.id || '',
    role: '',
    year: new Date().getFullYear(),
    sortOrder: 0,
    featured: false,
    repoUrl: '',
    liveUrl: '',
    thumbnailUrl: '/images/projects/',
    thumbnailAlt: '',
    shortDescription: '',
    fullDescription: '',
    techStackText: '',
    highlightsText: '',
    images: [],
  };
}

export default function ProjectsManager({ csrfToken, onNotify, onUnauthorized }) {
  const [projects, setProjects] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [searchQuery, setSearchQuery] = useState('');
  const [filterCategory, setFilterCategory] = useState('all');

  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(() => emptyProjectForm([]));
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  const [deletingProject, setDeletingProject] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [projRes, catRes] = await Promise.all([
        fetchAdminProjects(),
        fetchAdminCategories(),
      ]);
      setProjects(projRes.data || []);
      setCategories(catRes.data || []);
    } catch (err) {
      if (err.status === 401) {
        onUnauthorized();
        return;
      }
      setError(err.message || 'Gagal memuat data proyek.');
    } finally {
      setLoading(false);
    }
  }, [onUnauthorized]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const filteredProjects = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return projects.filter((proj) => {
      const matchCat = filterCategory === 'all' || proj.category?.slug === filterCategory;
      const matchSearch =
        !q ||
        proj.title.toLowerCase().includes(q) ||
        proj.slug.toLowerCase().includes(q) ||
        proj.shortDescription.toLowerCase().includes(q);
      return matchCat && matchSearch;
    });
  }, [projects, searchQuery, filterCategory]);

  const openCreateModal = () => {
    setEditingId(null);
    setForm(emptyProjectForm(categories));
    setFormError('');
    setShowModal(true);
  };

  const openEditModal = (project) => {
    setEditingId(project.id);
    setForm({
      title: project.title || '',
      slug: project.slug || '',
      categoryId: project.categoryId || project.category?.id || categories[0]?.id || '',
      role: project.role || '',
      year: project.year || new Date().getFullYear(),
      sortOrder: project.sortOrder ?? 0,
      featured: Boolean(project.featured),
      repoUrl: project.repoUrl || '',
      liveUrl: project.liveUrl || '',
      thumbnailUrl: project.thumbnailUrl || '',
      thumbnailAlt: project.thumbnailAlt || '',
      shortDescription: project.shortDescription || '',
      fullDescription: project.fullDescription || '',
      techStackText: Array.isArray(project.techStack) ? project.techStack.join(', ') : '',
      highlightsText: Array.isArray(project.highlights) ? project.highlights.join('\n') : '',
      images: Array.isArray(project.images)
        ? project.images.map((img, i) => ({
            url: img.url || '',
            alt: img.alt || '',
            caption: img.caption || '',
            sortOrder: img.sortOrder ?? i + 1,
          }))
        : [],
    });
    setFormError('');
    setShowModal(true);
  };

  const handleFieldChange = (field, value) => {
    setForm((prev) => {
      const next = { ...prev, [field]: value };
      if (field === 'title' && !editingId) {
        next.slug = toSlug(value);
      }
      return next;
    });
  };

  const handleImageChange = (index, field, value) => {
    setForm((prev) => ({
      ...prev,
      images: prev.images.map((img, idx) => (idx === index ? { ...img, [field]: value } : img)),
    }));
  };

  const addImageRow = () => {
    setForm((prev) => ({
      ...prev,
      images: [
        ...prev.images,
        { url: '', alt: '', caption: '', sortOrder: prev.images.length + 1 },
      ],
    }));
  };

  const removeImageRow = (index) => {
    setForm((prev) => ({
      ...prev,
      images: prev.images.filter((_, idx) => idx !== index),
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setFormError('');

    const techStack = form.techStackText
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const highlights = form.highlightsText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);

    const payload = {
      title: form.title.trim(),
      slug: form.slug.trim().toLowerCase(),
      categoryId: Number(form.categoryId),
      role: form.role.trim(),
      year: Number(form.year),
      sortOrder: Number(form.sortOrder) || 0,
      featured: Boolean(form.featured),
      repoUrl: form.repoUrl.trim(),
      liveUrl: form.liveUrl.trim() || null,
      thumbnailUrl: form.thumbnailUrl.trim(),
      thumbnailAlt: form.thumbnailAlt.trim(),
      shortDescription: form.shortDescription.trim(),
      fullDescription: form.fullDescription.trim(),
      techStack,
      highlights,
      images: form.images
        .filter((img) => img.url.trim() || img.alt.trim())
        .map((img, idx) => ({
          url: img.url.trim(),
          alt: img.alt.trim(),
          caption: img.caption.trim() || null,
          sortOrder: Number(img.sortOrder) || idx + 1,
        })),
    };

    try {
      if (editingId) {
        await updateAdminProject(editingId, payload, csrfToken);
        onNotify('success', 'Proyek Diperbarui', `Proyek "${payload.title}" berhasil disimpan.`);
      } else {
        await createAdminProject(payload, csrfToken);
        onNotify('success', 'Proyek Ditambahkan', `Proyek "${payload.title}" berhasil dibuat.`);
      }
      setShowModal(false);
      loadData();
    } catch (err) {
      if (err.status === 401) {
        onUnauthorized();
        return;
      }
      const details = (err.details || []).map((d) => `${d.field}: ${d.message}`).join(' • ');
      setFormError(details || err.message || 'Gagal menyimpan proyek.');
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingProject) return;
    setDeleting(true);
    try {
      await deleteAdminProject(deletingProject.id, csrfToken);
      onNotify('success', 'Proyek Dihapus', `Proyek "${deletingProject.title}" telah dihapus.`);
      setDeletingProject(null);
      loadData();
    } catch (err) {
      if (err.status === 401) {
        onUnauthorized();
        return;
      }
      onNotify('danger', 'Gagal Menghapus', err.message || 'Tidak dapat menghapus proyek.');
      setDeletingProject(null);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="d-flex flex-column gap-4">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2">
        <div>
          <h2 className="fp-heading-md mb-1">Kelola Proyek Portofolio</h2>
          <p className="small fp-text-muted mb-0">
            Data tersimpan di MySQL dan langsung ditampilkan di halaman Home &amp; Portofolio.
          </p>
        </div>
        <Button variant="primary" size="sm" onClick={openCreateModal} disabled={categories.length === 0}>
          <i className="bi bi-plus-lg me-1" aria-hidden="true" />
          Tambah Proyek
        </Button>
      </div>

      <Card className="fp-card">
        <Card.Body className="p-3">
          <Row className="g-2 align-items-center">
            <Col md={6}>
              <Form.Control
                type="search"
                size="sm"
                placeholder="Cari judul, slug, atau deskripsi proyek..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </Col>
            <Col md={4}>
              <Form.Select
                size="sm"
                value={filterCategory}
                onChange={(e) => setFilterCategory(e.target.value)}
                aria-label="Filter kategori proyek"
              >
                <option value="all">Semua Kategori ({projects.length})</option>
                {categories.map((cat) => (
                  <option key={cat.slug} value={cat.slug}>
                    {cat.name}
                  </option>
                ))}
              </Form.Select>
            </Col>
            <Col md={2} className="text-md-end small fp-mono fp-text-muted">
              {filteredProjects.length} item
            </Col>
          </Row>
        </Card.Body>
      </Card>

      {error ? <Alert variant="danger">{error}</Alert> : null}

      <Card className="fp-card">
        <Card.Body className="p-0">
          {loading ? (
            <div className="py-5 text-center">
              <Spinner animation="border" size="sm" className="me-2" />
              <span className="fp-text-muted">Memuat daftar proyek...</span>
            </div>
          ) : filteredProjects.length === 0 ? (
            <div className="p-5 text-center fp-text-muted small">
              Tidak ada proyek yang sesuai filter.
            </div>
          ) : (
            <div className="table-responsive">
              <Table hover className="mb-0 align-middle">
                <thead>
                  <tr>
                    <th className="ps-4">Proyek</th>
                    <th>Kategori</th>
                    <th>Tahun</th>
                    <th>Status</th>
                    <th className="text-end pe-4">Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredProjects.map((project) => (
                    <tr key={project.id}>
                      <td className="ps-4">
                        <div className="d-flex align-items-center gap-3">
                          {isPreviewableUrl(project.thumbnailUrl) ? (
                            <img
                              src={project.thumbnailUrl}
                              alt=""
                              width="44"
                              height="30"
                              className="rounded border object-fit-cover flex-shrink-0"
                            />
                          ) : null}
                          <div>
                            <div className="fw-semibold small">{project.title}</div>
                            <div className="fp-mono small fp-text-muted">{project.slug}</div>
                          </div>
                        </div>
                      </td>
                      <td>
                        <span className="fp-badge-category">{project.category?.name}</span>
                      </td>
                      <td className="fp-mono small">{project.year}</td>
                      <td>
                        {project.featured ? (
                          <Badge bg="primary">Unggulan</Badge>
                        ) : (
                          <Badge bg="secondary">Standar</Badge>
                        )}
                      </td>
                      <td className="text-end pe-4">
                        <div className="d-inline-flex gap-2">
                          <Button
                            size="sm"
                            variant="outline-secondary"
                            onClick={() => openEditModal(project)}
                          >
                            Edit
                          </Button>
                          <Button
                            size="sm"
                            variant="outline-danger"
                            onClick={() => setDeletingProject(project)}
                          >
                            Hapus
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </div>
          )}
        </Card.Body>
      </Card>

      <Modal show={showModal} onHide={() => setShowModal(false)} size="lg" scrollable>
        <Form onSubmit={handleSubmit}>
          <Modal.Header closeButton>
            <Modal.Title className="h5">
              {editingId ? 'Edit Proyek Portofolio' : 'Tambah Proyek Baru'}
            </Modal.Title>
          </Modal.Header>
          <Modal.Body>
            {formError ? (
              <Alert variant="danger" className="small py-2">
                {formError}
              </Alert>
            ) : null}

            <Row className="g-3">
              <Col md={7}>
                <Form.Group controlId="proj-title">
                  <Form.Label className="small fw-semibold">Judul Proyek *</Form.Label>
                  <Form.Control
                    type="text"
                    value={form.title}
                    onChange={(e) => handleFieldChange('title', e.target.value)}
                    required
                  />
                </Form.Group>
              </Col>
              <Col md={5}>
                <Form.Group controlId="proj-slug">
                  <Form.Label className="small fw-semibold">Slug URL *</Form.Label>
                  <Form.Control
                    type="text"
                    value={form.slug}
                    onChange={(e) => handleFieldChange('slug', e.target.value.toLowerCase())}
                    className="fp-mono"
                    required
                  />
                </Form.Group>
              </Col>

              <Col md={5}>
                <Form.Group controlId="proj-category">
                  <Form.Label className="small fw-semibold">Kategori *</Form.Label>
                  <Form.Select
                    value={form.categoryId}
                    onChange={(e) => handleFieldChange('categoryId', e.target.value)}
                    required
                  >
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name}
                      </option>
                    ))}
                  </Form.Select>
                </Form.Group>
              </Col>
              <Col md={3}>
                <Form.Group controlId="proj-year">
                  <Form.Label className="small fw-semibold">Tahun *</Form.Label>
                  <Form.Control
                    type="number"
                    min={2000}
                    max={2100}
                    value={form.year}
                    onChange={(e) => handleFieldChange('year', e.target.value)}
                    required
                  />
                </Form.Group>
              </Col>
              <Col md={4}>
                <Form.Group controlId="proj-order">
                  <Form.Label className="small fw-semibold">Urutan Tampil</Form.Label>
                  <Form.Control
                    type="number"
                    min={0}
                    max={999}
                    value={form.sortOrder}
                    onChange={(e) => handleFieldChange('sortOrder', e.target.value)}
                  />
                </Form.Group>
              </Col>

              <Col md={8}>
                <Form.Group controlId="proj-role">
                  <Form.Label className="small fw-semibold">Peran di Proyek *</Form.Label>
                  <Form.Control
                    type="text"
                    value={form.role}
                    onChange={(e) => handleFieldChange('role', e.target.value)}
                    placeholder="Contoh: Backend Developer"
                    required
                  />
                </Form.Group>
              </Col>
              <Col md={4} className="d-flex align-items-end">
                <Form.Check
                  type="switch"
                  id="proj-featured"
                  label="Proyek Unggulan (Carousel)"
                  checked={form.featured}
                  onChange={(e) => handleFieldChange('featured', e.target.checked)}
                />
              </Col>

              <Col md={6}>
                <Form.Group controlId="proj-repo">
                  <Form.Label className="small fw-semibold">URL Repositori (GitHub) *</Form.Label>
                  <Form.Control
                    type="url"
                    value={form.repoUrl}
                    onChange={(e) => handleFieldChange('repoUrl', e.target.value)}
                    placeholder="https://github.com/..."
                    required
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group controlId="proj-live">
                  <Form.Label className="small fw-semibold">URL Demo Live (Opsional)</Form.Label>
                  <Form.Control
                    type="url"
                    value={form.liveUrl}
                    onChange={(e) => handleFieldChange('liveUrl', e.target.value)}
                    placeholder="https://..."
                  />
                </Form.Group>
              </Col>

              <Col md={7}>
                <Form.Group controlId="proj-thumb">
                  <Form.Label className="small fw-semibold">URL / Path Thumbnail *</Form.Label>
                  <Form.Control
                    type="text"
                    value={form.thumbnailUrl}
                    onChange={(e) => handleFieldChange('thumbnailUrl', e.target.value)}
                    placeholder="/images/projects/nama.svg"
                    required
                  />
                </Form.Group>
              </Col>
              <Col md={5}>
                <Form.Group controlId="proj-thumb-alt">
                  <Form.Label className="small fw-semibold">Alt Text Thumbnail *</Form.Label>
                  <Form.Control
                    type="text"
                    value={form.thumbnailAlt}
                    onChange={(e) => handleFieldChange('thumbnailAlt', e.target.value)}
                    required
                  />
                </Form.Group>
              </Col>

              {isPreviewableUrl(form.thumbnailUrl) ? (
                <Col xs={12}>
                  <div className="small fp-text-muted mb-1">Pratinjau Thumbnail:</div>
                  <img
                    src={form.thumbnailUrl}
                    alt={form.thumbnailAlt || 'Pratinjau'}
                    style={{ maxHeight: '110px' }}
                    className="rounded border"
                  />
                </Col>
              ) : null}

              <Col xs={12}>
                <Form.Group controlId="proj-short">
                  <Form.Label className="small fw-semibold">Deskripsi Singkat (maks 320 karakter) *</Form.Label>
                  <Form.Control
                    as="textarea"
                    rows={2}
                    maxLength={320}
                    value={form.shortDescription}
                    onChange={(e) => handleFieldChange('shortDescription', e.target.value)}
                    required
                  />
                </Form.Group>
              </Col>

              <Col xs={12}>
                <Form.Group controlId="proj-full">
                  <Form.Label className="small fw-semibold">Deskripsi Lengkap *</Form.Label>
                  <Form.Control
                    as="textarea"
                    rows={4}
                    value={form.fullDescription}
                    onChange={(e) => handleFieldChange('fullDescription', e.target.value)}
                    required
                  />
                </Form.Group>
              </Col>

              <Col md={6}>
                <Form.Group controlId="proj-stack">
                  <Form.Label className="small fw-semibold">
                    Tech Stack (pisahkan dengan koma) *
                  </Form.Label>
                  <Form.Control
                    type="text"
                    value={form.techStackText}
                    onChange={(e) => handleFieldChange('techStackText', e.target.value)}
                    placeholder="Node.js, Express 5, MySQL, JWT"
                    required
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group controlId="proj-highlights">
                  <Form.Label className="small fw-semibold">
                    Poin Highlights (1 baris per poin) *
                  </Form.Label>
                  <Form.Control
                    as="textarea"
                    rows={3}
                    value={form.highlightsText}
                    onChange={(e) => handleFieldChange('highlightsText', e.target.value)}
                    placeholder="Arsitektur modular&#10;Validasi Zod ketat"
                    required
                  />
                </Form.Group>
              </Col>

              <Col xs={12}>
                <div className="d-flex justify-content-between align-items-center mb-2 pt-2 border-top">
                  <span className="small fw-semibold">Galeri Gambar Detail (Opsional)</span>
                  <Button type="button" size="sm" variant="outline-secondary" onClick={addImageRow}>
                    <i className="bi bi-plus-circle me-1" aria-hidden="true" />
                    Tambah Gambar
                  </Button>
                </div>

                {form.images.map((img, idx) => (
                  <Row key={idx} className="g-2 mb-2 align-items-center">
                    <Col md={4}>
                      <Form.Control
                        size="sm"
                        placeholder="URL /images/..."
                        value={img.url}
                        onChange={(e) => handleImageChange(idx, 'url', e.target.value)}
                      />
                    </Col>
                    <Col md={3}>
                      <Form.Control
                        size="sm"
                        placeholder="Alt text"
                        value={img.alt}
                        onChange={(e) => handleImageChange(idx, 'alt', e.target.value)}
                      />
                    </Col>
                    <Col md={4}>
                      <Form.Control
                        size="sm"
                        placeholder="Caption (opsional)"
                        value={img.caption}
                        onChange={(e) => handleImageChange(idx, 'caption', e.target.value)}
                      />
                    </Col>
                    <Col md={1} className="text-end">
                      <Button
                        type="button"
                        size="sm"
                        variant="outline-danger"
                        onClick={() => removeImageRow(idx)}
                        aria-label="Hapus gambar"
                      >
                        <i className="bi bi-x-lg" aria-hidden="true" />
                      </Button>
                    </Col>
                  </Row>
                ))}
              </Col>
            </Row>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="outline-secondary" onClick={() => setShowModal(false)} disabled={saving}>
              Batal
            </Button>
            <Button type="submit" variant="primary" disabled={saving}>
              {saving ? 'Menyimpan...' : 'Simpan Proyek'}
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>

      <Modal show={Boolean(deletingProject)} onHide={() => setDeletingProject(null)} centered>
        <Modal.Header closeButton>
          <Modal.Title className="h5">Hapus Proyek</Modal.Title>
        </Modal.Header>
        <Modal.Body className="small">
          Yakin ingin menghapus proyek <strong>{deletingProject?.title}</strong> secara permanen?
        </Modal.Body>
        <Modal.Footer>
          <Button variant="outline-secondary" onClick={() => setDeletingProject(null)} disabled={deleting}>
            Batal
          </Button>
          <Button variant="danger" onClick={handleConfirmDelete} disabled={deleting}>
            {deleting ? 'Menghapus...' : 'Hapus Proyek'}
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
}
