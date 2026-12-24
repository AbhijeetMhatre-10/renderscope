import React from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import Navbar from './Navbar';

export function AppLayout() {
  const location = useLocation();

  return (
    <div className="min-h-screen flex flex-col bg-background text-text-primary selection:bg-status-info/20 selection:text-text-primary">
      {/* Keyboard Skip Link */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:px-3 focus:py-1.5 focus:rounded-md focus:bg-surface-elevated focus:border focus:border-border-focus focus:text-xs focus:font-mono focus:text-text-primary"
      >
        Skip to main content
      </a>

      {/* Sticky Navbar */}
      <Navbar />

      {/* Main Content Container with Subtle Page Transitions */}
      <main id="main-content" className="flex-1 flex flex-col w-full relative focus:outline-none">
        <motion.div
          key={location.pathname}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.18, ease: 'easeOut' }}
          className="flex-1 flex flex-col w-full"
        >
          <Outlet />
        </motion.div>
      </main>
    </div>
  );
}

export default AppLayout;
