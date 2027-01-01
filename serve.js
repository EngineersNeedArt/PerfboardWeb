// Local development server: node serve.js [port]. The site itself is static, any web server can host it.
// Set HOST=0.0.0.0 to open it from a phone on the same network.

import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, join, normalize } from 'node:path';

const root = import.meta.dirname;
const port = Number(process.argv[2] ?? 8123);
const host = process.env.HOST ?? '127.0.0.1';
const types = {
	'.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
	'.png': 'image/png', '.webp': 'image/webp', '.woff2': 'font/woff2', '.txt': 'text/plain; charset=utf-8',
	'.webmanifest': 'application/manifest+json',
};

createServer(async (request, response) => {
	try {
		const path = normalize(decodeURIComponent(new URL(request.url, 'http://localhost').pathname));
		const file = join(root, path === '/' ? 'index.html' : path);
		if (!types[extname(file)] || !(await stat(file)).isFile())
			throw new Error('not found');
		response.writeHead(200, { 'Content-Type': types[extname(file)], 'Cache-Control': 'no-store' });
		createReadStream(file).pipe(response);
	} catch {
		response.writeHead(404).end('Not found');
	}
}).listen(port, host, () => console.log(`Perfboard: http://localhost:${port}/`));
