import React from 'react';
import { createBrowserRouter } from 'react-router-dom';
import AppLayout from '../components/layout/AppLayout';
import LazyRoute from './LazyRoute';

export const router = createBrowserRouter([
  {
    path: '/',
    element: <AppLayout />,
    children: [
      {
        index: true,
        element: <LazyRoute page="home" />,
      },
      {
        path: 'analyze',
        element: <LazyRoute page="analyze" />,
      },
      {
        path: 'history',
        element: <LazyRoute page="history" />,
      },
      {
        path: 'compare',
        element: <LazyRoute page="compare" />,
      },
      {
        path: '*',
        element: <LazyRoute page="notFound" />,
      },
    ],
  },
]);

export default router;
