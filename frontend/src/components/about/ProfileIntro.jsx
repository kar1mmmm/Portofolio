import { Card, Col, Container, Row } from 'react-bootstrap';
import { useSiteContent } from '../../lib/SiteContentContext';
import { Reveal, StaggerGroup, StaggerItem } from '../motion/MotionPrimitives';

export default function ProfileIntro() {
  const { profile } = useSiteContent();

  return (
    <section className="fp-section" aria-labelledby="profile-heading">
      <Container>
        <Row className="gy-5 align-items-start">
          <Col md={5} lg={4}>
            <Reveal>
              <div className="fp-profile-card fp-sticky-panel">
                <div className="fp-profile-frame">
                  <img
                    src={profile.avatarUrl}
                    alt={profile.avatarAlt}
                    width="400"
                    height="400"
                    loading="lazy"
                    className="img-fluid w-100 h-100 object-fit-cover"
                  />
                </div>
                <div className="p-4">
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
              </div>
            </Reveal>
          </Col>

          <Col md={7} lg={8}>
            <Reveal delay={0.06}>
              <p className="fp-section-eyebrow mb-2">
                <span className="fp-index">01</span>
                <span aria-hidden="true">/</span>
                <span>Profil Singkat</span>
              </p>
              <h2 id="profile-heading" className="fp-heading-md mb-3">
                {profile.fullName}
              </h2>
              <p className="fp-text-lead mb-4">{profile.aboutSummary}</p>
            </Reveal>

            <StaggerGroup stagger={0.07}>
              <Row className="g-4 mb-5">
                <Col sm={6}>
                  <StaggerItem className="h-100">
                    <div className="fp-inline-stat">
                      <div className="small fp-text-muted mb-1">Status Akademik</div>
                      <div className="fw-semibold small">{profile.cohort}</div>
                    </div>
                  </StaggerItem>
                </Col>
                <Col sm={6}>
                  <StaggerItem className="h-100">
                    <div className="fp-inline-stat">
                      <div className="small fp-text-muted mb-1">Target Karier</div>
                      <div className="fw-semibold small">
                        {profile.careerTarget} &rarr; {profile.longTermTarget}
                      </div>
                    </div>
                  </StaggerItem>
                </Col>
              </Row>

              <Row className="g-4 align-items-start">
                <Col lg={5}>
                  <StaggerItem className="h-100 d-flex align-items-center">
                    <figure className="fp-pullquote">
                      <figcaption className="mb-2">
                        <h3 className="fp-section-eyebrow mb-0">Visi</h3>
                      </figcaption>
                      <blockquote className="mb-0">{profile.vision}</blockquote>
                    </figure>
                  </StaggerItem>
                </Col>
                <Col lg={7}>
                  <StaggerItem className="h-100">
                    <Card className="fp-card h-100">
                      <Card.Body className="p-4">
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
                  </StaggerItem>
                </Col>
              </Row>
            </StaggerGroup>
          </Col>
        </Row>
      </Container>
    </section>
  );
}
