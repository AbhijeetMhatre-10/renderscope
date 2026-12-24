import { createAiHandler } from '../server/aiHandler.js';

export const config = {
  api: {
    bodyParser: {
      sizeLimit: '256kb',
    },
  },
};

export default createAiHandler();
