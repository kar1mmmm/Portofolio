import { useEffect, useState } from 'react';
import { Container, Nav, Navbar, OverlayTrigger, Tooltip } from 'react-bootstrap';
import { AnimatePresence, motion } from 'motion/react';
import { navItems } from '../../data/siteData';
import { useSiteContent } from '../../lib/SiteContentContext';
import { applyTheme, getInitialTheme } from '../../lib/theme';
import { EASE_SMOOTH } from '../motion/MotionPrimitives';
import BrandLogo from './BrandLogo';

export default function SiteNavbar({ activePage }) {
  const { profile } = useSiteContent();
  const [theme, setTheme] = useState(getInitialTheme);
  const [scrolled, setScrolled] = useState(false);
  const [navOpen, setNavOpen] = useState(false);

  useEffect(() => {
    applyTheme(theme);
    let raf1 = 0;
    let raf2 = 0;
    raf1 = requestAnimationFrame(() => {
      raf2 = requestAnimationFrame(() => {
        document.documentElement.classList.remove('fp-theme-switching');
      });
    });
    return () => {
      cancelAnimationFrame(raf1);
      cancelAnimationFrame(raf2);
    };
  }, [theme]);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 12);
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const toggleTheme = () => {
    document.documentElement.classList.add('fp-theme-switching');
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  return (
    <header>
      <a className="fp-skip-link" href="#main-content">
        Loncat ke konten utama
      </a>
      <Navbar
        expand="lg"
        fixed="top"
        expanded={navOpen}
        onToggle={setNavOpen}
        className={`fp-navbar${scrolled ? ' fp-navbar-scrolled' : ''}`}
      >
        <Container>
          <Navbar.Brand href="index.html" className="fp-brand">
            <span className="fp-brand-mark" aria-hidden="true">
              <BrandLogo />
            </span>
            <span>{profile.shortName}</span>
          </Navbar.Brand>

          <div className="d-flex align-items-center gap-2 order-lg-2">
            <OverlayTrigger
              placement="bottom"
              overlay={
                <Tooltip id="theme-toggle-tooltip">
                  {theme === 'dark' ? 'Beralih ke Mode Terang' : 'Beralih ke Mode Gelap'}
                </Tooltip>
              }
            >
              <motion.button
                type="button"
                className="fp-theme-toggle"
                onClick={toggleTheme}
                whileTap={{ scale: 0.92 }}
                aria-label={theme === 'dark' ? 'Aktifkan mode terang' : 'Aktifkan mode gelap'}
              >
                <AnimatePresence mode="popLayout" initial={false}>
                  <motion.i
                    key={theme}
                    className={`bi ${theme === 'dark' ? 'bi-sun' : 'bi-moon-stars'}`}
                    aria-hidden="true"
                    initial={{ rotate: -35, opacity: 0, scale: 0.75 }}
                    animate={{ rotate: 0, opacity: 1, scale: 1 }}
                    exit={{ rotate: 35, opacity: 0, scale: 0.75 }}
                    transition={{ duration: 0.14, ease: EASE_SMOOTH }}
                  />
                </AnimatePresence>
              </motion.button>
            </OverlayTrigger>

            <Navbar.Toggle
              aria-controls="main-navbar-nav"
              aria-label="Buka menu navigasi"
              aria-expanded={navOpen}
            />
          </div>

          <Navbar.Collapse id="main-navbar-nav" className="order-lg-1">
            <Nav as="ul" className="ms-auto me-lg-3 my-2 my-lg-0">
              {navItems.map((item) => (
                <Nav.Item as="li" key={item.key}>
                  <Nav.Link
                    href={item.href}
                    active={activePage === item.key}
                    aria-current={activePage === item.key ? 'page' : undefined}
                  >
                    {item.label}
                  </Nav.Link>
                </Nav.Item>
              ))}
            </Nav>
          </Navbar.Collapse>
        </Container>
      </Navbar>
    </header>
  );
}
