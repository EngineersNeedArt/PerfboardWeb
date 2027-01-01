import assert from 'node:assert/strict';
import { test } from 'node:test';
import { setRegion } from '../js/numbers.js';
import { OhmsLaw, rulePosition, ruleValue } from '../js/ohms-law-model.js';

setRegion('en-US');

function memoryStore(saved = null) {
	return { saved, load() { return this.saved; }, save(object) { this.saved = object; } };
}

test('starts out like the iOS app', () => {
	const law = new OhmsLaw(memoryStore());
	assert.equal(law.equation, 'I=V/R');
	assert.equal(law.termText('voltage'), '12');
	assert.equal(law.termText('resistance'), '100\u200aK');
	assert.equal(law.resultText, '0.12 mA');
	assert.equal(law.powerText, 'Power = 1.4 mW');
});

test('solves for each quantity', () => {
	const law = new OhmsLaw(memoryStore());
	law.setTermText('voltage', '5');
	law.setTermText('resistance', '1K');
	assert.equal(law.resultText, '5.0 mA');
	law.setEquation('V=IxR');
	assert.equal(law.resultText, '5.0 V');
	law.setEquation('R=V/I');
	assert.equal(law.resultText, '1.0\u200aK Ω');
});

test('negative values', () => {
	const law = new OhmsLaw(memoryStore());
	law.setTermText('voltage', '-12');
	law.setTermText('resistance', '1K');
	assert.equal(law.resultText, '-12 mA');
	assert.equal(law.powerText, 'Power = 0.14 W');
});

test('dividing by zero is undefined, and is not stored', () => {
	for (const voltage of ['12', '0']) {
		const store = memoryStore();
		const law = new OhmsLaw(store);
		law.setTermText('voltage', voltage);
		const before = store.saved.current;
		law.setTermText('resistance', '0');
		assert.equal(law.resultText, 'undefined');
		assert.equal(law.powerText, 'Power = undefined');
		assert.equal(store.saved.current, before);
		assert.ok(Object.values(store.saved).every((v) => typeof v === 'string' || Number.isFinite(v)));

		// Nor is it used as a term.
		law.setEquation('V=IxR');
		assert.ok(Number.isFinite(law.values.current));
		assert.equal(law.resultText, '0.00000 V');
	}
});

test('a damaged store falls back to the defaults', () => {
	const law = new OhmsLaw(memoryStore({ equation: 'toString', voltage: null, current: 'x', resistance: undefined }));
	assert.equal(law.equation, 'I=V/R');
	assert.equal(law.resultText, '0.12 mA');
});

test('E12 is offered only for a resistance that is a term and not standard', () => {
	const law = new OhmsLaw(memoryStore());
	assert.equal(law.offersE12, false);
	law.setTermText('resistance', '950');
	assert.equal(law.offersE12, true);
	law.setEquation('R=V/I');
	assert.equal(law.offersE12, false);
	law.setEquation('I=V/R');
	law.setTermText('resistance', '950');
	law.useE12();
	assert.equal(law.values.resistance, 1000);
	assert.equal(law.offersE12, false);
	for (const resistance of ['0', '-950']) {
		law.setTermText('resistance', resistance);
		assert.equal(law.offersE12, false);
	}
});

test('changing one term leaves the other exactly as it was', () => {
	const law = new OhmsLaw(memoryStore());
	law.setTermText('resistance', '4700');
	law.setTerm('voltage', ruleValue('voltage', 500));
	assert.equal(law.values.resistance, 4700);
	assert.equal(law.values.voltage, 10);
});

test('slide rule positions', () => {
	assert.deepEqual(rulePosition('voltage', 0.1), { position: 0, pinned: false });
	assert.deepEqual(rulePosition('voltage', 1000), { position: 1000, pinned: false });
	assert.deepEqual(rulePosition('resistance', 1e7), { position: 1050, pinned: false });
	assert.equal(rulePosition('current', 0.0001).pinned, false);
	for (const value of [0, -5, NaN])
		assert.deepEqual(rulePosition('resistance', value), { position: 0, pinned: true });
	assert.deepEqual(rulePosition('voltage', Infinity), { position: 1000, pinned: true });
	for (const quantity of ['voltage', 'current', 'resistance']) {
		for (let position = 0; position <= 1000; position += 50)
			assert.ok(Math.abs(rulePosition(quantity, ruleValue(quantity, position)).position - position) < 1e-6);
	}
});
