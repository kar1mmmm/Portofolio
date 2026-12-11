import { Card, Col, Container, OverlayTrigger, Row, Tooltip } from 'react-bootstrap';
import { useSiteContent } from '../../lib/SiteContentContext';
import SectionHeader from '../layout/SectionHeader';
import {
  AnimatedProgressBar,
  StaggerGroup,
  StaggerItem,
} from '../motion/MotionPrimitives';

export default function SkillsSection() {
  const { skillGroups } = useSiteContent();

  return (
    <section className="fp-section" aria-labelledby="skills-heading">
      <Container>
        <SectionHeader
          index="03"
          eyebrow="Kompetensi Teknis"
          title="Keahlian & Teknologi"
          headingId="skills-heading"
          lead="Arahkan kursor atau fokus keyboard pada ikon informasi di tiap keahlian untuk melihat konteks penggunaan pada repositori proyek nyata."
        />

        <StaggerGroup stagger={0.08}>
          <Row className="g-4">
            {skillGroups.map((group) => (
              <Col key={group.group} xs={12} lg={6}>
                <StaggerItem className="h-100">
                  <Card className="fp-card h-100">
                    <Card.Body className="p-4 p-md-5">
                      <div className="d-flex flex-wrap justify-content-between align-items-baseline gap-2 pb-3 mb-4 border-bottom">
                        <h3 className="fp-heading-sm mb-0">{group.group}</h3>
                        <span className="small fp-text-muted">Penilaian pribadi</span>
                      </div>

                      <div className="d-flex flex-column gap-4">
                        {group.items.map((skill) => {
                          const tooltipId = `skill-tip-${skill.name.toLowerCase().replace(/[^a-z0-9]/g, '-')}`;
                          return (
                            <div key={skill.name}>
                              <div className="d-flex flex-wrap justify-content-between align-items-center mb-2 gap-2">
                                <div className="d-flex align-items-center gap-1">
                                  <span className="fw-semibold small">{skill.name}</span>
                                  <OverlayTrigger
                                    placement="top"
                                    overlay={<Tooltip id={tooltipId}>{skill.tooltip}</Tooltip>}
                                  >
                                    <button
                                      type="button"
                                      className="fp-skill-info-btn"
                                      aria-label={`Konteks proyek untuk ${skill.name}`}
                                    >
                                      <i className="bi bi-info-circle" aria-hidden="true" />
                                    </button>
                                  </OverlayTrigger>
                                </div>
                                <span className="fp-badge-stack fp-mono">
                                  {skill.label} ({skill.level}%)
                                </span>
                              </div>
                              <AnimatedProgressBar
                                now={skill.level}
                                ariaLabel={`Tingkat penguasaan (penilaian pribadi) ${skill.name}: ${skill.level} persen`}
                              />
                            </div>
                          );
                        })}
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
