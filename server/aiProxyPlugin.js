import { loadEnv } from 'vite';
import { createAiMiddleware } from './aiHandler.js';

export function aiProxyPlugin() {
  let loadedEnv = {};

  return {
    name: 'renderscope-ai-proxy',
    configResolved(config) {
      loadedEnv = loadEnv(config.mode, config.root, '');
    },
    configureServer(server) {
      server.middlewares.use(createAiMiddleware(loadedEnv));
    },
    configurePreviewServer(server) {
      server.middlewares.use(createAiMiddleware(loadedEnv));
    },
  };
}

export default aiProxyPlugin;
