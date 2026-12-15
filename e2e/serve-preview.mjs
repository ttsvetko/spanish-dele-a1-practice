import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, join, resolve, sep } from 'node:path';

const root = join(process.cwd(), 'docs');
const base = '/spanish-dele-a1-practice/';
const mime = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.woff2': 'font/woff2' };

createServer(async (request, response) => {
  const pathname = new URL(request.url || '/', 'http://localhost').pathname;
  if (!pathname.startsWith(base)) { response.writeHead(404); response.end('Not found'); return; }
  const relative = decodeURIComponent(pathname.slice(base.length));
  const candidate = resolve(root, relative);
  if (candidate !== root && !candidate.startsWith(root + sep)) { response.writeHead(400); response.end('Bad path'); return; }
  try {
    const info = await stat(candidate);
    const file = info.isDirectory() ? join(candidate, 'index.html') : candidate;
    response.writeHead(200, { 'content-type': mime[extname(file)] || 'application/octet-stream' });
    response.end(await readFile(file));
  } catch {
    response.writeHead(404, { 'content-type': 'text/html; charset=utf-8' });
    response.end(await readFile(join(root, '404.html')));
  }
}).listen(4173, '127.0.0.1');
