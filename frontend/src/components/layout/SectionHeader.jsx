import { Col, Row } from 'react-bootstrap';

export default function SectionHeader({
  eyebrow,
  title,
  headingId,
  as: HeadingTag = 'h2',
  lead,
  action,
  layout = 'split',
  className = 'mb-5',
}) {
  const isRail = layout === 'rail';

  return (
    <Row className={`align-items-end gy-3 ${className}`.trim()}>
      <Col lg={isRail ? 5 : 7}>
        {eyebrow ? (
          <div className="mb-2">
            <span className="fp-eyebrow">{eyebrow}</span>
          </div>
        ) : null}
        <HeadingTag id={headingId} className="fp-heading-lg mb-0">
          {title}
        </HeadingTag>
      </Col>
      {lead || action ? (
        <Col lg={isRail ? 7 : 5}>
          {lead ? <p className="fp-text-lead mb-0">{lead}</p> : null}
          {action ? <div className={lead ? 'mt-3' : ''}>{action}</div> : null}
        </Col>
      ) : null}
    </Row>
  );
}
