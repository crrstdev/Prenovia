import 'dotenv/config';
import cookieParser from 'cookie-parser';
import express, { type NextFunction, type Request, type Response } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { createApiRouter } from './src/server/apiRouter';
import { requireJsonContentType, securityHeadersMiddleware } from './src/server/security';

export function createPrenoviaApp(): express.Express {
  const app = express();
  const isProd = process.env.NODE_ENV === 'production';

  app.set('trust proxy', 1);
  app.disable('x-powered-by');
  app.use(securityHeadersMiddleware);
  app.use(cookieParser());
  app.use(express.json({ limit: '64kb' }));
  app.use('/api', requireJsonContentType);

  // Strict CORS allowlist (comma-separated CLIENT_ORIGIN + APP_URL; never wildcard '*')
  const corsOrigins = new Set<string>();
  const rawClientOrigins = process.env.CLIENT_ORIGIN || '';
  for (const candidate of rawClientOrigins.split(',')) {
    const trimmed = candidate.trim();
    if (trimmed) corsOrigins.add(trimmed);
  }
  if (process.env.APP_URL?.trim()) {
    corsOrigins.add(process.env.APP_URL.trim());
  }

  app.use('/api', (req: Request, res: Response, next: NextFunction) => {
    const reqOrigin = req.headers.origin;
    if (reqOrigin) {
      let allowed = corsOrigins.has(reqOrigin);
      if (!allowed) {
        try {
          const reqHost = new URL(reqOrigin).host;
          const forwardedHost = req.headers['x-forwarded-host'];
          const hostHeader = typeof forwardedHost === 'string' ? forwardedHost : req.headers.host;
          if (hostHeader && reqHost === hostHeader.split(',')[0].trim()) {
            allowed = true;
          }
        } catch {
          allowed = false;
        }
      }

      if (allowed) {
        res.setHeader('Access-Control-Allow-Origin', reqOrigin);
        res.setHeader('Access-Control-Allow-Credentials', 'true');
        res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PUT,PATCH,DELETE,OPTIONS');
        res.setHeader(
          'Access-Control-Allow-Headers',
          'Content-Type,Authorization,X-Requested-With,X-CSRF-Token,X-Device-Id,X-Client-Type',
        );
        res.setHeader('Vary', 'Origin');
      } else if (req.method === 'OPTIONS') {
        res.status(403).json({ success: false, message: 'Origin CORS tidak diizinkan.', data: null });
        return;
      }
    }

    if (req.method === 'OPTIONS') {
      res.status(204).end();
      return;
    }
    next();
  });

  app.use('/api/v1', createApiRouter());

  // Catch malformed JSON syntax errors without leaking stack traces
  app.use((err: Error & { status?: number; type?: string }, _req: Request, res: Response, next: NextFunction) => {
    if (err && (err.type === 'entity.parse.failed' || err.status === 400)) {
      res.status(400).json({
        success: false,
        message: 'Format JSON permintaan tidak valid.',
        data: null,
      });
      return;
    }
    if (err && err.type === 'entity.too.large') {
      res.status(413).json({
        success: false,
        message: 'Ukuran permintaan melebihi batas yang diizinkan.',
        data: null,
      });
      return;
    }
    next(err);
  });

  // Never expose debug endpoints in production
  if (isProd) {
    app.use('/api/v1/debug', (_req: Request, res: Response) => {
      res.status(404).json({ success: false, message: 'Endpoint tidak tersedia.', data: null });
    });
  }

  return app;
}

async function bootstrapServer() {
  const app = createPrenoviaApp();
  const isProd = process.env.NODE_ENV === 'production';
  const port = Number(process.env.PORT || 3000);
  const host = process.env.HOST || '0.0.0.0';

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
        dotfiles: 'deny',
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
    console.log(
      `PRENOVIA server running on http://${host}:${port} (${isProd ? 'production' : 'development'})`,
    );
  });
}

// Start HTTP listener only when launched directly (skip when imported in unit tests)
const isDirectRun =
  typeof process.argv[1] === 'string' &&
  path.basename(process.argv[1]).startsWith('server');

if (isDirectRun) {
  bootstrapServer().catch((err) => {
    console.error('Failed to start PRENOVIA server:', err);
    process.exit(1);
  });
}
