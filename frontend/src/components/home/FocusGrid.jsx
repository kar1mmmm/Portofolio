import { Card, Col, Container, Row } from 'react-bootstrap';
import { useSiteContent } from '../../lib/SiteContentContext';
import SectionHeader from '../layout/SectionHeader';
import { StaggerGroup, StaggerItem } from '../motion/MotionPrimitives';

const FOCUS_CATEGORY_MAP = {
  'backend-api': 'backend-keamanan',
  'frontend-web': 'web-app',
  'security-systems': 'backend-keamanan',
  'cli-ml': 'cli-data',
};

const FOCUS_STACK_MAP = {
  'backend-api': 'Express 5 · MySQL2 · JWT',
  'frontend-web': 'React 19 · Bootstrap 5 · PWA',
  'security-systems': 'Electron.js · bcrypt · RSA',
  'cli-ml': 'Node CLI · Scikit-learn · FastAPI',
};

export default function FocusGrid() {
  const { focusAreas } = useSiteContent();

  return (
    <section className="fp-section fp-section-surface" aria-labelledby="focus-heading">
      <Container>
        <SectionHeader
          index="02"
          eyebrow="Kapabilitas Teknis"
          title="Empat Pilar Rekayasa"
          headingId="focus-heading"
          lead="Bidang kerja dari arsitektur server hingga keandalan antarmuka — klik pilar mana saja untuk menyaring karya terkait."
        />

        <StaggerGroup stagger={0.05}>
          <Row className="g-4">
            {focusAreas.map((item, idx) => {
              const targetCategory = FOCUS_CATEGORY_MAP[item.id] || 'all';
              const stackLine = FOCUS_STACK_MAP[item.id] || '';
              const cleanProof = (item.proof || '').replace(/^Terverifikasi di\s+/i, '');
              return (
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
                        <Card.Text className="fp-text-muted small flex-grow-1 mb-3">
                          {item.description}
                        </Card.Text>

                        {stackLine ? (
                          <div className="fp-mono small fp-text-muted mb-3">{stackLine}</div>
                        ) : null}

                        <div className="mt-auto pt-3 border-top d-flex flex-column gap-2">
                          {cleanProof ? (
                            <div className="fp-card-meta fp-mono fp-text-muted text-truncate">
                              {cleanProof}
                            </div>
                          ) : null}
                          <a
                            href={`portofolio.html?category=${targetCategory}`}
                            className="fp-card-detail-btn stretched-link"
                          >
                            <span>Jelajahi proyek</span>
                            <i className="bi bi-arrow-right" aria-hidden="true" />
                          </a>
                        </div>
                      </Card.Body>
                    </Card>
                  </StaggerItem>
                </Col>
              );
            })}
          </Row>
        </StaggerGroup>
      </Container>
    </section>
  );
}
