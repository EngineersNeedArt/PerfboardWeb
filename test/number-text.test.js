import assert from 'node:assert/strict';
import test from 'node:test';
import { pressKey } from '../js/number-text.js';
import { parseCurrent, parseResistance } from '../js/numbers.js';

test('suffix keys add, replace and take away', () => {
	assert.equal(pressKey('4.7', 'K'), '4.7K');
	assert.equal(pressKey('4,7K', 'M'), '4,7M');
	assert.equal(pressKey('1.0 K', 'K'), '1.0');
	assert.equal(pressKey('4.7k', 'K'), '4.7');
	assert.equal(pressKey('20', 'mA'), '20 mA');
	assert.equal(pressKey('20 mA', 'mA'), '20');
	assert.equal(pressKey('20m', 'mA'), '20 mA');
	assert.equal(pressKey('', 'K'), 'K');
});

test('the sign key toggles', () => {
	assert.equal(pressKey('12', '±'), '-12');
	assert.equal(pressKey('-4.7K', '±'), '4.7K');
	assert.equal(pressKey('', '±'), '-');
});

test('what the keys make can be read back', () => {
	assert.equal(parseResistance(pressKey('4.7', 'K')), 4700);
	assert.equal(parseResistance(pressKey(pressKey('2', 'M'), '±')), -2e6);
	assert.equal(parseCurrent(pressKey('20', 'mA')), 0.02);
});
