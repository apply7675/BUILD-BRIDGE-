import 'dotenv/config';
import express from 'express';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const httpServer = http.createServer(app);
const PORT = Number(process.env.PORT) || 3000;

function isForbiddenSecretKey(key: string): boolean {
  if (!key) return false;
  if (key.startsWith('sb_secret_')) return true;
  const parts = key.split('.');
  if (parts.length === 3 && parts[0].startsWith('eyJ')) {
    try {
      const payloadJson = Buffer.from(parts[1], 'base64url').toString('utf8');
      const payload = JSON.parse(payloadJson) as { role?: string };
      if (payload?.role === 'service_role') return true;
    } catch {
      // Ignore malformed JWT decode
    }
  }
  return false;
}

app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    mode: 'free-link-only-bilingual-pwa',
    externalApisRequired: false,
  });
});

function stripWrappingQuotes(value: string): string {
  const trimmed = value.trim();
  if (
    trimmed.length >= 2 &&
    ((trimmed.startsWith('"') && trimmed.endsWith('"')) ||
      (trimmed.startsWith("'") && trimmed.endsWith("'")))
  ) {
    return trimmed.slice(1, -1).trim();
  }
  return trimmed;
}

app.get('/api/public-config', (_req, res) => {
  const supabaseUrl = stripWrappingQuotes(process.env.VITE_SUPABASE_URL || '');
  const rawAnonKey = stripWrappingQuotes(process.env.VITE_SUPABASE_ANON_KEY || '');
  const safeAnonKey = isForbiddenSecretKey(rawAnonKey)
    ? '__SECRET_KEY_REJECTED__'
    : rawAnonKey;

  res.setHeader('Cache-Control', 'no-store');
  res.json({
    supabaseUrl,
    supabaseAnonKey: safeAnonKey,
  });
});

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        ws: { server: httpServer },
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`BuildBridge server running on http://localhost:${PORT}`);
  });
}

startServer();
