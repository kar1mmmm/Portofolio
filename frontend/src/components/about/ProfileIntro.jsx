import { Card, Col, Container, Row } from 'react-bootstrap';
import { profileData } from '../../data/siteData';
import { normalizeProfileAvatarUrl, useSiteContent } from '../../lib/SiteContentContext';

export default function ProfileIntro() {
  const { profile } = useSiteContent();
  const avatarSrc = normalizeProfileAvatarUrl(profile.avatarUrl);

  const handleAvatarError = (event) => {
    const img = event.currentTarget;
    if (img.dataset.fallbackApplied) return;
    img.dataset.fallbackApplied = '1';
    img.src = profileData.avatarUrl;
  };

  return (
    <section className="fp-section" aria-labelledby="profile-heading">
      <Container>
        <Row className="gy-5">
          <Col md={5} lg={4}>
            <div className="fp-sticky-panel">
              <div className="fp-profile-frame mb-4">
                <img
                  src={avatarSrc}
                  alt={profile.avatarAlt}
                  width="400"
                  height="400"
                  loading="eager"
                  onError={handleAvatarError}
                  className="img-fluid w-100 h-100 object-fit-cover"
                />
              </div>
              <div className="fw-semibold mb-1">{profile.fullName}</div>
              <div className="small fp-text-muted mb-3">{profile.role}</div>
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
          </Col>

          <Col md={7} lg={8}>
            <div className="mb-2">
              <span className="fp-eyebrow">Ringkasan Diri</span>
            </div>
            <h2 id="profile-heading" className="fp-heading-md mb-4">
              {profile.fullName}
            </h2>

            <Row className="g-4 mb-5">
              <Col sm={6}>
                <div className="fp-inline-stat">
                  <div className="small fp-text-muted mb-1">Status Akademik</div>
                  <div className="fw-semibold small">{profile.cohort}</div>
                </div>
              </Col>
              <Col sm={6}>
                <div className="fp-inline-stat">
                  <div className="small fp-text-muted mb-1">Target Karier</div>
                  <div className="fw-semibold small">
                    {profile.careerTarget} &rarr; {profile.longTermTarget}
                  </div>
                </div>
              </Col>
            </Row>

            <Row className="g-4 align-items-start">
              <Col lg={5}>
                <div className="h-100 d-flex align-items-center">
                  <figure className="fp-pullquote">
                    <figcaption className="mb-2">
                      <h3 className="fp-eyebrow mb-0">Visi</h3>
                    </figcaption>
                    <blockquote className="mb-0">{profile.vision}</blockquote>
                  </figure>
                </div>
              </Col>
              <Col lg={7}>
                <Card className="fp-open-card h-100">
                  <Card.Body className="p-0">
                    <div className="d-flex align-items-center gap-2 mb-3">
                      <span className="fp-icon-box fp-icon-box-sm" aria-hidden="true">
                        <i className="bi bi-list-check" />
                      </span>
                      <h3 className="h6 mb-0">Misi</h3>
                    </div>
                    <ol className="fp-numbered-list fp-text-muted small">
                      {(profile.missions || []).map((mission) => (
                        <li key={mission}>{mission}</li>
                      ))}
                    </ol>
                  </Card.Body>
                </Card>
              </Col>
            </Row>
          </Col>
        </Row>
      </Container>
    </section>
  );
}
