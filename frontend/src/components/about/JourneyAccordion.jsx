import { Accordion, Col, Container, Row } from 'react-bootstrap';
import { useSiteContent } from '../../lib/SiteContentContext';
import { Reveal } from '../motion/MotionPrimitives';

export default function JourneyAccordion() {
  const { educationTimeline, experienceTimeline, achievementTimeline } = useSiteContent();

  return (
    <section className="fp-section fp-section-subtle" aria-labelledby="journey-heading">
      <Container>
        <Row className="gy-4">
          <Col lg={4}>
            <div className="fp-sticky-panel">
              <p className="fp-section-eyebrow mb-2">
                <span className="fp-index">02</span>
                <span aria-hidden="true">/</span>
                <span>Rekam Jejak</span>
              </p>
              <h2 id="journey-heading" className="fp-heading-lg mb-3">
                Pendidikan, Pengalaman &amp; Pencapaian
              </h2>
              <p className="fp-text-muted mb-4">
                Buka setiap bagian rekam jejak berikut untuk melihat lini masa perjalanan akademik,
                pelatihan komunitas, dan capaian proyek nyata.
              </p>

              <div className="fp-quiet-list">
                <div className="fp-stack-row">
                  <span className="small fp-text-muted">Pendidikan</span>
                  <span className="fp-mono fw-semibold small">{educationTimeline.length} entri</span>
                </div>
                <div className="fp-stack-row">
                  <span className="small fp-text-muted">Pengalaman &amp; Komunitas</span>
                  <span className="fp-mono fw-semibold small">{experienceTimeline.length} entri</span>
                </div>
                <div className="fp-stack-row">
                  <span className="small fp-text-muted">Pencapaian Utama</span>
                  <span className="fp-mono fw-semibold small">{achievementTimeline.length} entri</span>
                </div>
              </div>
            </div>
          </Col>

          <Col lg={8}>
            <Reveal delay={0.04}>
              <Accordion defaultActiveKey="0" className="fp-accordion">
                <Accordion.Item eventKey="0">
                  <Accordion.Header>
                    <i className="bi bi-mortarboard me-2" aria-hidden="true" />
                    Pendidikan
                  </Accordion.Header>
                  <Accordion.Body className="p-4">
                    <ol className="fp-timeline-list">
                      {educationTimeline.map((item) => (
                        <li key={item.title} className="fp-timeline-item">
                          <span className="fp-badge-category d-inline-block mb-2">{item.period}</span>
                          <h3 className="h6 mb-1">{item.institution}</h3>
                          <div className="small fw-semibold mb-1">{item.title}</div>
                          <p className="fp-text-muted small mb-0">{item.details}</p>
                        </li>
                      ))}
                    </ol>
                  </Accordion.Body>
                </Accordion.Item>

                <Accordion.Item eventKey="1">
                  <Accordion.Header>
                    <i className="bi bi-briefcase me-2" aria-hidden="true" />
                    Pengalaman &amp; Komunitas
                  </Accordion.Header>
                  <Accordion.Body className="p-4">
                    <ol className="fp-timeline-list">
                      {experienceTimeline.map((item) => (
                        <li key={item.title} className="fp-timeline-item">
                          <span className="fp-badge-category d-inline-block mb-2">{item.period}</span>
                          <h3 className="h6 mb-1">{item.organization}</h3>
                          <div className="small fw-semibold mb-1">{item.title}</div>
                          <p className="fp-text-muted small mb-0">{item.details}</p>
                        </li>
                      ))}
                    </ol>
                  </Accordion.Body>
                </Accordion.Item>

                <Accordion.Item eventKey="2">
                  <Accordion.Header>
                    <i className="bi bi-award me-2" aria-hidden="true" />
                    Pencapaian Utama
                  </Accordion.Header>
                  <Accordion.Body className="p-4">
                    <ol className="fp-timeline-list">
                      {achievementTimeline.map((item) => (
                        <li key={item.title} className="fp-timeline-item">
                          <span className="fp-badge-category d-inline-block mb-2">{item.period}</span>
                          <h3 className="h6 mb-1">{item.title}</h3>
                          <p className="fp-text-muted small mb-0">{item.details}</p>
                        </li>
                      ))}
                    </ol>
                  </Accordion.Body>
                </Accordion.Item>
              </Accordion>
            </Reveal>
          </Col>
        </Row>
      </Container>
    </section>
  );
}
