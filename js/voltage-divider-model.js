// The Voltage Divider tool's math. No DOM in here.

import { nearestStandardValue, parseNumber, parseResistance } from './numbers.js';

const DEFAULTS = { voltageIn: 9, resistor1: 1500, resistor2: 1800 };

export class VoltageDivider {
	constructor(store) {
		this.store = store;
		const saved = store.load() ?? {};
		for (const key of Object.keys(DEFAULTS))
			this[key] = Number.isFinite(saved[key]) ? saved[key] : DEFAULTS[key];
	}

	save() {
		const { voltageIn, resistor1, resistor2 } = this;
		this.store.save({ voltageIn, resistor1, resistor2 });
	}

	get totalResistance() {
		return this.resistor1 + this.resistor2;
	}

	/** This, the current and the power are not finite when both resistors are zero. */
	get voltageOut() {
		return this.voltageIn * (this.resistor2 / this.totalResistance);
	}

	get current() {
		return this.totalResistance > 0 ? this.voltageIn / this.totalResistance : NaN;
	}

	get power() {
		return this.voltageIn * this.current;
	}

	setVoltageInText(text) {
		this.voltageIn = parseNumber(text);
		this.save();
	}

	/** key is "resistor1" or "resistor2". */
	setResistorText(key, text) {
		this[key] = Math.max(parseResistance(text), 0);
		this.save();
	}

	/** Changes resistor 2 to get this voltage. Ignored if no resistor would, as for more than what goes in. */
	setVoltageOutText(text) {
		const ratio = parseNumber(text) / this.voltageIn;
		if (!(ratio >= 0 && ratio < 1) || this.resistor1 === 0)
			return;
		this.resistor2 = Number((this.resistor1 * ratio / (1 - ratio)).toPrecision(12));
		this.save();
	}

	useE12(key) {
		this[key] = nearestStandardValue(this[key]);
		this.save();
	}
}
