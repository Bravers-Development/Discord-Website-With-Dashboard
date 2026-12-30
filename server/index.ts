import 'dotenv/config';
import { createServer, type IncomingMessage, type ServerResponse } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { handleBotApiRequest } from '../api/bot/handler';
import { handleLoginLog } from '../api/login-log-handler';
import type { ServerEnvironment } from '../api/runtime';
import { handleApiRequest } from '../api/request-adapter';

const projectRoot = resolve(fileURLToPath(new URL('..', import.meta.url)));
const distDirectory = resolve(projectRoot, 'dist');
const maxBodyBytes = 1024 * 1024;
const mimeTypes: Record<string, string> = {
  '.css': 'text/css; charset=utf-8',
  '.gif': 'image/gif',
  '.html': 'text/html; charset=utf-8',
  '.ico': 'image/x-icon',
  '.jpeg': 'image/jpeg',
  '.jpg': 'image/jpeg',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.txt': 'text/plain; charset=utf-8',
  '.webp': 'image/webp',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
};

const env: ServerEnvironment = {
  BOT_API_BASE: process.env.BOT_API_BASE,
  BOT_API_SECRET: process.env.BOT_API_SECRET,
  DISCORD_CLIENT_ID: process.env.DISCORD_CLIENT_ID,
  ALLOWED_ORIGINS: process.env.ALLOWED_ORIGINS,
  DASHBOARD_COMMAND_LOG_WEBHOOK_1: process.env.DASHBOARD_COMMAND_LOG_WEBHOOK_1,
  DASHBOARD_COMMAND_LOG_WEBHOOK_2: process.env.DASHBOARD_COMMAND_LOG_WEBHOOK_2,
  LOGIN_LOG: process.env.LOGIN_LOG,
};

const securityHeaders: Record<string, string> = {
  'Content-Security-Policy': [
    "default-src 'self'",
    "script-src 'self' 'unsafe-inline'",
    "style-src 'self' 'unsafe-inline'",
    'img-src https: data: blob:',
    "connect-src 'self' https://discord.com https://*.supabase.co",
    "font-src 'self' data:",
    "object-src 'none'",
    "base-uri 'self'",
    "frame-ancestors 'none'",
  ].join('; '),
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=()',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Strict-Transport-Security': 'max-age=63072000; includeSubDomains; preload',
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
};

function setSecurityHeaders(response: ServerResponse): void {
  for (const [name, value] of Object.entries(securityHeaders)) response.setHeader(name, value);
}

function sendText(response: ServerResponse, status: number, body: string): void {
  response.statusCode = status;
  response.setHeader('Content-Type', 'text/plain; charset=utf-8');
  response.end(body);
}

async function readBody(request: IncomingMessage): Promise<Buffer> {
  const chunks: Buffer[] = [];
  let size = 0;
  for await (const chunk of request) {
    const buffer = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
    size += buffer.length;
    if (size > maxBodyBytes) throw new Error('REQUEST_BODY_TOO_LARGE');
    chunks.push(buffer);
  }
  return Buffer.concat(chunks);
}

function requestHeaders(request: IncomingMessage): Headers {
  const headers = new Headers();
  for (const [name, value] of Object.entries(request.headers)) {
    if (Array.isArray(value)) headers.set(name, value.join(', '));
    else if (value !== undefined) headers.set(name, value);
  }
  return headers;
}

async function dispatchApi(request: Request, pathname: string): Promise<Response> {
  if (pathname === '/api/login-log') return handleApiRequest(request, handleLoginLog, env);
  if (pathname === '/api/bot' || pathname.startsWith('/api/bot/')) {
    const path = pathname === '/api/bot'
      ? []
      : pathname.slice('/api/bot/'.length).split('/').filter(Boolean).map(decodeURIComponent);
    return handleApiRequest(request, handleBotApiRequest, env, path);
  }
  return Response.json({ error: 'Not found' }, { status: 404 });
}

async function serveAsset(pathname: string, response: ServerResponse): Promise<void> {
  let decodedPath: string;
  try {
    decodedPath = decodeURIComponent(pathname);
  } catch {
    return sendText(response, 400, 'Bad request');
  }

  const relativePath = decodedPath === '/' ? 'index.html' : decodedPath.replace(/^\/+/, '');
  const candidate = resolve(distDirectory, relativePath);
  if (candidate !== distDirectory && !candidate.startsWith(`${distDirectory}${sep}`)) {
    return sendText(response, 403, 'Forbidden');
  }

  try {
    const details = await stat(candidate);
    const filePath = details.isFile() ? candidate : resolve(candidate, 'index.html');
    const file = await readFile(filePath);
    response.statusCode = 200;
    response.setHeader('Content-Type', mimeTypes[extname(filePath)] ?? 'application/octet-stream');
    response.setHeader('Cache-Control', filePath.endsWith('index.html') ? 'no-cache' : 'public, max-age=31536000, immutable');
    response.end(file);
  } catch {
    if (extname(decodedPath)) return sendText(response, 404, 'Not found');
    try {
      const file = await readFile(resolve(distDirectory, 'index.html'));
      response.statusCode = 200;
      response.setHeader('Content-Type', mimeTypes['.html']);
      response.setHeader('Cache-Control', 'no-cache');
      response.end(file);
    } catch {
      sendText(response, 503, 'Frontend build missing. Run npm run build first.');
    }
  }
}

const server = createServer(async (incoming, outgoing) => {
  setSecurityHeaders(outgoing);
  try {
    const host = incoming.headers.host ?? 'localhost';
    const url = new URL(incoming.url ?? '/', `http://${host}`);
    if (url.pathname.startsWith('/api/')) {
      outgoing.setHeader('Cache-Control', 'no-store');
      const body = incoming.method === 'GET' || incoming.method === 'HEAD'
        ? undefined
        : await readBody(incoming);
      const request = new Request(url, {
        method: incoming.method,
        headers: requestHeaders(incoming),
        ...(body?.length ? { body, duplex: 'half' as const } : {}),
      });
      const result = await dispatchApi(request, url.pathname);
      outgoing.statusCode = result.status;
      result.headers.forEach((value, name) => outgoing.setHeader(name, value));
      outgoing.end(Buffer.from(await result.arrayBuffer()));
      return;
    }
    if (incoming.method !== 'GET' && incoming.method !== 'HEAD') {
      return sendText(outgoing, 405, 'Method not allowed');
    }
    await serveAsset(url.pathname, outgoing);
  } catch (error) {
    const status = error instanceof Error && error.message === 'REQUEST_BODY_TOO_LARGE' ? 413 : 500;
    if (status === 500) console.error('HTTP request failed', error);
    if (!outgoing.headersSent) sendText(outgoing, status, status === 413 ? 'Request body too large' : 'Internal server error');
    else outgoing.end();
  }
});

const port = Number(process.env.PORT ?? 3001);
const host = process.env.HOST ?? '127.0.0.1';
server.listen(port, host, () => console.log(`Bravers web server listening on http://${host}:${port}`));
