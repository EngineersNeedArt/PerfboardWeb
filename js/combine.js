// Components in series and in parallel. No DOM in here.

import { formatCapacitance, fromPicofarads, nearestStandardValue, toPicofarads, CAPACITOR_UNITS } from './numbers.js';

export function sum(values) {
	return values.reduce((total, value) => total + value, 0);
}

/** For resistors in parallel and capacitors in series. Zero is taken as not filled in. */
export function inverseSum(values) {
	const total = sum(values.filter((value) => value > 0).map((value) => 1 / value));
	return total > 0 ? 1 / total : 0;
}

/** Texts for a total capacitance and the nearest E6 value, in whichever units suit it. */
export function describeCapacitance(value, units) {
	const picofarads = toPicofarads(value, units);
	const best = picofarads >= 10000 ? 'micro' : 'pico';

	let total = fromPicofarads(picofarads, best);
	if (total >= 100)
		total = Math.round(total);
	else if (total >= 10)
		total = Math.round(total * 10) / 10;

	// Ceramic capacitors do not come any smaller than 0.05 pF.
	let standard = nearestStandardValue(total, 'E6');
	if (best === 'pico' && standard < 0.1)
		standard = 0.05;

	const text = (capacitance) => `${formatCapacitance(capacitance)} ${CAPACITOR_UNITS[best].symbol}`;
	return { total: text(total), standard: text(standard) };
}
