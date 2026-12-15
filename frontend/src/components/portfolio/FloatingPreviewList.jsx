import { useState } from 'react';
import { Badge } from 'react-bootstrap';
import { motion, useMotionValue, useReducedMotion, useSpring } from 'motion/react';
import { getRepoPath } from '../../lib/projectMedia';

export default function FloatingPreviewList({ projects = [], onSelectProject = null }) {
  const prefersReduced = useReducedMotion();
  const [hoveredProject, setHoveredProject] = useState(null);

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const springX = useSpring(mouseX, { stiffness: 320, damping: 30, mass: 0.5 });
  const springY = useSpring(mouseY, { stiffness: 320, damping: 30, mass: 0.5 });

  const updatePreviewCoords = (clientX, clientY, immediate = false) => {
    if (typeof window === 'undefined') return;
    const clampedX = Math.max(16, Math.min(clientX + 24, window.innerWidth - 336));
    const clampedY = Math.max(80, Math.min(clientY - 90, window.innerHeight - 230));
    if (immediate) {
      mouseX.jump(clampedX);
      mouseY.jump(clampedY);
      springX.jump(clampedX);
      springY.jump(clampedY);
      return;
    }
    mouseX.set(clampedX);
    mouseY.set(clampedY);
  };

  const handleMouseMove = (e) => {
    updatePreviewCoords(e.clientX, e.clientY);
  };

  const handleRowEnter = (project, e) => {
    const isInitialEnter = hoveredProject === null;
    setHoveredProject(project);
    if (e?.clientX || e?.clientY) {
      updatePreviewCoords(e.clientX, e.clientY, isInitialEnter);
    }
  };

  const handleRowFocus = (project, e) => {
    const isInitialEnter = hoveredProject === null;
    setHoveredProject(project);
    const rect = e?.currentTarget?.getBoundingClientRect?.();
    if (rect) {
      updatePreviewCoords(rect.right - 360, rect.top - 30, isInitialEnter);
    }
  };

  return (
    <div
      className="fp-editorial-index"
      onMouseMove={handleMouseMove}
      onMouseLeave={() => setHoveredProject(null)}
    >
      {projects.map((project, idx) => {
        const content = (
          <>
            <div className="d-flex align-items-center gap-3 gap-md-4 min-w-0">
              <span className="fp-mono small fp-text-muted fp-index-num flex-shrink-0">
                {String(idx + 1).padStart(2, '0')}
              </span>
              <div className="min-w-0">
                <div className="fp-index-title text-truncate">{project.title}</div>
                <div className="small fp-text-muted text-truncate">
                  {project.shortDescription || getRepoPath(project)}
                </div>
              </div>
            </div>

            <div className="d-flex align-items-center gap-3 flex-shrink-0">
              {project.category?.name ? (
                <Badge bg="" className="fp-badge-category d-none d-md-inline-block">
                  {project.category.name}
                </Badge>
              ) : null}
              <span className="fp-mono small fp-text-muted d-none d-lg-inline">
                {(project.techStack || []).slice(0, 2).join(' · ')}
              </span>
              <span className="fp-mono small fp-text-muted">{project.year}</span>
              <i className="bi bi-arrow-up-right fp-index-arrow" aria-hidden="true" />
            </div>
          </>
        );

        if (onSelectProject) {
          return (
            <button
              key={project.slug}
              type="button"
              className="fp-index-row"
              onClick={() => onSelectProject(project)}
              onMouseEnter={(e) => handleRowEnter(project, e)}
              onFocus={(e) => handleRowFocus(project, e)}
            >
              {content}
            </button>
          );
        }

        return (
          <a
            key={project.slug}
            href={`portofolio.html?project=${encodeURIComponent(project.slug)}`}
            className="fp-index-row"
            onMouseEnter={(e) => handleRowEnter(project, e)}
            onFocus={(e) => handleRowFocus(project, e)}
          >
            {content}
          </a>
        );
      })}

      {hoveredProject && !prefersReduced ? (
        <motion.div
          className="fp-floating-preview"
          style={{ x: springX, y: springY }}
          initial={{ opacity: 0, scale: 0.94 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.16 }}
          aria-hidden="true"
        >
          <img src={hoveredProject.thumbnailUrl} alt="" width="320" height="200" />
          <div className="fp-floating-preview-bar">
            <span className="fw-semibold text-truncate">{hoveredProject.title}</span>
            <span className="fp-mono flex-shrink-0">{hoveredProject.year}</span>
          </div>
        </motion.div>
      ) : null}
    </div>
  );
}
