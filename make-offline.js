// Updates the list of files in sw.js, and its version, which is a hash of their contents: node make-offline.js
// "node --test" fails if this has been forgotten.

import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const root = import.meta.dirname;
const GENERATED = /(\/\/ BEGIN GENERATED\n).*?(\/\/ END GENERATED\n)/s;

/** sw.js as it should be. */
export function updatedWorker() {
	const worker = readFileSync(join(root, 'sw.js'), 'utf8');
	const files = ['index.html', 'manifest.webmanifest'];
	for (const folder of ['art', 'css', 'fonts', 'js'])
		files.push(...readdirSync(join(root, folder)).filter((name) => /\.(css|js|png|webp|woff2)$/.test(name)).sort().map((name) => `${folder}/${name}`));

	// Includes the worker's own code, for it to start afresh when that changes.
	const hash = createHash('sha256').update(worker.replace(GENERATED, ''));
	for (const file of files)
		hash.update(`\0${file}\0`).update(readFileSync(join(root, file)));

	// The page is asked for by its folder, and some hosts redirect index.html there.
	const list = files.map((file) => `\t'${file === 'index.html' ? './' : file}',\n`).join('');
	return worker.replace(GENERATED, (_, begin, end) =>
		`${begin}const VERSION = '${hash.digest('hex').slice(0, 12)}';\nconst FILES = [\n${list}];\n${end}`);
}

if (import.meta.main ?? process.argv[1] === import.meta.filename) {
	writeFileSync(join(root, 'sw.js'), updatedWorker());
	console.log(/VERSION = '.*'/.exec(updatedWorker())[0]);
}
