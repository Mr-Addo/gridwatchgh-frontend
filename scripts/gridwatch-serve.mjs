import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { extname, resolve, sep } from 'node:path';

const root = fileURLToPath(new URL('../', import.meta.url));
const mimeTypes = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml' };

// Development only. Serve public files, never repository metadata or documents.
// The optional prefix exercises the same relative asset paths as GitHub Pages.
export function createPreviewServer() {
  return createServer(async (request, response) => {
    const send = (status, body) => {
      response.writeHead(status, { 'Content-Type': 'text/plain; charset=utf-8' });
      response.end(request.method === 'HEAD' ? undefined : body);
    };
    if (!['GET', 'HEAD'].includes(request.method)) {
      response.setHeader('Allow', 'GET, HEAD');
      return send(405, 'Method not allowed');
    }
    try {
      let pathname = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);
      if (pathname === '/gridwatchgh-frontend') {
        response.writeHead(308, { Location: '/gridwatchgh-frontend/' });
        return response.end();
      }
      pathname = pathname.replace(/^\/gridwatchgh-frontend\//, '/');
      const relativePath = pathname === '/' ? 'index.html' : pathname.slice(1);
      const filename = resolve(root, relativePath);
      const isPublic = relativePath === 'index.html' || relativePath.startsWith('assets/');
      const hasHiddenSegment = relativePath.split(/[\\/]/).some((segment) => segment.startsWith('.'));
      if (!isPublic || hasHiddenSegment || !filename.startsWith(`${root.replace(/\/$/, '')}${sep}`)
          || !mimeTypes[extname(filename)]) return send(404, 'Not found');
      const content = await readFile(filename);
      response.writeHead(200, {
        'Content-Type': `${mimeTypes[extname(filename)]}; charset=utf-8`,
        'Cache-Control': 'no-store',
        'X-Content-Type-Options': 'nosniff',
      });
      response.end(request.method === 'HEAD' ? undefined : content);
    } catch (error) {
      send(error instanceof URIError ? 400 : 404, 'Unable to serve this path');
    }
  });
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const server = createPreviewServer();
  server.on('error', (error) => {
    console.error(`Preview server could not start: ${error.message}`);
    process.exitCode = 1;
  });
  server.listen(5500, '127.0.0.1', () => {
    console.log('GridWatch GH preview: http://127.0.0.1:5500/');
    console.log('Project-path preview: http://127.0.0.1:5500/gridwatchgh-frontend/');
  });
}
