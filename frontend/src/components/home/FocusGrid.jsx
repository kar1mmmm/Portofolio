import { Card, Col, Container, Row } from 'react-bootstrap';
import { useSiteContent } from '../../lib/SiteContentContext';
import SectionHeader from '../layout/SectionHeader';

const FOCUS_CATEGORY_MAP = {
  'backend-api': 'backend-keamanan',
  'frontend-web': 'web-app',
  'security-systems': 'backend-keamanan',
  'cli-ml': 'cli-data',
};

const FOCUS_STACK_MAP = {
  'backend-api': ['Express 5', 'MySQL2', 'JWT'],
  'frontend-web': ['React 19', 'Bootstrap 5', 'PWA'],
  'security-systems': ['Electron.js', 'bcrypt', 'RSA'],
  'cli-ml': ['Node CLI', 'Scikit-learn', 'FastAPI'],
};

export default function FocusGrid() {
  const { focusAreas } = useSiteContent();

  return (
    <section className="fp-section" aria-labelledby="focus-heading">
      <Container>
        <SectionHeader
          eyebrow="Fokus Rekayasa"
          title="Area teknis yang rutin saya kerjakan"
          headingId="focus-heading"
          layout="rail"
          lead="Pilih salah satu fokus di bawah untuk menyaring repositori terkait di halaman portofolio."
        />

        <Row className="g-4 g-lg-5">
          {focusAreas.map((item) => {
            const targetCategory = FOCUS_CATEGORY_MAP[item.id] || 'all';
            const stackItems = FOCUS_STACK_MAP[item.id] || [];
            const cleanProof = (item.proof || '').replace(/^Terverifikasi di\s+/i, '');

            return (
              <Col key={item.id} xs={12} md={6} lg={3} className="d-flex">
                <Card className="fp-focus-card w-100">
                  <Card.Body className="d-flex flex-column px-0 pt-4 pb-2">
                    <div className="mb-3">
                      <span className="fp-icon-box" aria-hidden="true">
                        <i className={`bi ${item.icon}`} />
                      </span>
                    </div>

                    <Card.Title as="h3" className="fp-heading-sm mb-2">
                      {item.title}
                    </Card.Title>

                    <Card.Text className="fp-text-muted small flex-grow-1 mb-3">
                      {item.description}
                    </Card.Text>

                    {stackItems.length > 0 ? (
                      <div className="d-flex flex-wrap gap-1 mb-3">
                        {stackItems.map((tech) => (
                          <span key={tech} className="fp-badge-stack">
                            {tech}
                          </span>
                        ))}
                      </div>
                    ) : null}

                    <div className="mt-auto pt-2 d-flex flex-column gap-1">
                      {cleanProof ? (
                        <div className="small fp-text-muted text-truncate">{cleanProof}</div>
                      ) : null}
                      <a
                        href={`portofolio.html?category=${targetCategory}`}
                        className="fp-card-detail-btn stretched-link"
                      >
                        <span>Saring proyek</span>
                        <i className="bi bi-arrow-right" aria-hidden="true" />
                      </a>
                    </div>
                  </Card.Body>
                </Card>
              </Col>
            );
          })}
        </Row>
      </Container>
    </section>
  );
}
