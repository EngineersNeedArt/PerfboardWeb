import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';
import { updatedWorker } from '../make-offline.js';

const root = join(import.meta.dirname, '..');
const worker = readFileSync(join(root, 'sw.js'), 'utf8');

test('the offline copy is up to date, else run "node make-offline.js"', () => {
	assert.ok(worker === updatedWorker());
});

test('the manifest and its icons are part of it', () => {
	const { icons } = JSON.parse(readFileSync(join(root, 'manifest.webmanifest'), 'utf8'));
	for (const { src } of icons) {
		assert.ok(existsSync(join(root, src)));
		assert.ok(worker.includes(`'${src}'`));
	}
});
