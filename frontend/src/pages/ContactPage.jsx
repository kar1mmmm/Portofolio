import { useState } from 'react';
import { Col, Container, Row, Toast, ToastContainer } from 'react-bootstrap';
import { motion } from 'motion/react';
import Layout from '../components/layout/Layout';
import ContactForm from '../components/contact/ContactForm';
import ContactInfo from '../components/contact/ContactInfo';
import { EASE_SMOOTH, Reveal, StaggerGroup, StaggerItem } from '../components/motion/MotionPrimitives';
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
              <StaggerGroup immediate stagger={0.07}>
                <StaggerItem>
                  <p className="fp-section-eyebrow mb-2">Hubungi Saya</p>
                </StaggerItem>
                <StaggerItem>
                  <h1 id="contact-heading" className="fp-page-title mb-3">
                    Kontak &amp; Kolaborasi
                  </h1>
                </StaggerItem>
                <StaggerItem>
                  <p className="fp-text-muted mb-0">
                    Kirim pesan melalui formulir di bawah ini atau hubungi langsung melalui email
                    dan media sosial resmi saya.
                  </p>
                </StaggerItem>
              </StaggerGroup>
            </Col>
            <Col lg={5}>
              <motion.div
                className="fp-page-summary"
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: 0.14, ease: EASE_SMOOTH }}
              >
                <div className="fp-summary-row">
                  <span className="fp-text-muted text-nowrap">Email Utama</span>
                  <span className="fp-mono fw-semibold text-end">{profile.email}</span>
                </div>
                <div className="fp-summary-row">
                  <span className="fp-text-muted text-nowrap">GitHub</span>
                  <span className="fp-mono fw-semibold text-end">
                    {githubSocial?.handle || '@kar1mmmm'}
                  </span>
                </div>
                <div className="fp-summary-row">
                  <span className="fp-text-muted text-nowrap">Lokasi</span>
                  <span className="fw-semibold text-end">{profile.location}</span>
                </div>
              </motion.div>
            </Col>
          </Row>
        </Container>
      </section>

      <section className="fp-section" aria-label="Formulir dan informasi kontak">
        <Container>
          <Row className="g-4 align-items-start">
            <Col lg={7}>
              <Reveal>
                <ContactForm onNotifyToast={handleNotifyToast} />
              </Reveal>
            </Col>
            <Col lg={5}>
              <Reveal delay={0.08}>
                <ContactInfo />
              </Reveal>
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
