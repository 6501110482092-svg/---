import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import {
  askHealthQuestion,
  streamHealthQuestion,
  type AskHealthRequestPayload,
} from './server/healthAiService.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function createServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.post('/api/ask-health', async (req, res) => {
    const body = (req.body ?? {}) as AskHealthRequestPayload;

    if (body.stream) {
      res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
      res.setHeader('Cache-Control', 'no-cache, no-transform');
      res.setHeader('Connection', 'keep-alive');
      res.flushHeaders?.();

      try {
        const meta = await streamHealthQuestion(body, (text) => {
          res.write(`data: ${JSON.stringify({ type: 'chunk', text })}\n\n`);
        });
        res.write(
          `data: ${JSON.stringify({
            type: 'done',
            sources: meta.sources,
            usedSearchGrounding: meta.usedSearchGrounding,
          })}\n\n`
        );
        res.end();
      } catch (error) {
        const err = error as Error & { statusCode?: number };
        const message =
          err.message || 'เกิดข้อผิดพลาดในการเชื่อมต่อระบบ AI กรุณาลองใหม่อีกครั้ง';
        console.error('Error in streaming /api/ask-health:', err);
        res.write(`data: ${JSON.stringify({ type: 'error', error: message })}\n\n`);
        res.end();
      }
      return;
    }

    try {
      const result = await askHealthQuestion(body);
      res.status(200).json(result);
    } catch (error) {
      const err = error as Error & { statusCode?: number; status?: number };
      const status = err.statusCode ?? err.status ?? 500;
      const message =
        err.message || 'เกิดข้อผิดพลาดในการเชื่อมต่อระบบ AI กรุณาลองใหม่อีกครั้ง';
      console.error('Error in /api/ask-health:', err);
      res.status(status >= 400 && status < 600 ? status : 500).json({ error: message });
    }
  });

  const isProd = process.env.NODE_ENV === 'production';
  const distDir = path.resolve(__dirname, 'dist');

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else if (fs.existsSync(distDir)) {
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  const port = Number(process.env.PORT) || 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`LabCare Guide server running on http://0.0.0.0:${port}`);
  });
}

createServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
