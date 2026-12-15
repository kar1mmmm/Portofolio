import { useRef } from 'react';
import { Nav } from 'react-bootstrap';
import { motion } from 'motion/react';
import { handleTablistKeyDown } from '../../lib/tablistKeyboard';
import { SPRING_PILL } from '../motion/MotionPrimitives';

export default function CategoryTabs({ categories, activeCategory, totalCount, onSelect }) {
  const tabRefs = useRef([]);
  const tabs = [
    { key: 'all', label: `Semua (${totalCount})` },
    ...categories.map((cat) => ({
      key: cat.slug,
      label: `${cat.name} (${cat.count})`,
    })),
  ];

  return (
    <Nav
      id="portfolio-category-tabs"
      variant="tabs"
      role="tablist"
      aria-label="Filter kategori proyek"
      activeKey={activeCategory}
      onSelect={(key) => onSelect(key || 'all')}
      className="fp-tabs"
    >
      {tabs.map((tab, idx) => {
        const isActive = activeCategory === tab.key;
        return (
          <Nav.Item key={tab.key} role="presentation">
            <Nav.Link
              ref={(el) => {
                tabRefs.current[idx] = el;
              }}
              as="button"
              type="button"
              role="tab"
              tabIndex={isActive ? 0 : -1}
              eventKey={tab.key}
              active={isActive}
              aria-selected={isActive}
              onClick={() => onSelect(tab.key)}
              onKeyDown={(e) =>
                handleTablistKeyDown(e, {
                  index: idx,
                  count: tabs.length,
                  buttonRefs: tabRefs,
                  onSelect: (nextIdx) => onSelect(tabs[nextIdx].key),
                })
              }
            >
              {isActive ? (
                <motion.span
                  layoutId="portfolio-tab-pill"
                  className="fp-tab-pill"
                  transition={SPRING_PILL}
                  aria-hidden="true"
                />
              ) : null}
              <span>{tab.label}</span>
            </Nav.Link>
          </Nav.Item>
        );
      })}
    </Nav>
  );
}
