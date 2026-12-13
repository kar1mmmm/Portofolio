import { Col, Container, Row } from 'react-bootstrap';
import { navItems } from '../../data/siteData';
import { useSiteContent } from '../../lib/SiteContentContext';

export default function SiteFooter() {
  const { profile } = useSiteContent();
  const currentYear = new Date().getFullYear();

  return (
    <footer className="fp-band fp-footer">
      <Container>
        <Row className="gy-4 align-items-start">
          <Col lg={5} md={12}>
            <a href="index.html" className="fp-brand mb-3">
              <span className="fp-brand-mark" aria-hidden="true">
                {profile.monogram}
              </span>
              <span>{profile.fullName}</span>
            </a>
            <p className="fp-text-muted mb-2 small">
              {profile.campus} ({profile.cohort}). Membangun aplikasi web responsif, REST
              API aman, dan proyek perangkat lunak terbuka.
            </p>
            <p className="fp-text-muted mb-0 small">
              <i className="bi bi-geo-alt me-1" aria-hidden="true" />
              {profile.location}
            </p>
          </Col>

          <Col lg={3} md={6} sm={6}>
            <h2 className="h6 mb-3">Navigasi Cepat</h2>
            <ul className="list-unstyled d-flex flex-column gap-2 mb-0">
              {navItems.map((item) => (
                <li key={item.key}>
                  <a href={item.href} className="fp-footer-link">
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </Col>

          <Col lg={4} md={6} sm={6}>
            <h2 className="h6 mb-3">Terhubung</h2>
            <div className="d-flex flex-wrap gap-2 mb-3">
              {profile.socials.map((social) => {
                const isExternal = social.url.startsWith('http');
                return (
                  <a
                    key={social.label}
                    href={social.url}
                    className="fp-social-btn"
                    aria-label={`${social.label} — ${social.handle}`}
                    title={`${social.label}: ${social.handle}`}
                    target={isExternal ? '_blank' : undefined}
                    rel={isExternal ? 'noopener noreferrer' : undefined}
                  >
                    <i className={`bi ${social.icon}`} aria-hidden="true" />
                  </a>
                );
              })}
            </div>
            <p className="fp-text-muted small mb-0">
              <a href={`mailto:${profile.email}`} className="fp-footer-link">
                {profile.email}
              </a>
            </p>
          </Col>
        </Row>

        <hr className="fp-footer-divider my-4" />

        <div className="d-flex flex-column flex-sm-row justify-content-between align-items-sm-center gap-2 small fp-text-muted">
          <p className="mb-0">
            &copy; {currentYear} {profile.fullName}. Dibangun dengan Bootstrap 5, React, dan
            Express.
          </p>
          <div className="d-flex flex-wrap align-items-center gap-3">
            <span className="fp-mono">NIM {profile.nim} • Universitas Andalas</span>
            {/* <a href="admin.html" className="fp-footer-link">
              <i className="bi bi-sliders me-1" aria-hidden="true" />
              CMS Admin
            </a> */}
          </div>
        </div>
      </Container>
    </footer>
  );
}
