import { useCallback, useEffect, useState } from 'react';
import { Alert, Badge, Button, ButtonGroup, Card, Modal, Spinner } from 'react-bootstrap';
import {
  deleteAdminMessage,
  fetchAdminMessages,
  toggleAdminMessageRead,
} from '../../lib/api';

const SUBJECT_LABELS = {
  kolaborasi: 'Kolaborasi Proyek',
  rekrutmen: 'Magang / Rekrutmen',
  konsultasi: 'Diskusi Teknis',
  lainnya: 'Pertanyaan Lainnya',
};

function formatDate(iso) {
  try {
    return new Intl.DateTimeFormat('id-ID', {
      dateStyle: 'medium',
      timeStyle: 'short',
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export default function MessagesInbox({ csrfToken, onNotify, onUnauthorized }) {
  const [messages, setMessages] = useState([]);
  const [meta, setMeta] = useState({ page: 1, total: 0, totalPages: 1, unreadCount: 0 });
  const [filterMode, setFilterMode] = useState('all'); // 'all' | 'unread'
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deletingMsg, setDeletingMsg] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadMessages = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetchAdminMessages({
        page,
        limit: 15,
        unreadOnly: filterMode === 'unread' ? 'true' : undefined,
      });
      setMessages(res.data || []);
      if (res.meta) setMeta(res.meta);
    } catch (err) {
      if (err.status === 401) {
        onUnauthorized();
        return;
      }
      setError(err.message || 'Gagal memuat pesan masuk.');
    } finally {
      setLoading(false);
    }
  }, [page, filterMode, onUnauthorized]);

  useEffect(() => {
    loadMessages();
  }, [loadMessages]);

  const handleToggleRead = async (msg) => {
    try {
      await toggleAdminMessageRead(msg.id, !msg.isRead, csrfToken);
      onNotify(
        'success',
        'Status Pesan Diperbarui',
        !msg.isRead ? 'Pesan ditandai sudah dibaca.' : 'Pesan ditandai belum dibaca.'
      );
      loadMessages();
    } catch (err) {
      if (err.status === 401) {
        onUnauthorized();
        return;
      }
      onNotify('danger', 'Gagal Memperbarui', err.message);
    }
  };

  const handleDelete = async () => {
    if (!deletingMsg) return;
    setDeleting(true);
    try {
      await deleteAdminMessage(deletingMsg.id, csrfToken);
      onNotify('success', 'Pesan Dihapus', `Pesan dari ${deletingMsg.name} telah dihapus.`);
      setDeletingMsg(null);
      loadMessages();
    } catch (err) {
      if (err.status === 401) {
        onUnauthorized();
        return;
      }
      onNotify('danger', 'Gagal Menghapus', err.message);
      setDeletingMsg(null);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="d-flex flex-column gap-4">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-3">
        <div>
          <h2 className="fp-heading-md mb-1">Kotak Masuk Pesan Kontak</h2>
          <p className="small fp-text-muted mb-0">
            Total {meta.total} pesan tersimpan ({meta.unreadCount} belum dibaca).
          </p>
        </div>

        <div className="d-flex flex-wrap gap-2">
          <ButtonGroup size="sm">
            <Button
              variant={filterMode === 'all' ? 'primary' : 'outline-secondary'}
              onClick={() => {
                setFilterMode('all');
                setPage(1);
              }}
            >
              Semua
            </Button>
            <Button
              variant={filterMode === 'unread' ? 'primary' : 'outline-secondary'}
              onClick={() => {
                setFilterMode('unread');
                setPage(1);
              }}
            >
              Belum Dibaca ({meta.unreadCount})
            </Button>
          </ButtonGroup>

          <Button size="sm" variant="outline-secondary" onClick={loadMessages}>
            <i className="bi bi-arrow-clockwise" aria-hidden="true" />
          </Button>
        </div>
      </div>

      {error ? <Alert variant="danger">{error}</Alert> : null}

      {loading ? (
        <div className="py-5 text-center">
          <Spinner animation="border" size="sm" className="me-2" />
          <span className="fp-text-muted">Memuat pesan...</span>
        </div>
      ) : messages.length === 0 ? (
        <Card className="fp-card">
          <Card.Body className="p-5 text-center fp-text-muted small">
            {filterMode === 'unread'
              ? 'Tidak ada pesan yang belum dibaca.'
              : 'Belum ada pesan masuk dari formulir kontak.'}
          </Card.Body>
        </Card>
      ) : (
        <div className="d-flex flex-column gap-3">
          {messages.map((msg) => (
            <Card
              key={msg.id}
              className={`fp-card ${!msg.isRead ? 'fp-admin-unread-card' : ''}`}
            >
              <Card.Body className="p-4">
                <div className="d-flex flex-wrap justify-content-between align-items-start gap-2 mb-2">
                  <div>
                    <div className="d-flex flex-wrap align-items-center gap-2 mb-1">
                      <span className="fw-semibold">{msg.name}</span>
                      <Badge bg={msg.isRead ? 'secondary' : 'primary'}>
                        {msg.isRead ? 'Sudah Dibaca' : 'Baru'}
                      </Badge>
                      <span className="fp-badge-stack">
                        {SUBJECT_LABELS[msg.subject] || msg.subject}
                      </span>
                    </div>
                    <div className="small fp-text-muted d-flex flex-wrap gap-3">
                      <a href={`mailto:${msg.email}`} className="text-decoration-none">
                        <i className="bi bi-envelope me-1" aria-hidden="true" />
                        {msg.email}
                      </a>
                      <span className="fp-mono">
                        <i className="bi bi-telephone me-1" aria-hidden="true" />
                        {msg.phone}
                      </span>
                    </div>
                  </div>
                  <span className="small fp-mono fp-text-muted">{formatDate(msg.createdAt)}</span>
                </div>

                <p className="mb-3 mt-3 small fp-admin-message-body">{msg.message}</p>

                <div className="d-flex flex-wrap justify-content-end gap-2 pt-2 border-top">
                  <Button
                    size="sm"
                    variant="outline-secondary"
                    onClick={() => handleToggleRead(msg)}
                  >
                    <i
                      className={`bi ${msg.isRead ? 'bi-envelope' : 'bi-check2-all'} me-1`}
                      aria-hidden="true"
                    />
                    {msg.isRead ? 'Tandai Belum Dibaca' : 'Tandai Sudah Dibaca'}
                  </Button>
                  <Button
                    size="sm"
                    variant="outline-danger"
                    onClick={() => setDeletingMsg(msg)}
                  >
                    <i className="bi bi-trash me-1" aria-hidden="true" />
                    Hapus
                  </Button>
                </div>
              </Card.Body>
            </Card>
          ))}
        </div>
      )}

      {meta.totalPages > 1 ? (
        <div className="d-flex justify-content-between align-items-center">
          <Button
            size="sm"
            variant="outline-secondary"
            disabled={page <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
          >
            Sebelumnya
          </Button>
          <span className="small fp-mono fp-text-muted">
            Halaman {meta.page} dari {meta.totalPages}
          </span>
          <Button
            size="sm"
            variant="outline-secondary"
            disabled={page >= meta.totalPages}
            onClick={() => setPage((p) => Math.min(meta.totalPages, p + 1))}
          >
            Berikutnya
          </Button>
        </div>
      ) : null}

      <Modal show={Boolean(deletingMsg)} onHide={() => setDeletingMsg(null)} centered>
        <Modal.Header closeButton>
          <Modal.Title className="h5">Hapus Pesan Kontak</Modal.Title>
        </Modal.Header>
        <Modal.Body className="small">
          Yakin ingin menghapus pesan dari <strong>{deletingMsg?.name}</strong> secara permanen?
        </Modal.Body>
        <Modal.Footer>
          <Button variant="outline-secondary" onClick={() => setDeletingMsg(null)} disabled={deleting}>
            Batal
          </Button>
          <Button variant="danger" onClick={handleDelete} disabled={deleting}>
            {deleting ? 'Menghapus...' : 'Hapus Pesan'}
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
}
