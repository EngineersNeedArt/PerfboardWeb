import assert from 'node:assert/strict';
import { beforeEach, test } from 'node:test';
import * as n from '../js/numbers.js';

beforeEach(() => n.setRegion('en-US'));

test('either decimal separator is accepted, in any region', () => {
	for (const region of ['en-US', 'de-DE']) {
		n.setRegion(region);
		assert.equal(n.parseNumber('2.5'), 2.5);
		assert.equal(n.parseNumber('2,5'), 2.5);
		assert.equal(n.parseNumber('-2,5'), -2.5);
	}
});

test('a comma is always a decimal', () => {
	assert.equal(n.parseNumber('1,000'), 1);
	assert.equal(n.parseResistance('1,000'), 1);
	assert.equal(n.parseNumber('1,000.5'), 1);
});

test('text that is not a number is zero', () => {
	for (const text of ['', ' ', 'abc', '.', '-'])
		assert.equal(n.parseNumber(text), 0, text);
});

test('display follows the region', () => {
	n.setRegion('de-DE');
	assert.equal(n.formatNumber(4.7), '4,7');
	assert.equal(n.formatResistance(4700), '4,7K');
	assert.equal(n.formatTrimmed(100), '100');
	assert.equal(n.parseResistance(n.formatResistance(4700)), 4700);
	n.setRegion('en-US');
	assert.equal(n.formatNumber(4.7), '4.7');
	n.setRegion('ar-EG');
	assert.ok(['.', ','].includes(n.decimalSeparator()));
});

test('K and M suffixes', () => {
	assert.equal(n.parseResistance('4.7K'), 4700);
	assert.equal(n.parseResistance('4,7k'), 4700);
	assert.equal(n.parseResistance('4.7 K'), 4700);
	assert.equal(n.parseResistance(n.formatResistanceSpaced(4700)), 4700);
	assert.equal(n.parseResistance('1M'), 1e6);
	assert.equal(n.parseResistance('2.2m'), 2.2e6);
	assert.equal(n.parseResistance('0.1'), 0.1);
	assert.equal(n.parseResistance('470'), 470);
	assert.equal(n.parseResistance('470 '), 470);
	assert.equal(n.parseResistance('10.'), 10);
	assert.equal(n.parseResistance(''), 0);
	assert.equal(n.parseResistance('K'), 0);
	assert.equal(n.parseResistance('470x'), 0);
});

test('current in amps or milliamps', () => {
	assert.equal(n.parseCurrent('0.02'), 0.02);
	assert.equal(n.parseCurrent('20mA'), 0.02);
	assert.equal(n.parseCurrent('20 ma'), 0.02);
	assert.equal(n.parseCurrent('20m'), 0.02);
	assert.equal(n.parseCurrent('-1,5'), -1.5);
	assert.equal(n.parseCurrent(''), 0);
});

test('formatting', () => {
	assert.equal(n.formatTrimmed(0.1), '0.1');
	assert.equal(n.formatTrimmed(10.01), '10.01');
	assert.equal(n.formatTrimmed(0), '0');
	assert.equal(n.formatNumber(0.00012), '0.00012');
	assert.equal(n.formatNumber(12), '12');
	assert.equal(n.formatNumber(12.5), '12');		// As printf does.
	assert.equal(n.formatNumber(13.5), '14');
	assert.equal(n.formatNumber(-2.25), '-2.2');
	assert.equal(n.formatResistance(330), '330');
	assert.equal(n.formatResistance(1e6), '1M');
	assert.equal(n.formatResistanceSpaced(100000), '100\u200aK');
	assert.equal(n.formatResistanceSpaced(-4700), '-4.7\u200aK');
	assert.equal(n.formatCurrent(0.00012), '0.12 mA');
	assert.equal(n.formatCurrent(-0.5), '-0.50 A');
	assert.equal(n.formatPower(0.00144), '1.4 mW');
	assert.equal(n.formatPower(1440), '1.4 KW');
	assert.equal(n.formatPower(2e6), '2.0 MW');
});

test('nearest standard value', () => {
	assert.equal(n.nearestStandardValue(950), 1000);
	assert.equal(n.nearestStandardValue(300), 270);
	assert.equal(n.nearestStandardValue(46800), 47000);
	assert.equal(n.nearestStandardValue(999.9), 1000);
	assert.equal(n.nearestStandardValue(0.05, 'E6'), 0.047);
	assert.equal(n.nearestStandardValue(300, 'E3'), 220);
	assert.equal(n.nearestStandardValue(0), 0);
	assert.equal(n.nearestStandardValue(Infinity), Infinity);
});

test('next higher standard value', () => {
	assert.equal(n.standardValueAtLeast(300), 330);
	assert.equal(n.standardValueAtLeast(330), 330);
	assert.equal(n.standardValueAtLeast(330.0001), 330);
	assert.equal(n.standardValueAtLeast(331), 390);
	assert.equal(n.standardValueAtLeast(950), 1000);
	assert.equal(n.standardValueAtLeast(0), 0);
	assert.equal(n.standardValueAtLeast(-5), 0);
});

test('every standard value is its own nearest and next higher, in every decade', () => {
	for (let exponent = -6; exponent <= 9; exponent++) {
		for (const digits of [10, 12, 15, 18, 22, 27, 33, 39, 47, 56, 68, 82]) {
			const value = Number(`${digits}e${exponent}`);
			assert.equal(n.nearestStandardValue(value), value);
			assert.equal(n.standardValueAtLeast(value), value);
			assert.ok(n.isStandardValue(value));
			assert.ok(n.isStandardValue(Math.fround(value)));
		}
	}
});

test('huge numbers stop at a limit instead of becoming infinite', () => {
	for (const text of ['1e50', '1e308', '1e999', 'Infinity']) {
		assert.equal(n.parseNumber(text), 1e12);
		assert.equal(n.parseNumber(`-${text}`), -1e12);
		assert.equal(n.parseResistance(`${text}M`), 1e12);
	}
	assert.equal(n.parseResistance('1000000M'), 1e12);
	assert.equal(n.formatResistance(n.parseResistance('1e50')), '1000000M');
});
