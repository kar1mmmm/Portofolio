import { Col, Container, Row } from 'react-bootstrap';
import Layout from '../components/layout/Layout';
import ProfileIntro from '../components/about/ProfileIntro';
import JourneyAccordion from '../components/about/JourneyAccordion';
import SkillsSection from '../components/about/SkillsSection';
import { useSiteContent } from '../lib/SiteContentContext';

export default function AboutPage() {
  const { profile } = useSiteContent();

  return (
    <Layout activePage="about" breadcrumbLabel="About">
      <section className="fp-page-header fp-band" aria-labelledby="about-page-heading">
        <Container>
          <Row className="align-items-center gy-4">
            <Col lg={8}>
              <div className="mb-2">
                <span className="fp-eyebrow">Tentang Saya</span>
              </div>
              <h1 id="about-page-heading" className="fp-page-title mb-3">
                Latar Belakang, Riwayat &amp; Keahlian
              </h1>
              <p className="fp-text-muted mb-0">
                Catatan singkat soal kuliah di Universitas Andalas, pengalaman komunitas, dan stack
                yang biasa saya pakai di repositori.
              </p>
            </Col>
            <Col lg={4}>
              <div className="fp-header-metrics">
                <div className="fp-header-metric">
                  <div className="fp-header-metric-label">Kampus &amp; Prodi</div>
                  <div className="fp-header-metric-value">{profile.campus}</div>
                </div>
                <div className="fp-header-metric">
                  <div className="fp-header-metric-label">Angkatan</div>
                  <div className="fp-header-metric-value">{profile.cohort}</div>
                </div>
                <div className="fp-header-metric">
                  <div className="fp-header-metric-label">NIM</div>
                  <div className="fp-header-metric-value fp-mono">{profile.nim}</div>
                </div>
                <div className="fp-header-metric">
                  <div className="fp-header-metric-label">Domisili</div>
                  <div className="fp-header-metric-value">{profile.location}</div>
                </div>
              </div>
            </Col>
          </Row>
        </Container>
      </section>

      <ProfileIntro />
      <JourneyAccordion />
      <SkillsSection />
    </Layout>
  );
}
