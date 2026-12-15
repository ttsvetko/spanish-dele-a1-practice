import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, join, resolve, sep } from 'node:path';

const root = join(process.cwd(), 'docs', 'browser');
const fallbackFile = join(process.cwd(), 'docs', '404.html');
const base = '/spanish-dele-a1-practice/';
const mime = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.woff2': 'font/woff2' };

createServer(async (request, response) => {
  const pathname = new URL(request.url || '/', 'http://localhost').pathname;
  if (!pathname.startsWith(base)) {
    response.writeHead(404);
    response.end('Not found');
    return;
  }

  let relative;
  try {
    relative = decodeURIComponent(pathname.slice(base.length));
  } catch {
    response.writeHead(400);
    response.end('Bad path');
    return;
  }

  const candidate = resolve(root, relative);
  if (candidate !== root && !candidate.startsWith(root + sep)) {
    response.writeHead(400);
    response.end('Bad path');
    return;
  }

  try {
    const info = await stat(candidate);
    const file = info.isDirectory() ? join(candidate, 'index.html') : candidate;
    const body = await readFile(file);
    response.writeHead(200, { 'content-type': mime[extname(file)] || 'application/octet-stream' });
    response.end(body);
  } catch {
    try {
      const fallback = await readFile(fallbackFile);
      response.writeHead(404, { 'content-type': 'text/html; charset=utf-8' });
      response.end(fallback);
    } catch {
      response.writeHead(500);
      response.end('Preview fallback is unavailable');
    }
  }
}).listen(4173, '127.0.0.1');
