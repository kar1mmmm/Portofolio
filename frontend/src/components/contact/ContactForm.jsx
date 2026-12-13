import { useEffect, useMemo, useRef, useState } from 'react';
import { Alert, Button, Card, Col, Form, Row, Spinner } from 'react-bootstrap';
import { AnimatePresence, motion } from 'motion/react';
import { contactSubjects } from '../../data/siteData';
import { submitContactMessage } from '../../lib/api';
import { EASE_SMOOTH } from '../motion/MotionPrimitives';

const INITIAL_FORM = {
  name: '',
  email: '',
  phone: '',
  subject: '',
  message: '',
  agreeTerms: false,
  website: '', // honeypot anti-spam
};

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_REGEX = /^[0-9+\-\s()]{8,20}$/;

function validateFields(values) {
  const errors = {};

  const name = values.name.trim();
  if (!name) errors.name = 'Nama lengkap wajib diisi.';
  else if (name.length < 2) errors.name = 'Nama minimal 2 karakter.';
  else if (name.length > 100) errors.name = 'Nama maksimal 100 karakter.';

  const email = values.email.trim();
  if (!email) errors.email = 'Alamat email wajib diisi.';
  else if (!EMAIL_REGEX.test(email)) errors.email = 'Masukkan format email yang valid.';

  const phone = values.phone.trim();
  if (!phone) errors.phone = 'Nomor telepon wajib diisi.';
  else if (!PHONE_REGEX.test(phone)) {
    errors.phone = 'Gunakan 8–20 karakter angka, spasi, +, -, atau tanda kurung.';
  }

  if (!values.subject) errors.subject = 'Pilih subjek pesan terlebih dahulu.';

  const message = values.message.trim();
  if (!message) errors.message = 'Pesan wajib diisi.';
  else if (message.length < 10) errors.message = 'Pesan minimal 10 karakter agar jelas.';
  else if (message.length > 2000) errors.message = 'Pesan maksimal 2000 karakter.';

  if (!values.agreeTerms) {
    errors.agreeTerms = 'Centang persetujuan syarat dan ketentuan untuk mengirim.';
  }

  return errors;
}

export default function ContactForm({ onNotifyToast }) {
  const [values, setValues] = useState(INITIAL_FORM);
  const [touched, setTouched] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [alertState, setAlertState] = useState(null);
  const alertRef = useRef(null);

  const errors = useMemo(() => validateFields(values), [values]);
  const remainingCount = Object.keys(errors).length;
  const isFormValid = remainingCount === 0;
  const hasAnyTouched = Object.values(touched).some(Boolean);

  useEffect(() => {
    if (alertState && alertRef.current) {
      alertRef.current.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      alertRef.current.focus({ preventScroll: true });
    }
  }, [alertState]);

  const handleChange = (e) => {
    const { name, type, value, checked } = e.target;
    setValues((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleBlur = (e) => {
    const { name } = e.target;
    setTouched((prev) => ({ ...prev, [name]: true }));
  };

  const getFieldState = (fieldName) => {
    if (!touched[fieldName]) return { isValid: false, isInvalid: false };
    return {
      isValid: !errors[fieldName],
      isInvalid: Boolean(errors[fieldName]),
    };
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setTouched({
      name: true,
      email: true,
      phone: true,
      subject: true,
      message: true,
      agreeTerms: true,
    });

    if (!isFormValid) {
      setAlertState({
        variant: 'danger',
        title: 'Validasi Belum Lengkap',
        message: 'Mohon periksa kembali kolom yang ditandai merah sebelum mengirim pesan.',
      });
      return;
    }

    setSubmitting(true);
    setAlertState(null);

    try {
      await submitContactMessage({
        name: values.name.trim(),
        email: values.email.trim(),
        phone: values.phone.trim(),
        subject: values.subject,
        message: values.message.trim(),
        agreeTerms: true,
        website: values.website,
      });

      setAlertState({
        variant: 'success',
        title: 'Pesan Terkirim',
        message:
          'Terima kasih. Pesan Anda telah diterima dan disimpan dengan aman di server backend.',
      });
      onNotifyToast({
        variant: 'success',
        title: 'Pesan Terkirim',
        message: 'Pesan Anda berhasil dikirim ke Abdul Karim.',
      });

      setValues(INITIAL_FORM);
      setTouched({});
    } catch (err) {
      const isNetworkOrTimeout =
        err.code === 'TIMEOUT' || err.name === 'TypeError' || !err.status;

      if (isNetworkOrTimeout) {
        setAlertState({
          variant: 'warning',
          title: 'Server API Lokal Belum Aktif',
          message:
            'Pesan tidak dapat dikirim karena backend lokal (http://localhost:4000) belum berjalan. Jalankan server backend atau hubungi langsung via email abdulkariim317@gmail.com.',
        });
        onNotifyToast({
          variant: 'warning',
          title: 'API Tidak Terjangkau',
          message: 'Pastikan server backend sudah berjalan di port 4000.',
        });
      } else {
        setAlertState({
          variant: 'danger',
          title: err.status === 429 ? 'Batas Pengiriman Tercapai' : 'Gagal Mengirim Pesan',
          message: err.message || 'Terjadi kesalahan saat memproses pesan Anda.',
        });
        onNotifyToast({
          variant: 'danger',
          title: 'Pengiriman Gagal',
          message: err.message || 'Periksa kembali input Anda.',
        });
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleFormKeyDown = (e) => {
    if (e.key === 'Enter' && e.target.tagName !== 'TEXTAREA' && !isFormValid) {
      e.preventDefault();
      setTouched({
        name: true,
        email: true,
        phone: true,
        subject: true,
        message: true,
        agreeTerms: true,
      });
      setAlertState({
        variant: 'danger',
        title: 'Validasi Belum Lengkap',
        message: 'Mohon periksa kembali kolom yang ditandai merah sebelum mengirim pesan.',
      });
    }
  };

  return (
    <Card className="fp-card">
      <Card.Body className="p-4 p-md-5">
        <div className="pb-4 mb-4 border-bottom">
          <h2 className="fp-heading-sm mb-1">Formulir Kontak</h2>
          <p className="fp-text-muted small mb-0">
            Kolom bertanda <span className="fp-required-mark">*</span> wajib diisi. Tombol kirim akan
            aktif otomatis setelah seluruh input valid.
          </p>
        </div>
        <AnimatePresence>
          {alertState ? (
            <motion.div
              ref={alertRef}
              tabIndex={-1}
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.24, ease: EASE_SMOOTH }}
            >
              <Alert
                variant={alertState.variant}
                dismissible
                onClose={() => setAlertState(null)}
                className="mb-4"
              >
                <Alert.Heading as="h3" className="h6 mb-1">
                  {alertState.title}
                </Alert.Heading>
                <p className="mb-0 small">{alertState.message}</p>
              </Alert>
            </motion.div>
          ) : null}
        </AnimatePresence>

        <Form noValidate onSubmit={handleSubmit} onKeyDown={handleFormKeyDown}>
          {/* Field honeypot tersembunyi untuk menyaring spam bot */}
          <div className="fp-hp-field" aria-hidden="true">
            <label htmlFor="contact-website">Website</label>
            <input
              id="contact-website"
              type="text"
              name="website"
              tabIndex={-1}
              autoComplete="off"
              value={values.website}
              onChange={handleChange}
            />
          </div>

          <Row className="g-3">
            <Col md={6}>
              <Form.Group controlId="contact-name">
                <Form.Label className="small fw-semibold">
                  Nama Lengkap<span className="fp-required-mark">*</span>
                </Form.Label>
                <Form.Control
                  type="text"
                  name="name"
                  placeholder="Masukkan nama Anda"
                  autoComplete="name"
                  value={values.name}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  required
                  className="fp-form-control"
                  {...getFieldState('name')}
                />
                <Form.Control.Feedback type="valid">Nama valid.</Form.Control.Feedback>
                <Form.Control.Feedback type="invalid">{errors.name}</Form.Control.Feedback>
              </Form.Group>
            </Col>

            <Col md={6}>
              <Form.Group controlId="contact-email">
                <Form.Label className="small fw-semibold">
                  Email<span className="fp-required-mark">*</span>
                </Form.Label>
                <Form.Control
                  type="email"
                  name="email"
                  placeholder="nama@domain.com"
                  autoComplete="email"
                  value={values.email}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  required
                  className="fp-form-control"
                  {...getFieldState('email')}
                />
                <Form.Control.Feedback type="valid">Format email valid.</Form.Control.Feedback>
                <Form.Control.Feedback type="invalid">{errors.email}</Form.Control.Feedback>
              </Form.Group>
            </Col>

            <Col md={6}>
              <Form.Group controlId="contact-phone">
                <Form.Label className="small fw-semibold">
                  Nomor Telepon<span className="fp-required-mark">*</span>
                </Form.Label>
                <Form.Control
                  type="tel"
                  name="phone"
                  placeholder="+62 812-xxxx-xxxx"
                  autoComplete="tel"
                  value={values.phone}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  required
                  className="fp-form-control"
                  {...getFieldState('phone')}
                />
                <Form.Control.Feedback type="valid">Nomor telepon valid.</Form.Control.Feedback>
                <Form.Control.Feedback type="invalid">{errors.phone}</Form.Control.Feedback>
              </Form.Group>
            </Col>

            <Col md={6}>
              <Form.Group controlId="contact-subject">
                <Form.Label className="small fw-semibold">
                  Subjek<span className="fp-required-mark">*</span>
                </Form.Label>
                <Form.Select
                  name="subject"
                  value={values.subject}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  required
                  className="fp-form-control"
                  {...getFieldState('subject')}
                >
                  <option value="">Pilih subjek pesan...</option>
                  {contactSubjects.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </Form.Select>
                <Form.Control.Feedback type="valid">Subjek dipilih.</Form.Control.Feedback>
                <Form.Control.Feedback type="invalid">{errors.subject}</Form.Control.Feedback>
              </Form.Group>
            </Col>

            <Col xs={12}>
              <Form.Group controlId="contact-message">
                <div className="d-flex justify-content-between align-items-baseline">
                  <Form.Label className="small fw-semibold">
                    Pesan<span className="fp-required-mark">*</span>
                  </Form.Label>
                  <span className="small fp-mono fp-text-muted">
                    {values.message.trim().length}/2000
                  </span>
                </div>
                <Form.Control
                  as="textarea"
                  rows={5}
                  name="message"
                  placeholder="Tuliskan pesan, tujuan kolaborasi, atau pertanyaan Anda secara ringkas..."
                  value={values.message}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  required
                  className="fp-form-control"
                  {...getFieldState('message')}
                />
                <Form.Control.Feedback type="valid">Pesan sudah sesuai.</Form.Control.Feedback>
                <Form.Control.Feedback type="invalid">{errors.message}</Form.Control.Feedback>
              </Form.Group>
            </Col>

            <Col xs={12}>
              <Form.Group controlId="contact-terms">
                <Form.Check
                  type="checkbox"
                  name="agreeTerms"
                  className="fp-terms-check"
                  checked={values.agreeTerms}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  isInvalid={Boolean(touched.agreeTerms && errors.agreeTerms)}
                  isValid={Boolean(touched.agreeTerms && !errors.agreeTerms)}
                  label={
                    <span className="small d-block">
                      <span className="fw-semibold">I agree to terms and conditions</span>
                      <span className="fp-required-mark">*</span>
                      <span className="d-block fp-text-muted">
                        Data yang dikirim hanya digunakan untuk keperluan komunikasi terkait pesan
                        ini.
                      </span>
                    </span>
                  }
                  feedback={errors.agreeTerms}
                  feedbackType="invalid"
                />
              </Form.Group>
            </Col>

            <Col xs={12} className="pt-2 d-flex flex-wrap align-items-center gap-3">
              <Button
                type="submit"
                variant="primary"
                disabled={!isFormValid || submitting}
                className="d-inline-flex align-items-center gap-2"
              >
                {submitting ? (
                  <>
                    <Spinner animation="border" size="sm" role="status" aria-hidden="true" />
                    <span>Mengirim Pesan...</span>
                  </>
                ) : (
                  <>
                    <i className="bi bi-send" aria-hidden="true" />
                    <span>Kirim Pesan</span>
                  </>
                )}
              </Button>
              {hasAnyTouched && !isFormValid ? (
                <span className="small fp-text-muted">
                  {remainingCount} kolom wajib belum lengkap
                </span>
              ) : null}
            </Col>
          </Row>
        </Form>
      </Card.Body>
    </Card>
  );
}
