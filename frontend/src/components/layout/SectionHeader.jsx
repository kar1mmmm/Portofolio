import { Col, Row } from 'react-bootstrap';
import { Reveal } from '../motion/MotionPrimitives';

export default function SectionHeader({
  index,
  eyebrow,
  title,
  headingId,
  as: HeadingTag = 'h2',
  lead,
  action,
  className = 'mb-5',
}) {
  return (
    <Reveal>
      <Row className={`align-items-end gy-3 ${className}`.trim()}>
        <Col lg={6}>
          <p className="fp-section-eyebrow mb-2">
            {index ? (
              <>
                <span className="fp-index">{index}</span>
                <span aria-hidden="true">/</span>
              </>
            ) : null}
            <span>{eyebrow}</span>
          </p>
          <HeadingTag id={headingId} className="fp-heading-lg mb-0">
            {title}
          </HeadingTag>
        </Col>
        {lead || action ? (
          <Col lg={5} className="offset-lg-1">
            {lead ? <p className="fp-text-lead mb-0">{lead}</p> : null}
            {action ? <div className={lead ? 'mt-3' : ''}>{action}</div> : null}
          </Col>
        ) : null}
      </Row>
    </Reveal>
  );
}
