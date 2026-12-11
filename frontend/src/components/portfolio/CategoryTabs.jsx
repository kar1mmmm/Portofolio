import { Nav } from 'react-bootstrap';
import { motion } from 'motion/react';
import { SPRING_PILL } from '../motion/MotionPrimitives';

export default function CategoryTabs({ categories, activeCategory, totalCount, onSelect }) {
  const tabs = [
    { key: 'all', label: `Semua (${totalCount})` },
    ...categories.map((cat) => ({ key: cat.slug, label: `${cat.name} (${cat.count})` })),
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
      {tabs.map((tab) => {
        const isActive = activeCategory === tab.key;
        return (
          <Nav.Item key={tab.key} role="presentation">
            <Nav.Link
              as="button"
              type="button"
              role="tab"
              eventKey={tab.key}
              active={isActive}
              aria-selected={isActive}
              onClick={() => onSelect(tab.key)}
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
