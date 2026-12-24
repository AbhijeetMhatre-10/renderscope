import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import { aiProxyPlugin } from './server/aiProxyPlugin.js';

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), aiProxyPlugin()],
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            {
              name: 'react-vendor',
              test: /node_modules\/(react|react-dom|react-router|react-router-dom|scheduler)\//,
              priority: 20,
            },
            {
              name: 'motion-vendor',
              test: /node_modules\/(framer-motion|motion-dom|motion-utils)\//,
              priority: 15,
            },
            {
              name: 'state-vendor',
              test: /node_modules\/(@reduxjs|redux|react-redux|immer)\//,
              priority: 10,
            },
          ],
        },
      },
    },
  },
});
