import express from 'express';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 3000;
const ARCHIVE_ID_REGEX = /^[a-zA-Z0-9._-]{2,128}$/;

interface ArchiveSearchDoc {
  identifier: string;
  title?: string | string[];
  creator?: string | string[];
  description?: string | string[];
  mediatype?: string;
  downloads?: number;
  date?: string;
  licenseurl?: string;
  format?: string[];
}

interface ArchiveFileEntry {
  name: string;
  format?: string;
  size?: string | number;
  length?: string;
  source?: string;
  title?: string;
}

function firstString(val: string | string[] | undefined, fallback = ''): string {
  if (!val) return fallback;
  return Array.isArray(val) ? String(val[0] ?? fallback) : String(val);
}

async function startServer() {
  const app = express();
  app.use(express.json());

  // Search Internet Archive for vintage synth/drum audio & sample collections
  app.get('/api/archive/search', async (req, res) => {
    try {
      const rawQuery = typeof req.query.q === 'string' ? req.query.q.trim() : 'Emulator II';
      const safeQuery = rawQuery.replace(/[^\w\s\-'"().]/g, ' ').slice(0, 120) || 'Emulator II';
      const audioOnly = req.query.audioOnly !== 'false';

      const luceneQuery = audioOnly
        ? `(${safeQuery}) AND mediatype:(audio)`
        : `(${safeQuery}) AND (mediatype:(audio) OR mediatype:(software) OR mediatype:(data))`;

      const params = new URLSearchParams({
        q: luceneQuery,
        output: 'json',
        rows: '24',
        page: '1',
      });
      params.append('fl[]', 'identifier');
      params.append('fl[]', 'title');
      params.append('fl[]', 'creator');
      params.append('fl[]', 'description');
      params.append('fl[]', 'mediatype');
      params.append('fl[]', 'downloads');
      params.append('fl[]', 'date');
      params.append('fl[]', 'licenseurl');
      params.append('sort[]', 'downloads desc');

      const upstream = await fetch(`https://archive.org/advancedsearch.php?${params.toString()}`, {
        headers: { 'User-Agent': 'Proteus84-OpenMPC-Workbench/1.0' },
        signal: AbortSignal.timeout(12000),
      });

      if (!upstream.ok) {
        return res.status(502).json({ error: `Internet Archive returned ${upstream.status}` });
      }

      const data = (await upstream.json()) as {
        response?: { numFound?: number; docs?: ArchiveSearchDoc[] };
      };

      const docs = (data.response?.docs ?? []).map((doc) => ({
        identifier: doc.identifier,
        title: firstString(doc.title, doc.identifier),
        creator: firstString(doc.creator, 'Community Upload'),
        description: firstString(doc.description, '').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 220),
        mediatype: doc.mediatype ?? 'audio',
        downloads: Number(doc.downloads ?? 0),
        date: doc.date ? String(doc.date).slice(0, 10) : '',
        licenseUrl: doc.licenseurl ?? '',
        archiveUrl: `https://archive.org/details/${encodeURIComponent(doc.identifier)}`,
      }));

      res.json({
        query: safeQuery,
        total: data.response?.numFound ?? docs.length,
        items: docs,
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Search failed';
      res.status(500).json({ error: message });
    }
  });

  // Inspect an Internet Archive item's playable audio files
  app.get('/api/archive/item/:identifier', async (req, res) => {
    try {
      const { identifier } = req.params;
      if (!ARCHIVE_ID_REGEX.test(identifier)) {
        return res.status(400).json({ error: 'Invalid Archive.org identifier' });
      }

      const upstream = await fetch(`https://archive.org/metadata/${encodeURIComponent(identifier)}`, {
        headers: { 'User-Agent': 'Proteus84-OpenMPC-Workbench/1.0' },
        signal: AbortSignal.timeout(12000),
      });

      if (!upstream.ok) {
        return res.status(502).json({ error: `Failed to fetch metadata (${upstream.status})` });
      }

      const data = (await upstream.json()) as {
        metadata?: {
          title?: string | string[];
          creator?: string | string[];
          licenseurl?: string;
          description?: string | string[];
        };
        files?: ArchiveFileEntry[];
      };

      const audioExtensions = /\.(wav|mp3|ogg|flac|aif|aiff|sf2|sfz)$/i;
      const files = (data.files ?? [])
        .filter((f) => f.name && audioExtensions.test(f.name) && !f.name.startsWith('__'))
        .slice(0, 120)
        .map((f) => ({
          name: f.name,
          title: f.title || f.name.replace(/\.[^.]+$/, ''),
          format: f.format || path.extname(f.name).slice(1).toUpperCase(),
          sizeBytes: Number(f.size ?? 0),
          durationSec: f.length ? parseFloat(f.length) || null : null,
          streamUrl: `/api/archive/stream/${encodeURIComponent(identifier)}/${encodeURIComponent(f.name)}`,
          directUrl: `https://archive.org/download/${encodeURIComponent(identifier)}/${f.name.split('/').map(encodeURIComponent).join('/')}`,
        }));

      res.json({
        identifier,
        title: firstString(data.metadata?.title, identifier),
        creator: firstString(data.metadata?.creator, 'Archive.org Contributor'),
        licenseUrl: data.metadata?.licenseurl ?? '',
        archiveUrl: `https://archive.org/details/${encodeURIComponent(identifier)}`,
        files,
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Metadata lookup failed';
      res.status(500).json({ error: message });
    }
  });

  // Safe proxy for streaming audio samples from Archive.org into Web Audio decodeAudioData
  app.get('/api/archive/stream/:identifier/*', async (req, res) => {
    try {
      const identifier = req.params.identifier;
      const wildcard = (req.params as Record<string, string>)['0'] ?? '';
      if (!ARCHIVE_ID_REGEX.test(identifier) || !wildcard || wildcard.includes('..')) {
        return res.status(400).json({ error: 'Invalid stream path' });
      }

      const encodedFile = wildcard.split('/').map(encodeURIComponent).join('/');
      const targetUrl = `https://archive.org/download/${encodeURIComponent(identifier)}/${encodedFile}`;

      const upstream = await fetch(targetUrl, {
        headers: { 'User-Agent': 'Proteus84-OpenMPC-Workbench/1.0' },
        redirect: 'follow',
        signal: AbortSignal.timeout(25000),
      });

      if (!upstream.ok || !upstream.body) {
        return res.status(upstream.status || 502).json({ error: 'Upstream audio stream unavailable' });
      }

      const contentType = upstream.headers.get('content-type') || 'audio/mpeg';
      const contentLength = upstream.headers.get('content-length');
      res.setHeader('Content-Type', contentType);
      if (contentLength) {
        res.setHeader('Content-Length', contentLength);
      }
      res.setHeader('Cache-Control', 'public, max-age=3600');

      const arrayBuffer = await upstream.arrayBuffer();
      res.send(Buffer.from(arrayBuffer));
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Stream failed';
      res.status(500).json({ error: message });
    }
  });

  if (process.env.NODE_ENV === 'production') {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  } else {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`PROTEUS '84 server listening on http://localhost:${PORT}`);
  });
}

startServer();
