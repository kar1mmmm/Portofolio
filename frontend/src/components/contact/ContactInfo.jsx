import { useEffect, useState } from 'react';
import { Card } from 'react-bootstrap';
import { useSiteContent } from '../../lib/SiteContentContext';

export default function ContactInfo() {
  const { profile } = useSiteContent();
  const [isOnline, setIsOnline] = useState(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  return (
    <div className="d-flex flex-column gap-5">
      <Card className="fp-open-card">
        <Card.Body className="p-0">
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
                  className="d-inline-flex align-items-center py-1 fp-contact-email-link"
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

      <Card className="fp-open-card">
        <Card.Body className="p-0">
          <h2 className="fp-heading-sm mb-1">Lokasi Kampus</h2>
          <p className="fp-text-muted small mb-3">Universitas Andalas, Limau Manis, Padang</p>
          <div className="fp-map-shell">
            <div className="fp-map-fallback" aria-hidden="true">
              <i className="bi bi-geo-alt fs-4 fp-accent-text mb-2" />
              <div className="fw-semibold small">{profile.location}</div>
              <div className="small">Universitas Andalas, Limau Manis, Padang</div>
            </div>
            {isOnline ? (
              <iframe
                src={profile.mapEmbedUrl}
                title={`Peta lokasi kampus di ${profile.location}`}
                className="fp-map-frame"
                referrerPolicy="no-referrer-when-downgrade"
              />
            ) : null}
          </div>
          <div className="mt-3">
            <a
              href="https://www.google.com/maps/search/?api=1&query=Universitas+Andalas,+Limau+Manis,+Padang"
              target="_blank"
              rel="noopener noreferrer"
              className="fp-arrow-link small fw-semibold text-decoration-none"
            >
              <span>Buka lokasi di Google Maps</span>
              <i className="bi bi-arrow-up-right" aria-hidden="true" />
            </a>
          </div>
        </Card.Body>
      </Card>
    </div>
  );
}
