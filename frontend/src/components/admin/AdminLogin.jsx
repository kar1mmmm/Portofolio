import { useState } from 'react';
import { Alert, Button, Card, Container, Form, InputGroup, Spinner } from 'react-bootstrap';
import { loginAdmin } from '../../lib/api';

export default function AdminLogin({ onSuccess, sessionNotice, theme, onToggleTheme }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!username.trim() || !password) return;

    setSubmitting(true);
    setErrorMsg('');

    try {
      const res = await loginAdmin({
        username: username.trim(),
        password,
      });
      if (res?.data?.user && res?.data?.csrfToken) {
        onSuccess(res.data);
      } else {
        setErrorMsg('Respons autentikasi dari server tidak lengkap.');
      }
    } catch (err) {
      setErrorMsg(err.message || 'Username atau password tidak valid.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-vh-100 d-flex flex-column justify-content-center py-5 fp-admin-login-bg">
      <Container className="fp-admin-login-container">
        <div className="d-flex justify-content-between align-items-center mb-4">
          <a href="index.html" className="fp-brand text-decoration-none">
            <span className="fp-brand-mark" aria-hidden="false">
              AK
            </span>
            {/* <span>Portal CMS</span> */}
          </a>
          <button
            type="button"
            className="fp-theme-toggle"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'Aktifkan mode terang' : 'Aktifkan mode gelap'}
          >
            <i className={`bi ${theme === 'dark' ? 'bi-sun' : 'bi-moon-stars'}`} aria-hidden="true" />
          </button>
        </div>

        <Card className="fp-card shadow-sm">
          <Card.Body className="p-4 p-md-5">
            <div className="mb-4">
              {/* <span className="fp-badge-category mb-2 d-inline-block">Custom JS CMS</span> */}
              <h1 className="fp-heading-md mb-1">Masuk Dashboard Admin</h1>
              {/* <p className="small fp-text-muted mb-0">
                Kelola proyek, kategori, konten profil/skills/timeline, dan kotak masuk pesan.
              </p> */}
            </div>

            {sessionNotice ? (
              <Alert variant="warning" className="small py-2">
                {sessionNotice}
              </Alert>
            ) : null}

            {errorMsg ? (
              <Alert variant="danger" className="small py-2" dismissible onClose={() => setErrorMsg('')}>
                {errorMsg}
              </Alert>
            ) : null}

            <Form onSubmit={handleSubmit} noValidate>
              <Form.Group className="mb-3" controlId="cms-login-username">
                <Form.Label className="small fw-semibold">Username</Form.Label>
                <Form.Control
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Masukkan username admin"
                  autoComplete="username"
                  required
                  disabled={submitting}
                />
              </Form.Group>

              <Form.Group className="mb-4" controlId="cms-login-password">
                <Form.Label className="small fw-semibold">Password</Form.Label>
                <InputGroup>
                  <Form.Control
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Masukkan password"
                    autoComplete="current-password"
                    required
                    disabled={submitting}
                  />
                  <Button
                    type="button"
                    variant="outline-secondary"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Sembunyikan password' : 'Tampilkan password'}
                  >
                    <i className={`bi ${showPassword ? 'bi-eye-slash' : 'bi-eye'}`} aria-hidden="true" />
                  </Button>
                </InputGroup>
              </Form.Group>

              <Button
                type="submit"
                variant="primary"
                className="w-100 d-flex align-items-center justify-content-center gap-2"
                disabled={submitting || !username.trim() || !password}
              >
                {submitting ? (
                  <>
                    <Spinner animation="border" size="sm" role="status" aria-hidden="true" />
                    <span>Memverifikasi...</span>
                  </>
                ) : (
                  <>
                    <i className="bi bi-box-arrow-in-right" aria-hidden="true" />
                    <span>Masuk ke CMS</span>
                  </>
                )}
              </Button>
            </Form>

            <div className="mt-4 pt-3 border-top d-flex justify-content-between align-items-center small">
              <a href="index.html" className="text-decoration-none fp-arrow-link">
                <i className="bi bi-arrow-left" aria-hidden="true" />
                <span>Kembali ke Website</span>
              </a>
              <span className="fp-mono fp-text-muted">HttpOnly + CSRF</span>
            </div>
          </Card.Body>
        </Card>
      </Container>
    </div>
  );
}
