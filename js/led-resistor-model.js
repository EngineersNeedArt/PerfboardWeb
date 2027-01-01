// The L.E.D. Limiting Resistor tool's math. No DOM in here.

import { parseNumber, standardValueAtLeast } from './numbers.js';

const DEFAULTS = { supply: 5, drop: 2, current: 0.01 };

export class LEDResistor {
	constructor(store) {
		this.store = store;
		const saved = store.load() ?? {};
		for (const key of Object.keys(DEFAULTS))
			this[key] = saved[key] > 0 ? saved[key] : DEFAULTS[key];
	}

	/** key is "supply", "drop" (volts) or "current" (milliamps). Anything out of the ordinary is ignored. */
	setText(key, text) {
		const value = parseNumber(text) / (key === 'current' ? 1000 : 1);
		if (value > 0 && value < (key === 'current' ? 10 : 1000))
			this[key] = value;
		const { supply, drop, current } = this;
		this.store.save({ supply, drop, current });
	}

	get resistance() {
		return Math.max((this.supply - this.drop) / this.current, 0);
	}

	/** Rounded up, as a smaller resistor would let through more than the desired current. */
	get standardResistance() {
		return standardValueAtLeast(this.resistance);
	}
}
