import { Card, Col, Container, Row } from 'react-bootstrap';
import { useSiteContent } from '../../lib/SiteContentContext';
import SectionHeader from '../layout/SectionHeader';
import { StaggerGroup, StaggerItem } from '../motion/MotionPrimitives';

export default function FocusGrid() {
  const { focusAreas } = useSiteContent();

  return (
    <section className="fp-section" aria-labelledby="focus-heading">
      <Container>
        <SectionHeader
          index="01"
          eyebrow="Bidang Fokus"
          title="Yang Saya Bangun & Pelajari"
          headingId="focus-heading"
          lead="Empat area utama pengembangan perangkat lunak yang seluruhnya ditopang oleh repositori nyata dan dapat diverifikasi langsung di akun GitHub saya."
        />

        <StaggerGroup stagger={0.07}>
          <Row className="g-4">
            {focusAreas.map((item, idx) => (
              <Col key={item.id} xs={12} md={6} lg={3}>
                <StaggerItem className="h-100">
                  <Card className="fp-card fp-card-interactive h-100">
                    <Card.Body className="d-flex flex-column p-4">
                      <div className="d-flex align-items-start justify-content-between gap-2 mb-3">
                        <div className="fp-icon-box">
                          <i className={`bi ${item.icon}`} aria-hidden="true" />
                        </div>
                        <span className="fp-mono fp-text-muted">
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                      </div>
                      <Card.Title as="h3" className="fp-heading-sm mb-2">
                        {item.title}
                      </Card.Title>
                      <Card.Text className="fp-text-muted small flex-grow-1 mb-0">
                        {item.description}
                      </Card.Text>
                      <div className="fp-card-meta fp-mono fp-text-muted mt-4 pt-3 border-top">
                        <i className="bi bi-check2-circle me-2 fp-accent-text" aria-hidden="true" />
                        {item.proof}
                      </div>
                    </Card.Body>
                  </Card>
                </StaggerItem>
              </Col>
            ))}
          </Row>
        </StaggerGroup>
      </Container>
    </section>
  );
}
