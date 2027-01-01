import 'dotenv/config';
import cookieParser from 'cookie-parser';
import express, { type NextFunction, type Request, type Response } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { createApiRouter } from './src/server/apiRouter';
import { securityHeadersMiddleware } from './src/server/security';

async function bootstrapServer() {
  const app = express();
  const isProd = process.env.NODE_ENV === 'production';
  const port = Number(process.env.PORT || 3000);
  const host = process.env.HOST || '0.0.0.0';

  app.set('trust proxy', 1);
  app.disable('x-powered-by');
  app.use(securityHeadersMiddleware);
  app.use(cookieParser());
  app.use(express.json({ limit: '100kb' }));

  // Scoped CORS for separated LAN frontend/backend Homedroid setups
  const allowedOrigin = process.env.CLIENT_ORIGIN?.trim();
  if (allowedOrigin) {
    app.use('/api', (req: Request, res: Response, next: NextFunction) => {
      if (req.headers.origin === allowedOrigin) {
        res.setHeader('Access-Control-Allow-Origin', allowedOrigin);
        res.setHeader('Access-Control-Allow-Credentials', 'true');
        res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PUT,PATCH,DELETE,OPTIONS');
        res.setHeader('Access-Control-Allow-Headers', 'Content-Type,X-Requested-With');
        res.setHeader('Vary', 'Origin');
      }
      if (req.method === 'OPTIONS') {
        res.status(204).end();
        return;
      }
      next();
    });
  }

  app.use('/api/v1', createApiRouter());

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(
      express.static(distDir, {
        maxAge: '7d',
        setHeaders: (res, filePath) => {
          if (filePath.endsWith('index.html')) {
            res.setHeader('Cache-Control', 'no-cache');
          }
        },
      }),
    );

    app.get('*', (_req: Request, res: Response) => {
      const indexHtml = path.join(distDir, 'index.html');
      if (fs.existsSync(indexHtml)) {
        res.sendFile(indexHtml);
      } else {
        res.status(404).send('Build dist/index.html belum tersedia. Jalankan npm run build.');
      }
    });
  }

  app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
    console.error('[PRENOVIA Server Error]', err.message);
    res.status(500).json({
      success: false,
      message: 'Terjadi kendala pada server. Silakan coba beberapa saat lagi.',
      data: null,
    });
  });

  app.listen(port, host, () => {
    console.log(`PRENOVIA server running on http://${host}:${port} (${isProd ? 'production' : 'development'})`);
  });
}

bootstrapServer().catch((err) => {
  console.error('Failed to start PRENOVIA server:', err);
  process.exit(1);
});
