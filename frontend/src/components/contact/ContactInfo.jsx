import { Card } from 'react-bootstrap';
import { useSiteContent } from '../../lib/SiteContentContext';

export default function ContactInfo() {
  const { profile } = useSiteContent();

  return (
    <div className="d-flex flex-column gap-4">
      <Card className="fp-card">
        <Card.Body className="p-4">
          <h2 className="fp-heading-sm mb-3">Informasi Kontak</h2>
          <ul className="list-unstyled fp-contact-ledger mb-4 small">
            <li className="fp-contact-row">
              <span className="fp-icon-box flex-shrink-0" aria-hidden="true">
                <i className="bi bi-geo-alt" />
              </span>
              <div>
                <div className="fw-semibold">Alamat</div>
                <div className="fp-text-muted">{profile.address}</div>
              </div>
            </li>

            <li className="fp-contact-row">
              <span className="fp-icon-box flex-shrink-0" aria-hidden="true">
                <i className="bi bi-envelope" />
              </span>
              <div>
                <div className="fw-semibold">Email</div>
                <a
                  href={`mailto:${profile.email}`}
                  className="text-decoration-none d-inline-flex align-items-center py-1 fp-contact-email-link"
                >
                  {profile.email}
                </a>
              </div>
            </li>

            <li className="fp-contact-row">
              <span className="fp-icon-box flex-shrink-0" aria-hidden="true">
                <i className="bi bi-telephone" />
              </span>
              <div>
                <div className="fw-semibold">Nomor Telepon</div>
                <div className="fp-text-muted fp-mono">{profile.phone}</div>
              </div>
            </li>
          </ul>

          <div>
            <div className="fw-semibold small mb-2">Media Sosial</div>
            <div className="d-flex flex-wrap gap-2">
              {(profile.socials || []).map((social) => {
                const isExternal = social.url.startsWith('http');
                return (
                  <a
                    key={social.label}
                    href={social.url}
                    target={isExternal ? '_blank' : undefined}
                    rel={isExternal ? 'noopener noreferrer' : undefined}
                    className="btn btn-outline-secondary btn-sm d-inline-flex align-items-center gap-2"
                  >
                    <i className={`bi ${social.icon}`} aria-hidden="true" />
                    <span>{social.label}</span>
                  </a>
                );
              })}
            </div>
          </div>
        </Card.Body>
      </Card>

      <Card className="fp-card">
        <Card.Body className="p-4">
          <h2 className="fp-heading-sm mb-1">Lokasi Kampus</h2>
          <p className="fp-text-muted small mb-3">Universitas Andalas — Limau Manis, Padang</p>
          <div className="fp-map-shell">
            <iframe
              src={profile.mapEmbedUrl}
              title={`Peta lokasi — ${profile.location}`}
              className="fp-map-frame"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        </Card.Body>
      </Card>
    </div>
  );
}
