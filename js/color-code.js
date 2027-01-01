// What the colored bands on a resistor stand for. No DOM in here.

import { nearestStandardValue, parseNumber, parseResistance, pinResistance } from './numbers.js';

/** A band's value is its digit, or its power of ten in case of the multiplier. Gold and silver are below zero. */
export const COLORS = {
	'-2': 'silver', '-1': 'gold', 0: 'black', 1: 'brown', 2: 'red', 3: 'orange', 4: 'yellow',
	5: 'green', 6: 'blue', 7: 'violet', 8: 'gray', 9: 'white',
};

/** In percent, by the value of the tolerance band. Without one it is 20%. */
export const TOLERANCES = { '-2': 10, '-1': 5, 1: 1, 2: 2, 5: 0.5, 6: 0.25, 7: 0.1, none: 20 };

const LOWEST_MULTIPLIER = -2;

/** The values of the digit bands, followed by that of the multiplier. Digits there is no band for are dropped. */
export function bandsForResistance(ohms, digitCount) {
	if (ohms === 0)
		return Array(digitCount + 1).fill(0);

	const [mantissa, exponent] = ohms.toExponential(9).split('e');
	let digits = mantissa.replace('.', '').slice(0, digitCount);
	let multiplier = Number(exponent) - (digitCount - 1);
	if (multiplier < LOWEST_MULTIPLIER) {
		multiplier = LOWEST_MULTIPLIER;
		digits = String(Math.floor(ohms * 100 + 1e-6)).padStart(digitCount, '0');
	}
	return [...digits].map(Number).concat(multiplier);
}

export function resistanceForBands(bands) {
	return Number(`${bands.slice(0, -1).join('')}e${bands.at(-1)}`);
}

export class ColorCode {
	constructor(store) {
		this.store = store;
		const saved = store.load() ?? {};
		this.fiveBands = saved.fiveBands === true;
		this.resistance = Number.isFinite(saved.resistance) ? pinResistance(saved.resistance) : 4700;
		this.tolerance = Object.values(TOLERANCES).includes(saved.tolerance) ? saved.tolerance : 10;
		this.updateBands();
	}

	save() {
		const { fiveBands, resistance, tolerance } = this;
		this.store.save({ fiveBands, resistance, tolerance });
	}

	/** Digits and multiplier. The tolerance band is separate. */
	updateBands() {
		this.bands = bandsForResistance(this.resistance, this.fiveBands ? 3 : 2);
	}

	get toleranceBand() {
		return Object.keys(TOLERANCES).find((band) => TOLERANCES[band] === this.tolerance);
	}

	setFiveBands(fiveBands) {
		this.fiveBands = fiveBands;
		this.updateBands();
		this.save();
	}

	setResistance(ohms) {
		this.resistance = pinResistance(ohms);
		this.updateBands();
		this.save();
	}

	setResistanceText(text) {
		this.setResistance(parseResistance(text));
	}

	useE12() {
		this.setResistance(nearestStandardValue(this.resistance));
	}

	/** Sets one of the digits or the multiplier. */
	setBand(index, value) {
		const bands = this.bands.with(index, value);
		const ohms = resistanceForBands(bands);
		this.resistance = pinResistance(ohms);
		this.bands = bands;
		if (this.resistance !== ohms)
			this.updateBands();
		this.save();
	}

	setToleranceBand(band) {
		this.tolerance = TOLERANCES[band];
		this.save();
	}

	/** There are only bands for certain values, others are ignored. */
	setToleranceText(text) {
		const tolerance = parseNumber(text);
		if (Object.values(TOLERANCES).includes(tolerance))
			this.tolerance = tolerance;
		this.save();
	}

	/** For going back to how things were while choosing a color. */
	snapshot() {
		const { resistance, tolerance, bands } = this;
		return { resistance, tolerance, bands };
	}

	restore(snapshot) {
		Object.assign(this, snapshot);
		this.save();
	}
}
