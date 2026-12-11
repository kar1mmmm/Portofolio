import { useCallback, useEffect, useState } from 'react';
import { Alert, Badge, Button, Card, Form, Modal, Spinner, Table } from 'react-bootstrap';
import {
  createAdminCategory,
  deleteAdminCategory,
  fetchAdminCategories,
  updateAdminCategory,
} from '../../lib/api';

function toSlug(value) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

export default function CategoriesManager({ csrfToken, onNotify, onUnauthorized }) {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [showFormModal, setShowFormModal] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [slug, setSlug] = useState('');
  const [name, setName] = useState('');
  const [sortOrder, setSortOrder] = useState(0);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');

  const [deletingItem, setDeletingItem] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadCategories = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetchAdminCategories();
      setCategories(res.data || []);
    } catch (err) {
      if (err.status === 401) {
        onUnauthorized();
        return;
      }
      setError(err.message || 'Gagal memuat daftar kategori.');
    } finally {
      setLoading(false);
    }
  }, [onUnauthorized]);

  useEffect(() => {
    loadCategories();
  }, [loadCategories]);

  const openCreateModal = () => {
    setEditingItem(null);
    setName('');
    setSlug('');
    setSortOrder(categories.length + 1);
    setFormError('');
    setShowFormModal(true);
  };

  const openEditModal = (cat) => {
    setEditingItem(cat);
    setName(cat.name);
    setSlug(cat.slug);
    setSortOrder(cat.sortOrder ?? 0);
    setFormError('');
    setShowFormModal(true);
  };

  const handleSave = async (event) => {
    event.preventDefault();
    setSaving(true);
    setFormError('');

    const payload = {
      name: name.trim(),
      slug: slug.trim().toLowerCase(),
      sortOrder: Number(sortOrder) || 0,
    };

    try {
      if (editingItem) {
        await updateAdminCategory(editingItem.id, payload, csrfToken);
        onNotify('success', 'Kategori Diperbarui', `Kategori "${payload.name}" berhasil disimpan.`);
      } else {
        await createAdminCategory(payload, csrfToken);
        onNotify('success', 'Kategori Dibuat', `Kategori "${payload.name}" berhasil ditambahkan.`);
      }
      setShowFormModal(false);
      loadCategories();
    } catch (err) {
      if (err.status === 401) {
        onUnauthorized();
        return;
      }
      const detailsText = (err.details || []).map((d) => `${d.field}: ${d.message}`).join(' • ');
      setFormError(detailsText || err.message || 'Gagal menyimpan kategori.');
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingItem) return;
    setDeleting(true);
    try {
      await deleteAdminCategory(deletingItem.id, csrfToken);
      onNotify('success', 'Kategori Dihapus', `Kategori "${deletingItem.name}" telah dihapus.`);
      setDeletingItem(null);
      loadCategories();
    } catch (err) {
      if (err.status === 401) {
        onUnauthorized();
        return;
      }
      onNotify('danger', 'Gagal Menghapus', err.message || 'Kategori tidak dapat dihapus.');
      setDeletingItem(null);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="d-flex flex-column gap-4">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2">
        <div>
          <h2 className="fp-heading-md mb-1">Kelola Kategori Portofolio</h2>
          <p className="small fp-text-muted mb-0">
            Kategori digunakan sebagai tab filter di halaman Portofolio. Kategori yang masih memiliki proyek tidak dapat dihapus.
          </p>
        </div>
        <Button variant="primary" size="sm" onClick={openCreateModal}>
          <i className="bi bi-plus-lg me-1" aria-hidden="true" />
          Tambah Kategori
        </Button>
      </div>

      {error ? <Alert variant="danger">{error}</Alert> : null}

      <Card className="fp-card">
        <Card.Body className="p-0">
          {loading ? (
            <div className="py-5 text-center">
              <Spinner animation="border" size="sm" className="me-2" />
              <span className="fp-text-muted">Memuat kategori...</span>
            </div>
          ) : categories.length === 0 ? (
            <div className="p-4 text-center fp-text-muted small">Belum ada kategori terdaftar.</div>
          ) : (
            <div className="table-responsive">
              <Table hover className="mb-0 align-middle">
                <thead>
                  <tr>
                    <th className="ps-4">Urutan</th>
                    <th>Nama Kategori</th>
                    <th>Slug</th>
                    <th>Jumlah Proyek</th>
                    <th className="text-end pe-4">Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {categories.map((cat) => (
                    <tr key={cat.id}>
                      <td className="ps-4 fp-mono">{cat.sortOrder}</td>
                      <td className="fw-semibold">{cat.name}</td>
                      <td className="fp-mono small fp-text-muted">{cat.slug}</td>
                      <td>
                        <Badge bg="secondary" className="fp-mono">
                          {cat.projectCount ?? 0} proyek
                        </Badge>
                      </td>
                      <td className="text-end pe-4">
                        <div className="d-inline-flex gap-2">
                          <Button
                            size="sm"
                            variant="outline-secondary"
                            onClick={() => openEditModal(cat)}
                          >
                            Edit
                          </Button>
                          <Button
                            size="sm"
                            variant="outline-danger"
                            onClick={() => setDeletingItem(cat)}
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

      <Modal show={showFormModal} onHide={() => setShowFormModal(false)} centered>
        <Form onSubmit={handleSave}>
          <Modal.Header closeButton>
            <Modal.Title className="h5">
              {editingItem ? 'Edit Kategori' : 'Tambah Kategori Baru'}
            </Modal.Title>
          </Modal.Header>
          <Modal.Body>
            {formError ? (
              <Alert variant="danger" className="small py-2">
                {formError}
              </Alert>
            ) : null}

            <Form.Group className="mb-3" controlId="cat-name">
              <Form.Label className="small fw-semibold">Nama Kategori *</Form.Label>
              <Form.Control
                type="text"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (!editingItem) setSlug(toSlug(e.target.value));
                }}
                required
                placeholder="Contoh: Backend & Keamanan"
              />
            </Form.Group>

            <Form.Group className="mb-3" controlId="cat-slug">
              <Form.Label className="small fw-semibold">Slug (huruf kecil &amp; tanda hubung) *</Form.Label>
              <Form.Control
                type="text"
                value={slug}
                onChange={(e) => setSlug(e.target.value.toLowerCase())}
                required
                placeholder="contoh: backend-keamanan"
                className="fp-mono"
              />
            </Form.Group>

            <Form.Group controlId="cat-order">
              <Form.Label className="small fw-semibold">Urutan Tampil</Form.Label>
              <Form.Control
                type="number"
                min={0}
                max={999}
                value={sortOrder}
                onChange={(e) => setSortOrder(e.target.value)}
              />
            </Form.Group>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="outline-secondary" onClick={() => setShowFormModal(false)} disabled={saving}>
              Batal
            </Button>
            <Button type="submit" variant="primary" disabled={saving}>
              {saving ? 'Menyimpan...' : 'Simpan Kategori'}
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>

      <Modal show={Boolean(deletingItem)} onHide={() => setDeletingItem(null)} centered>
        <Modal.Header closeButton>
          <Modal.Title className="h5">Konfirmasi Hapus Kategori</Modal.Title>
        </Modal.Header>
        <Modal.Body className="small">
          Yakin ingin menghapus kategori <strong>{deletingItem?.name}</strong>? Jika masih dipakai
          oleh proyek, sistem akan menolak penghapusan.
        </Modal.Body>
        <Modal.Footer>
          <Button variant="outline-secondary" onClick={() => setDeletingItem(null)} disabled={deleting}>
            Batal
          </Button>
          <Button variant="danger" onClick={handleConfirmDelete} disabled={deleting}>
            {deleting ? 'Menghapus...' : 'Hapus'}
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
}
