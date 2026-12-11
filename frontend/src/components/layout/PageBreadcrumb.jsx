import { Breadcrumb, Container } from 'react-bootstrap';

export default function PageBreadcrumb({ currentLabel }) {
  return (
    <div className="fp-breadcrumb-bar">
      <Container>
        <Breadcrumb aria-label="Navigasi breadcrumb">
          <Breadcrumb.Item href="index.html">Home</Breadcrumb.Item>
          <Breadcrumb.Item active>{currentLabel}</Breadcrumb.Item>
        </Breadcrumb>
      </Container>
    </div>
  );
}
