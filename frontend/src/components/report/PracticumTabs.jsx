import { useRef } from 'react';
import { Nav } from 'react-bootstrap';
import { motion } from 'motion/react';
import { handleTablistKeyDown } from '../../lib/tablistKeyboard';
import { SPRING_PILL } from '../motion/MotionPrimitives';

export default function PracticumTabs({ practicums, activePracticum, totalWeeks, onSelect }) {
  const tabRefs = useRef([]);
  const tabs = [
    { key: 'all', label: `Semua (${totalWeeks})` },
    ...practicums.map((item) => ({
      key: item.id,
      label: `${item.name} (${item.weeks.length})`,
    })),
  ];

  return (
    <Nav
      id="report-practicum-tabs"
      variant="tabs"
      role="tablist"
      aria-label="Filter mata praktikum"
      activeKey={activePracticum}
      onSelect={(key) => onSelect(key || 'all')}
      className="fp-tabs"
    >
      {tabs.map((tab, idx) => {
        const isActive = activePracticum === tab.key;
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
                  layoutId="report-tab-pill"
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
