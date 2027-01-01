import test from 'node:test';
import assert from 'node:assert/strict';

import { capacitanceForCode, codeForCapacitance, isCapacitanceValid } from '../js/capacitor-code.js';
import { bandsForResistance, ColorCode, resistanceForBands } from '../js/color-code.js';
import { describeCapacitance, inverseSum, sum } from '../js/combine.js';
import { LEDResistor } from '../js/led-resistor-model.js';
import { formatCapacitance, fromPicofarads, setRegion, toPicofarads } from '../js/numbers.js';
import { VoltageDivider } from '../js/voltage-divider-model.js';

setRegion('en-US');

const store = (object = null) => ({ load: () => object, save(saved) { object = saved; } });

test('capacitance keeps its significant digits', () => {
	assert.equal(formatCapacitance(0.047), '0.047');
	assert.equal(formatCapacitance(0.001), '0.001');
	assert.equal(formatCapacitance(0.00047), '0.00047');
	assert.equal(formatCapacitance(0.22), '0.22');
	assert.equal(formatCapacitance(9565), '9565');
	assert.equal(formatCapacitance(0), '0');
	assert.equal(toPicofarads(0.00047, 'micro'), 470);
	assert.equal(fromPicofarads(47, 'micro'), 0.000047);
	setRegion('de-DE');
	assert.equal(formatCapacitance(0.047), '0,047');
	setRegion('en-US');
});

test('capacitor codes', () => {
	const codes = { 104: 100000, 473: 47000, 222: 2200, 101: 100, 100: 10, 479: 4.7, 109: 1, 995: 9900000, 105: 1000000 };
	for (const [code, picofarads] of Object.entries(codes)) {
		assert.equal(capacitanceForCode(code), picofarads);
		assert.equal(codeForCapacitance(picofarads), code);
	}
	assert.equal(capacitanceForCode('104K'), 100000);
	assert.equal(codeForCapacitance(997), '102');
	for (const bad of ['', '10', '106', '107', 'abc', '1.4', '004'])
		assert.equal(isCapacitanceValid(capacitanceForCode(bad)), false, bad);
	assert.equal(isCapacitanceValid(capacitanceForCode('108')), false);
});

test('color bands', () => {
	assert.deepEqual(bandsForResistance(4700, 2), [4, 7, 2]);
	assert.deepEqual(bandsForResistance(4700, 3), [4, 7, 0, 1]);
	assert.deepEqual(bandsForResistance(4.7, 2), [4, 7, -1]);
	assert.deepEqual(bandsForResistance(0.47, 2), [4, 7, -2]);
	assert.deepEqual(bandsForResistance(0.05, 2), [0, 5, -2]);
	assert.deepEqual(bandsForResistance(0.5, 3), [0, 5, 0, -2]);
	assert.deepEqual(bandsForResistance(1e6, 3), [1, 0, 0, 4]);
	assert.deepEqual(bandsForResistance(1234, 2), [1, 2, 2]);
	assert.deepEqual(bandsForResistance(0, 3), [0, 0, 0, 0]);

	// Every value there are bands for.
	for (const count of [2, 3]) {
		for (let digits = 10 ** (count - 1); digits < 10 ** count; digits++) {
			for (let multiplier = -2; multiplier <= 7; multiplier++) {
				const ohms = Number(`${digits}e${multiplier}`);
				const bands = bandsForResistance(ohms, count);
				assert.equal(bands.join(), [...String(digits), multiplier].join());
				assert.equal(resistanceForBands(bands), ohms);
			}
		}
	}
});

test('choosing bands', () => {
	const code = new ColorCode(store());
	assert.deepEqual([code.resistance, code.tolerance, code.toleranceBand], [4700, 10, '-2']);
	code.setBand(0, 2);
	assert.equal(code.resistance, 2700);
	code.setBand(2, -1);
	assert.equal(code.resistance, 2.7);

	const before = code.snapshot();
	code.setBand(2, 7);
	assert.equal(code.resistance, 1e6);
	assert.deepEqual(code.bands, [1, 0, 5]);
	code.restore(before);
	assert.deepEqual([code.resistance, code.bands], [2.7, [2, 7, -1]]);

	code.setFiveBands(true);
	assert.deepEqual(code.bands, [2, 7, 0, -2]);
	code.setResistanceText('0');
	code.setBand(0, 4);
	assert.equal(code.resistance, 400);
	code.setResistanceText('950');
	code.useE12();
	assert.equal(code.resistance, 1000);
});

test('tolerance', () => {
	const saved = store();
	const code = new ColorCode(saved);
	for (const [text, band] of [['0.25', '6'], ['0,5', '5'], ['.1', '7'], ['20', 'none'], ['5', '-1']]) {
		code.setToleranceText(text);
		assert.equal(code.toleranceBand, band);
	}
	code.setToleranceText('3');
	assert.equal(code.tolerance, 5);
	code.setToleranceBand('none');
	assert.equal(new ColorCode(saved).tolerance, 20);
});

test('voltage divider', () => {
	const divider = new VoltageDivider(store());
	assert.equal(divider.voltageOut.toFixed(2), '4.91');
	assert.equal(divider.current.toFixed(5), '0.00273');
	divider.setVoltageOutText('3');
	assert.equal(divider.resistor2, 750);
	assert.equal(divider.voltageOut, 3);

	// Not possible with any resistor.
	for (const text of ['9', '12', '-1']) {
		divider.setVoltageOutText(text);
		assert.equal(divider.resistor2, 750);
	}
	divider.setResistorText('resistor2', '950');
	divider.useE12('resistor2');
	assert.equal(divider.resistor2, 1000);
	divider.setResistorText('resistor2', '-5');
	assert.equal(divider.resistor2, 0);
	divider.setResistorText('resistor1', '0');
	assert.equal(Number.isFinite(divider.voltageOut + divider.current + divider.power), false);
});

test('series and parallel', () => {
	assert.equal(sum([1000, 10000]), 11000);
	assert.equal(Math.round(inverseSum([1000, 10000])), 909);
	assert.equal(inverseSum([1000, 0]), 1000);
	assert.equal(inverseSum([0, 0]), 0);
	assert.deepEqual(describeCapacitance(inverseSum([0.01, 0.22]), 'micro'), { total: '9565 pF', standard: '10000 pF' });
	assert.deepEqual(describeCapacitance(0.1 + 0.22, 'micro'), { total: '0.32 µF', standard: '0.33 µF' });
	assert.deepEqual(describeCapacitance(0.003 + 0.007, 'micro'), { total: '0.01 µF', standard: '0.01 µF' });
	assert.deepEqual(describeCapacitance(0.0689, 'micro'), { total: '0.0689 µF', standard: '0.068 µF' });
	assert.deepEqual(describeCapacitance(0, 'pico'), { total: '0 pF', standard: '0.05 pF' });
});

test('limiting resistor rounds up', () => {
	const led = new LEDResistor(store());
	assert.deepEqual([led.resistance, led.standardResistance], [300, 330]);
	led.setText('supply', '5,3');
	assert.deepEqual([Math.round(led.resistance), led.standardResistance], [330, 330]);
	led.setText('supply', '1');
	assert.deepEqual([led.resistance, led.standardResistance], [0, 0]);
	led.setText('current', '0');
	led.setText('drop', '1000');
	assert.deepEqual([led.current, led.drop], [0.01, 2]);
});
