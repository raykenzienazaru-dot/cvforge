import type { IncomingMessage, ServerResponse } from 'node:http';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import dotenv from 'dotenv';
import { defineConfig, type Plugin } from 'vite';
import { handleGenerateCVRequest } from './server/generateCvHandler.ts';

dotenv.config({ path: '.env.local' });
dotenv.config({ path: '.env' });

function readJsonBody(req: IncomingMessage): Promise<unknown> {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', (chunk: Buffer | string) => {
      raw += typeof chunk === 'string' ? chunk : chunk.toString('utf8');
    });
    req.on('end', () => {
      if (!raw.trim()) {
        resolve({});
        return;
      }
      try {
        resolve(JSON.parse(raw));
      } catch {
        resolve({});
      }
    });
    req.on('error', reject);
  });
}

function attachGenerateCvMiddleware(middlewares: {
  use: (
    path: string,
    fn: (req: IncomingMessage, res: ServerResponse, next: () => void) => void
  ) => void;
}) {
  middlewares.use('/api/generate-cv', async (req, res, next) => {
    if (req.method !== 'POST') {
      if (req.method === 'OPTIONS') {
        res.statusCode = 204;
        res.end();
        return;
      }
      res.statusCode = 405;
      res.setHeader('Content-Type', 'application/json');
      res.end(JSON.stringify({ error: 'Method Not Allowed' }));
      return;
    }

    try {
      const body = await readJsonBody(req);
      const result = await handleGenerateCVRequest(body, process.env);
      res.statusCode = result.status;
      res.setHeader('Content-Type', 'application/json');
      res.end(JSON.stringify(result.body));
    } catch (err) {
      res.statusCode = 500;
      res.setHeader('Content-Type', 'application/json');
      res.end(
        JSON.stringify({
          error: err instanceof Error ? err.message : 'Server error',
          code: 'SERVER_ERROR',
        })
      );
    }
    void next;
  });
}

function cvforgeApiPlugin(): Plugin {
  return {
    name: 'cvforge-api-middleware',
    configureServer(server) {
      attachGenerateCvMiddleware(server.middlewares);
    },
    configurePreviewServer(server) {
      attachGenerateCvMiddleware(server.middlewares);
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), cvforgeApiPlugin()],
});
