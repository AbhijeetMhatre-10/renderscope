import React, { Suspense, lazy } from 'react';
import LoadingState from '../components/common/LoadingState';

const PAGES = {
  home: lazy(() => import('../pages/Home/HomePage')),
  analyze: lazy(() => import('../pages/Analyze/AnalyzePage')),
  history: lazy(() => import('../pages/History/HistoryPage')),
  compare: lazy(() => import('../pages/Compare/ComparePage')),
  notFound: lazy(() => import('../pages/NotFound/NotFoundPage')),
};

export function LazyRoute({ page }) {
  const PageComponent = PAGES[page] || PAGES.notFound;
  return (
    <Suspense fallback={<LoadingState url="RenderScope" stepIndex={0} compact />}>
      <PageComponent />
    </Suspense>
  );
}

export default LazyRoute;
