import { useEffect, useRef, useState } from 'react';
import { Badge, Button, Modal } from 'react-bootstrap';

function isSafeReportUrl(url = '') {
  const trimmed = String(url).trim();
  return (
    trimmed.startsWith('https://') ||
    trimmed.startsWith('http://') ||
    trimmed.startsWith('/')
  );
}

function formatWeekLabel(weekNumber) {
  const num = Number(weekNumber);
  if (!Number.isFinite(num) || num <= 0) return 'Pekan';
  return `Pekan ${String(num).padStart(2, '0')}`;
}

export default function ReportDetailModal({ item, show, onHide, onCopyUrl }) {
  const [copyStatus, setCopyStatus] = useState('idle');
  const timerRef = useRef(null);

  useEffect(() => {
    setCopyStatus('idle');
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, [item?.week?.id, show]);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const practicum = item?.practicum || null;
  const week = item?.week || null;
  const hasFileUrl = isSafeReportUrl(week?.fileUrl);
  const hasRepoUrl = isSafeReportUrl(week?.repoUrl);

  const handleCopy = async () => {
    if (!hasFileUrl || !onCopyUrl) return;
    const ok = await onCopyUrl(week.fileUrl, `${practicum?.name || 'Praktikum'} (${formatWeekLabel(week.weekNumber)})`);
    setCopyStatus(ok ? 'copied' : 'error');
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      setCopyStatus('idle');
    }, 1800);
  };

  return (
    <Modal show={show} onHide={onHide} size="lg" centered aria-labelledby="report-detail-title">
      <Modal.Header closeButton className="fp-modal-header">
        <div className="d-flex flex-column gap-1">
          <div className="d-flex flex-wrap align-items-center gap-2">
            {practicum?.name ? (
              <Badge bg="" className="fp-badge-category">
                {practicum.name}
              </Badge>
            ) : null}
            {week ? (
              <span className="fp-mono small fp-text-muted">
                {formatWeekLabel(week.weekNumber)}
              </span>
            ) : null}
            {week?.fileType ? (
              <span className="fp-mono small fp-text-muted">· {week.fileType}</span>
            ) : null}
          </div>
          <Modal.Title id="report-detail-title" className="h4 mb-0">
            {week?.title || 'Detail Laporan Praktikum'}
          </Modal.Title>
        </div>
      </Modal.Header>

      <Modal.Body className="p-4">
        {week && practicum ? (
          <div className="d-flex flex-column gap-4">
            <div className="fp-modal-specs">
              <div>
                <div className="small fp-text-muted mb-1">Mata Praktikum</div>
                <div className="fw-semibold small">
                  {practicum.name}
                  {practicum.courseCode ? ` (${practicum.courseCode})` : ''}
                </div>
              </div>
              <div>
                <div className="small fp-text-muted mb-1">Semester</div>
                <div className="fw-semibold small">{practicum.semester || 'Belum ditentukan'}</div>
              </div>
              <div>
                <div className="small fp-text-muted mb-1">Tanggal / Format</div>
                <div className="fw-semibold small fp-mono">
                  {week.date || 'Belum diisi'} · {week.fileType || 'PDF'}
                </div>
              </div>
            </div>

            <div>
              <h3 className="h6 mb-2">Ringkasan &amp; Catatan Praktikum</h3>
              <p className="fp-text-muted mb-0 fp-report-summary-text">
                {week.summary ||
                  'Belum ada catatan tambahan untuk laporan pekan ini. Buka tautan dokumen untuk membaca isi laporan lengkap.'}
              </p>
            </div>

            {!hasFileUrl ? (
              <div className="p-3 rounded border fp-report-placeholder-note small fp-text-muted">
                <i className="bi bi-clock-history me-2" aria-hidden="true" />
                Tautan berkas laporan untuk pekan ini belum diunggah.
              </div>
            ) : null}
          </div>
        ) : null}
      </Modal.Body>

      <Modal.Footer className="d-flex flex-wrap justify-content-between gap-2">
        <div className="d-flex flex-wrap gap-2">
          {hasFileUrl ? (
            <>
              <a
                href={week.fileUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-primary btn-sm"
              >
                <i className="bi bi-file-earmark-arrow-up me-1" aria-hidden="true" />
                <span>Buka Laporan</span>
              </a>
              <Button
                type="button"
                variant="outline-secondary"
                size="sm"
                className="fp-copy-btn"
                onClick={handleCopy}
              >
                <i
                  className={`bi ${
                    copyStatus === 'copied'
                      ? 'bi-check2'
                      : copyStatus === 'error'
                        ? 'bi-exclamation-triangle'
                        : 'bi-clipboard'
                  }`}
                  aria-hidden="true"
                />
                <span>
                  {copyStatus === 'copied'
                    ? 'Tautan Disalin'
                    : copyStatus === 'error'
                      ? 'Gagal Menyalin'
                      : 'Salin Tautan'}
                </span>
              </Button>
            </>
          ) : null}

          {hasRepoUrl ? (
            <a
              href={week.repoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-outline-secondary btn-sm"
            >
              <i className="bi bi-github me-1" aria-hidden="true" />
              <span>Source Code</span>
            </a>
          ) : null}
        </div>

        <Button type="button" variant="outline-secondary" size="sm" onClick={onHide}>
          Tutup
        </Button>
      </Modal.Footer>
    </Modal>
  );
}
