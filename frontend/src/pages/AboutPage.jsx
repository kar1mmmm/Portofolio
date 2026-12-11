import { Col, Container, Row } from 'react-bootstrap';
import { motion } from 'motion/react';
import Layout from '../components/layout/Layout';
import ProfileIntro from '../components/about/ProfileIntro';
import JourneyAccordion from '../components/about/JourneyAccordion';
import SkillsSection from '../components/about/SkillsSection';
import { EASE_SMOOTH, StaggerGroup, StaggerItem } from '../components/motion/MotionPrimitives';
import { useSiteContent } from '../lib/SiteContentContext';

export default function AboutPage() {
  const { profile } = useSiteContent();

  return (
    <Layout activePage="about" breadcrumbLabel="About">
      <section className="fp-page-header fp-band" aria-labelledby="about-page-heading">
        <Container>
          <Row className="align-items-center gy-4">
            <Col lg={8}>
              <StaggerGroup immediate stagger={0.07}>
                <StaggerItem>
                  <p className="fp-section-eyebrow mb-2">Tentang Saya</p>
                </StaggerItem>
                <StaggerItem>
                  <h1 id="about-page-heading" className="fp-page-title mb-3">
                    Latar Belakang, Perjalanan &amp; Keahlian
                  </h1>
                </StaggerItem>
                <StaggerItem>
                  <p className="fp-text-muted mb-0">
                    Ringkasan jujur mengenai pendidikan di Universitas Andalas, pengalaman
                    komunitas, serta teknologi yang saya gunakan dalam proyek nyata.
                  </p>
                </StaggerItem>
              </StaggerGroup>
            </Col>
            <Col lg={4}>
              <motion.div
                className="fp-page-summary"
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: 0.14, ease: EASE_SMOOTH }}
              >
                <div className="fp-summary-row">
                  <span className="fp-text-muted">Kampus &amp; Prodi</span>
                  <span className="fw-semibold text-end">{profile.campus}</span>
                </div>
                <div className="fp-summary-row">
                  <span className="fp-text-muted">Angkatan</span>
                  <span className="fw-semibold text-end">{profile.cohort}</span>
                </div>
                <div className="fp-summary-row">
                  <span className="fp-text-muted">NIM</span>
                  <span className="fp-mono fw-semibold text-end">{profile.nim}</span>
                </div>
                <div className="fp-summary-row">
                  <span className="fp-text-muted">Domisili</span>
                  <span className="fw-semibold text-end">{profile.location}</span>
                </div>
              </motion.div>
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
