import { MotionConfig } from 'motion/react';
import SiteNavbar from './SiteNavbar';
import PageBreadcrumb from './PageBreadcrumb';
import SiteFooter from './SiteFooter';
import { ScrollProgressBar } from '../motion/MotionPrimitives';
import { SiteContentProvider } from '../../lib/SiteContentContext';

export default function Layout({ activePage, breadcrumbLabel, children }) {
  return (
    <SiteContentProvider>
      <MotionConfig reducedMotion="user">
        <div className="d-flex flex-column min-vh-100">
          <SiteNavbar activePage={activePage} />
          <ScrollProgressBar />
          {breadcrumbLabel ? <PageBreadcrumb currentLabel={breadcrumbLabel} /> : null}
          <main id="main-content" className="flex-grow-1 fp-chassis-shell">
            {children}
          </main>
          <SiteFooter />
        </div>
      </MotionConfig>
    </SiteContentProvider>
  );
}
