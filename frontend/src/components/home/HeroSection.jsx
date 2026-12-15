import { useMemo, useState } from 'react';
import { Button, Col, Container, Row } from 'react-bootstrap';
import { useSiteContent } from '../../lib/SiteContentContext';
import {
  AnimatedCounter,
  HeroMaskReveal,
  HeroShutterFrame,
} from '../motion/MotionPrimitives';
import HeroSystemSchematic from './HeroSystemSchematic';

const HERO_SLUGS = ['corallink', 'nexuscore', 'therealannakav'];

export default function HeroSection({ totalProjects = 17, allProjects = [] }) {
  const { profile } = useSiteContent();
  const [activeIdx, setActiveIdx] = useState(0);

  const githubSocial = (profile.socials || []).find((s) => s.label?.toLowerCase() === 'github');
  const githubUrl = githubSocial?.url || 'https://github.com/kar1mmmm';
  const githubHandle = githubSocial?.handle || '@kar1mmmm';
  const liveCount = allProjects.filter((p) => Boolean(p.liveUrl)).length || 3;

  const showcaseItems = useMemo(() => {
    const picked = HERO_SLUGS.map((slug) => allProjects.find((p) => p.slug === slug)).filter(
      Boolean
    );
    return picked.length >= 3 ? picked : allProjects.slice(0, 3);
  }, [allProjects]);

  return (
    <section className="fp-hero fp-band" aria-labelledby="hero-heading">
      <Container>
        <Row className="gy-5 gx-lg-5 align-items-center">
          <Col lg={6}>
            <HeroMaskReveal delay={0.04}>
              <p className="fp-eyebrow mb-3">
                S1 Informatika Unand · Terbuka untuk Magang &amp; Kolaborasi
              </p>
            </HeroMaskReveal>

            <HeroMaskReveal delay={0.1}>
              <h1 id="hero-heading" className="fp-display mb-3">
                Junior Software Developer &amp; Open Source Enthusiast
              </h1>
            </HeroMaskReveal>

            <p className="fp-text-lead mb-4">{profile.tagline}</p>

            <div className="d-flex flex-wrap align-items-center gap-3 mb-5">
              <Button href="portofolio.html" variant="primary">
                <span>Jelajahi Portofolio</span>
                <i className="bi bi-arrow-right" aria-hidden="true" />
              </Button>
              <Button href="kontak.html" variant="outline-secondary">
                <span>Hubungi Saya</span>
              </Button>
              <a
                href={githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="fp-arrow-link small fw-semibold text-decoration-none px-1"
              >
                <span>{githubHandle}</span>
                <i className="bi bi-arrow-up-right" aria-hidden="true" />
              </a>
            </div>

            <div className="fp-hero-proofs" aria-label="Ringkasan karya">
              <div className="fp-hero-proof-item">
                <span className="fp-hero-proof-num">
                  <AnimatedCounter value={totalProjects} />
                </span>
                <span className="small fp-text-muted">Repositori publik</span>
              </div>

              <div className="fp-hero-proof-item">
                <span className="fp-hero-proof-num">
                  <AnimatedCounter value={45} />
                </span>
                <span className="small fp-text-muted">Commit di CoralLink</span>
              </div>

              <div className="fp-hero-proof-item">
                <span className="fp-hero-proof-num">
                  <AnimatedCounter value={liveCount} />
                </span>
                <span className="small fp-text-muted">Aplikasi live</span>
              </div>
            </div>
          </Col>

          <Col lg={6}>
            <HeroShutterFrame delay={0.16}>
              <HeroSystemSchematic
                items={showcaseItems}
                activeIdx={activeIdx}
                onSelectIdx={setActiveIdx}
              />
            </HeroShutterFrame>
          </Col>
        </Row>
      </Container>
    </section>
  );
}
