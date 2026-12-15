import { useRef } from 'react';
import { motion } from 'motion/react';
import { handleTablistKeyDown } from '../../lib/tablistKeyboard';
import { SPRING_PILL } from '../motion/MotionPrimitives';
import DualScreenCollage from '../portfolio/DualScreenCollage';

export default function HeroSystemSchematic({ items = [], activeIdx = 0, onSelectIdx }) {
  const tabRefs = useRef([]);
  const activeItem = items[activeIdx] || items[0];

  if (!activeItem) return null;

  return (
    <div className="fp-hero-stage">
      <div className="fp-stage-rail" role="tablist" aria-label="Pratinjau proyek pilihan">
        {items.map((item, idx) => {
          const isActive = idx === activeIdx;
          return (
            <button
              key={item.slug}
              ref={(el) => {
                tabRefs.current[idx] = el;
              }}
              type="button"
              role="tab"
              aria-selected={isActive}
              tabIndex={isActive ? 0 : -1}
              className={`fp-stage-btn${isActive ? ' is-active' : ''}`}
              onClick={() => onSelectIdx(idx)}
              onKeyDown={(e) =>
                handleTablistKeyDown(e, {
                  index: idx,
                  count: items.length,
                  buttonRefs: tabRefs,
                  onSelect: onSelectIdx,
                })
              }
            >
              {isActive ? (
                <motion.span
                  layoutId="hero-stage-pill"
                  className="fp-stage-pill"
                  transition={SPRING_PILL}
                  aria-hidden="true"
                />
              ) : null}
              <span className="text-truncate">{item.title}</span>
            </button>
          );
        })}
      </div>

      <DualScreenCollage project={activeItem} priority />

      <div className="fp-hero-stage-footer">
        <div className="min-w-0">
          <div className="small fw-semibold text-truncate">{activeItem.category?.name}</div>
          <div className="fp-mono small fp-text-muted text-truncate">
            {(activeItem.techStack || []).slice(0, 3).join(' · ')}
          </div>
        </div>
        <a
          href={`portofolio.html?project=${encodeURIComponent(activeItem.slug)}`}
          className="fp-arrow-link small fw-semibold text-decoration-none"
        >
          <span>Lihat studi kasus</span>
          <i className="bi bi-arrow-right" aria-hidden="true" />
        </a>
      </div>
    </div>
  );
}
