import { useEffect, useMemo, useRef, useState } from 'react';
import { Col, Container, Row } from 'react-bootstrap';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { fallbackProjects, normalizeProjectMedia } from '../../data/fallbackProjects';
import { getSkillTierInfo } from '../../data/siteData';
import { fetchProjects } from '../../lib/api';
import { useSiteContent } from '../../lib/SiteContentContext';
import { handleTablistKeyDown } from '../../lib/tablistKeyboard';
import SectionHeader from '../layout/SectionHeader';
import { EASE_SMOOTH, SPRING_PILL } from '../motion/MotionPrimitives';

const SKILL_TOKEN_STOP_WORDS = new Set([
  'es6',
  'es6+',
  'akademik',
  'desktop',
  'gui',
  'orm',
  'workflow',
  'dan',
  'web',
]);

function getSkillIconClass(name) {
  const lower = String(name || '').toLowerCase();
  if (lower.includes('javascript')) return 'bi-filetype-js';
  if (lower.includes('html') || lower.includes('css') || lower.includes('bootstrap')) {
    return 'bi-code-slash';
  }
  if (lower.includes('react') || lower.includes('vite')) return 'bi-layers';
  if (lower.includes('node') || lower.includes('express')) return 'bi-hdd-network';
  if (lower.includes('sql') || lower.includes('mysql') || lower.includes('prisma')) {
    return 'bi-database';
  }
  if (/\bjava\b/.test(lower)) return 'bi-braces';
  if (lower.includes('electron')) return 'bi-window-desktop';
  if (lower.includes('python') || lower.includes('fastapi') || lower.includes('machine learning')) {
    return 'bi-cpu';
  }
  if (/\bgit\b|github/.test(lower)) return 'bi-git';
  return 'bi-terminal';
}

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function hasBoundaryMatch(haystack, term) {
  if (!haystack || !term) return false;
  const regex = new RegExp(`(^|[^a-z0-9])${escapeRegex(term)}(?=$|[^a-z0-9])`, 'i');
  return regex.test(haystack);
}

function extractSkillTokens(skillName) {
  const parts = String(skillName || '')
    .toLowerCase()
    .split(/[,/&()]+/)
    .map((part) => part.trim())
    .filter((part) => part && !SKILL_TOKEN_STOP_WORDS.has(part));

  const tokens = new Set();
  for (const part of parts) {
    tokens.add(part);
    const withoutJs = part.replace(/\.js$/i, '').trim();
    if (withoutJs && withoutJs !== part) tokens.add(withoutJs);
    if (part === 'html5') tokens.add('html');
    if (part === 'css3') tokens.add('css');
    if (part === 'bootstrap 5') tokens.add('bootstrap');
    if (part === 'mysql') tokens.add('mysql2');
  }
  return Array.from(tokens);
}

function getProjectContextAliases(project) {
  const titleLower = String(project.title || '').toLowerCase();
  const slugWords = String(project.slug || '').toLowerCase().replace(/-/g, ' ');
  const baseTitle = titleLower
    .replace(/\s*\([^)]*\)\s*/g, ' ')
    .replace(/\s+v?\d+(\.\d+)*$/i, '')
    .trim();

  const aliases = new Set([titleLower, slugWords, baseTitle]);
  if (baseTitle.endsWith(' api')) aliases.add(baseTitle.slice(0, -4).trim());
  if (baseTitle.endsWith(' analyzer')) aliases.add(baseTitle.slice(0, -9).trim());
  if (titleLower.includes('berorientasi objek')) aliases.add('pbo');
  if (titleLower.includes('struktur data')) aliases.add('struktur data');
  if (titleLower.includes('algoritma')) aliases.add('algoritma & pemrograman');
  if (slugWords.includes('simple rsa')) aliases.add('simple rsa');
  if (slugWords.includes('telco')) aliases.add('telco customer churn');
  if (slugWords.includes('resep')) aliases.add('resepkuliner');

  return Array.from(aliases).filter((alias) => alias.length >= 3);
}

export function matchProjectsToSkill(skill, projects = []) {
  if (!skill || !Array.isArray(projects) || projects.length === 0) return [];
  const contextText = String(skill.context || skill.tooltip || '').toLowerCase();
  const skillTokens = extractSkillTokens(skill.name);

  return projects
    .map((project, idx) => {
      let score = 0;
      const aliases = getProjectContextAliases(project);
      if (aliases.some((alias) => hasBoundaryMatch(contextText, alias))) {
        score += 10;
      }

      const techStack = Array.isArray(project.techStack) ? project.techStack : [];
      for (const token of skillTokens) {
        if (techStack.some((tech) => hasBoundaryMatch(String(tech), token))) {
          score += 2;
        }
      }

      if (score === 0) return null;
      if (project.featured) score += 3;

      return { project, score, idx };
    })
    .filter(Boolean)
    .sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      const yearDiff = (Number(b.project.year) || 0) - (Number(a.project.year) || 0);
      if (yearDiff !== 0) return yearDiff;
      return a.idx - b.idx;
    })
    .map((entry) => entry.project);
}

function getAllRelatedPortfolioUrl(matchedProjects) {
  const categories = new Set(
    matchedProjects.map((project) => project.category?.slug).filter(Boolean)
  );
  if (categories.size === 1) {
    const [onlyCategory] = Array.from(categories);
    return `portofolio.html?category=${encodeURIComponent(onlyCategory)}`;
  }
  return 'portofolio.html';
}

function ProofDossierBody({ skill, matchedProjects }) {
  const tier = getSkillTierInfo(skill.label);
  const iconClass = getSkillIconClass(skill.name);
  const topProjects = matchedProjects.slice(0, 3);
  const contextText = skill.context || skill.tooltip || '';

  return (
    <>
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-3">
        <span className="fp-mono small fp-text-muted text-truncate">{skill.groupName}</span>
        <span className={tier.isPrimary ? 'fp-badge-category' : 'fp-badge-stack'}>
          {skill.label}
        </span>
      </div>

      <div className="d-flex align-items-start gap-3 min-w-0">
        <span className="fp-skill-icon fp-skill-icon-lg" aria-hidden="true">
          <i className={`bi ${iconClass}`} />
        </span>
        <div className="min-w-0">
          <h3 className="fp-heading-sm mb-1">{skill.name}</h3>
          <p className="small fp-text-muted mb-0">{tier.summary}</p>
        </div>
      </div>

      <div className="fp-skill-dossier-section">
        <div className="fp-eyebrow mb-2">Catatan Penggunaan</div>
        <p className="small fp-text-muted fp-skill-context mb-0">{contextText}</p>
      </div>

      <div className="fp-skill-dossier-section">
        <div className="d-flex align-items-baseline justify-content-between gap-2 mb-2">
          <span className="fp-eyebrow">Terbukti di Proyek</span>
          <span className="fp-mono small fp-text-muted">{matchedProjects.length} repositori</span>
        </div>

        {topProjects.length > 0 ? (
          <>
            <div className="fp-skill-proof-list">
              {topProjects.map((project) => (
                <a
                  key={project.slug}
                  href={`portofolio.html?project=${encodeURIComponent(project.slug)}`}
                  className="fp-skill-proof-item"
                >
                  <img
                    src={project.thumbnailUrl}
                    alt={project.thumbnailAlt || project.title}
                    width="72"
                    height="48"
                    loading="lazy"
                    className="fp-skill-proof-thumb"
                  />
                  <div className="min-w-0 flex-grow-1">
                    <div className="fw-semibold small text-truncate fp-skill-proof-title">
                      {project.title}
                    </div>
                    <div className="fp-mono small fp-text-muted text-truncate">
                      {project.year} &middot; {project.role}
                    </div>
                  </div>
                  <i className="bi bi-arrow-up-right fp-skill-proof-arrow" aria-hidden="true" />
                </a>
              ))}
            </div>

            {matchedProjects.length > 3 ? (
              <a
                href={getAllRelatedPortfolioUrl(matchedProjects)}
                className="fp-arrow-link small fw-semibold text-decoration-none mt-3"
              >
                <span>Lihat semua {matchedProjects.length} proyek terkait</span>
                <i className="bi bi-arrow-right" aria-hidden="true" />
              </a>
            ) : null}
          </>
        ) : (
          <p className="small fp-text-muted mb-0">
            Digunakan pada latihan rutin serta eksperimen repositori terkait.
          </p>
        )}
      </div>
    </>
  );
}

export default function SkillsSection() {
  const { skillGroups } = useSiteContent();
  const prefersReduced = useReducedMotion();
  const [projects, setProjects] = useState(fallbackProjects);
  const [activeGroup, setActiveGroup] = useState('all');
  const [activeSkillId, setActiveSkillId] = useState('');
  const tabRefs = useRef([]);

  useEffect(() => {
    let active = true;

    async function loadProjects() {
      try {
        const res = await fetchProjects({ limit: 50 });
        if (!active) return;
        if (Array.isArray(res?.data) && res.data.length > 0) {
          setProjects(res.data.map(normalizeProjectMedia));
        }
      } catch {
        // Pertahankan fallbackProjects secara senyap bila API tidak aktif
      }
    }

    loadProjects();
    return () => {
      active = false;
    };
  }, []);

  const { allSkills, filterTabs } = useMemo(() => {
    const flattened = [];
    const tabs = [];

    (Array.isArray(skillGroups) ? skillGroups : []).forEach((group, gi) => {
      const groupKey = `group-${gi}`;
      const items = Array.isArray(group?.items) ? group.items : [];
      tabs.push({
        key: groupKey,
        label: group.group,
        count: items.length,
      });

      items.forEach((item, si) => {
        flattened.push({
          ...item,
          id: `${groupKey}-${si}-${item.name}`,
          groupKey,
          groupName: group.group,
        });
      });
    });

    return {
      allSkills: flattened,
      filterTabs: [{ key: 'all', label: 'Semua', count: flattened.length }, ...tabs],
    };
  }, [skillGroups]);

  const visibleSkills = useMemo(() => {
    if (activeGroup === 'all') return allSkills;
    const filtered = allSkills.filter((skill) => skill.groupKey === activeGroup);
    return filtered.length > 0 ? filtered : allSkills;
  }, [allSkills, activeGroup]);

  const activeSkill = useMemo(
    () => visibleSkills.find((skill) => skill.id === activeSkillId) || visibleSkills[0] || null,
    [visibleSkills, activeSkillId]
  );

  const matchedBySkillId = useMemo(() => {
    const map = new Map();
    for (const skill of allSkills) {
      map.set(skill.id, matchProjectsToSkill(skill, projects));
    }
    return map;
  }, [allSkills, projects]);

  const activeMatchedProjects = activeSkill ? matchedBySkillId.get(activeSkill.id) || [] : [];
  const activeFilterIdx = Math.max(
    0,
    filterTabs.findIndex((tab) => tab.key === activeGroup)
  );

  return (
    <section className="fp-section" aria-labelledby="skills-heading">
      <Container>
        <SectionHeader
          eyebrow="Keahlian & Perangkat"
          title="Teknologi yang saya gunakan"
          headingId="skills-heading"
          lead="Pilih teknologi untuk melihat catatan penggunaan dan repositori nyata yang memakainya."
        />

        <div className="fp-skill-toolbar">
          <div className="fp-skill-filter-rail" role="tablist" aria-label="Filter kelompok teknologi">
            {filterTabs.map((tab, idx) => {
              const isSelected = tab.key === (filterTabs[activeFilterIdx]?.key || 'all');
              return (
                <button
                  key={tab.key}
                  ref={(el) => {
                    tabRefs.current[idx] = el;
                  }}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  tabIndex={isSelected ? 0 : -1}
                  className={`fp-skill-filter-btn${isSelected ? ' is-active' : ''}`}
                  onClick={() => setActiveGroup(tab.key)}
                  onKeyDown={(e) =>
                    handleTablistKeyDown(e, {
                      index: idx,
                      count: filterTabs.length,
                      buttonRefs: tabRefs,
                      onSelect: (nextIdx) => setActiveGroup(filterTabs[nextIdx].key),
                    })
                  }
                >
                  {isSelected ? (
                    <motion.span
                      layoutId="skills-group-pill"
                      className="fp-skill-filter-pill"
                      transition={SPRING_PILL}
                      aria-hidden="true"
                    />
                  ) : null}
                  <span>{tab.label}</span>
                  <span className="fp-mono fp-skill-filter-count">{tab.count}</span>
                </button>
              );
            })}
          </div>
        </div>

        <Row className="g-4 align-items-start">
          <Col lg={7}>
            <div className="fp-skill-grid">
              {visibleSkills.map((skill) => {
                const isActive = activeSkill?.id === skill.id;
                const tier = getSkillTierInfo(skill.label);
                const matched = matchedBySkillId.get(skill.id) || [];

                return (
                  <div key={skill.id} className="fp-skill-tile-wrap">
                    <button
                      type="button"
                      aria-pressed={isActive}
                      className={`fp-skill-tile${isActive ? ' is-active' : ''}`}
                      onClick={() => setActiveSkillId(skill.id)}
                    >
                      <div className="fp-skill-tile-top">
                        <span className="fp-skill-icon" aria-hidden="true">
                          <i className={`bi ${getSkillIconClass(skill.name)}`} />
                        </span>
                        <span className="fp-mono fp-skill-tile-count">
                          {matched.length} proyek
                        </span>
                      </div>

                      <div className="fp-skill-tile-name">{skill.name}</div>

                      <div className="fp-skill-tile-meta">
                        <span className={tier.isPrimary ? 'fp-badge-category' : 'fp-badge-stack'}>
                          {skill.label}
                        </span>
                      </div>
                    </button>

                    {isActive ? (
                      <div className="fp-skill-inline-dossier d-lg-none">
                        <ProofDossierBody skill={skill} matchedProjects={matched} />
                      </div>
                    ) : null}
                  </div>
                );
              })}
            </div>
          </Col>

          <Col lg={5} className="d-none d-lg-block">
            {activeSkill ? (
              <aside className="fp-skill-dossier" aria-label="Detail bukti teknologi terpilih">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeSkill.id}
                    initial={prefersReduced ? false : { opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={prefersReduced ? undefined : { opacity: 0, y: -4 }}
                    transition={
                      prefersReduced ? { duration: 0 } : { duration: 0.16, ease: EASE_SMOOTH }
                    }
                  >
                    <ProofDossierBody
                      skill={activeSkill}
                      matchedProjects={activeMatchedProjects}
                    />
                  </motion.div>
                </AnimatePresence>
              </aside>
            ) : null}
          </Col>
        </Row>
      </Container>
    </section>
  );
}
