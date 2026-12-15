import { useState } from 'react';
import { Col, Container, Row, Toast, ToastContainer } from 'react-bootstrap';
import Layout from '../components/layout/Layout';
import ContactForm from '../components/contact/ContactForm';
import ContactInfo from '../components/contact/ContactInfo';
import { useSiteContent } from '../lib/SiteContentContext';

export default function ContactPage() {
  const { profile } = useSiteContent();
  const githubSocial = (profile.socials || []).find((s) => s.label?.toLowerCase() === 'github');
  const [toastState, setToastState] = useState({
    show: false,
    variant: 'success',
    title: '',
    message: '',
  });

  const handleNotifyToast = ({ variant = 'success', title, message }) => {
    setToastState({ show: true, variant, title, message });
  };

  return (
    <Layout activePage="contact" breadcrumbLabel="Contact">
      <section className="fp-page-header fp-band" aria-labelledby="contact-heading">
        <Container>
          <Row className="align-items-center gy-4">
            <Col lg={7}>
              <div className="mb-2">
                <span className="fp-eyebrow">Kontak &amp; Kolaborasi</span>
              </div>
              <h1 id="contact-heading" className="fp-page-title mb-3">
                Kontak &amp; Kolaborasi
              </h1>
              <p className="fp-text-muted mb-0">
                Punya pertanyaan soal proyek, mau ngajak kolaborasi, atau diskusi teknis? Kirim
                pesan lewat formulir di bawah atau langsung ke email saya.
              </p>
            </Col>
            <Col lg={5}>
              <div className="fp-header-metrics">
                <div className="fp-header-metric fp-header-metric-wide">
                  <div className="fp-header-metric-label">Email Utama</div>
                  <div className="fp-header-metric-value fp-mono">{profile.email}</div>
                </div>
                <div className="fp-header-metric">
                  <div className="fp-header-metric-label">GitHub</div>
                  <div className="fp-header-metric-value fp-mono">
                    {githubSocial?.handle || '@kar1mmmm'}
                  </div>
                </div>
                <div className="fp-header-metric">
                  <div className="fp-header-metric-label">Lokasi</div>
                  <div className="fp-header-metric-value">{profile.location}</div>
                </div>
              </div>
            </Col>
          </Row>
        </Container>
      </section>

      <section className="fp-section" aria-label="Formulir dan informasi kontak">
        <Container>
          <Row className="g-4 align-items-start">
            <Col lg={7}>
              <ContactForm onNotifyToast={handleNotifyToast} />
            </Col>
            <Col lg={5}>
              <ContactInfo />
            </Col>
          </Row>
        </Container>
      </section>

      <ToastContainer position="bottom-end" className="p-3 position-fixed fp-toast-container">
        <Toast
          show={toastState.show}
          onClose={() => setToastState((prev) => ({ ...prev, show: false }))}
          delay={4500}
          autohide
        >
          <Toast.Header>
            <i
              className={`bi ${
                toastState.variant === 'success'
                  ? 'bi-check-circle text-success'
                  : toastState.variant === 'warning'
                    ? 'bi-exclamation-triangle text-warning'
                    : 'bi-x-circle text-danger'
              } me-2`}
              aria-hidden="true"
            />
            <strong className="me-auto">{toastState.title}</strong>
          </Toast.Header>
          <Toast.Body className="small">{toastState.message}</Toast.Body>
        </Toast>
      </ToastContainer>
    </Layout>
  );
}
