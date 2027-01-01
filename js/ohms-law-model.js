// The state and math of the Ohm's Law tool, without any user interface.
// Ported from EquationView/OhmsLaw/EquOhmsLawViewController.m.

import {
	formatCurrent, formatNumber, formatPower, formatResistanceSpaced,
	isStandardValue, nearestStandardValue, parseCurrent, parseNumber, parseResistance,
} from './numbers.js';

// Each quantity's slide rule: how long a decade is, in points, and the values at either end.
export const QUANTITIES = {
	voltage: {
		symbol: 'V', unit: 'V', name: 'voltage', title: 'Voltage (V) =', fallback: 12, keys: ['±'],
		parse: parseNumber, format: formatNumber, formatResult: (v) => `${formatNumber(v)} V`,
		rule: { minimum: 0.1, decade: 250, length: 1000, art: 'VoltageScale', artWidth: 1020 },
	},
	current: {
		symbol: 'I', unit: 'A', name: 'current', title: 'Current (I) =', fallback: 0.00012, keys: ['mA', '±'],
		parse: parseCurrent, format: formatNumber, formatResult: formatCurrent,
		rule: { minimum: 0.0001, decade: 150, length: 1050, art: 'CurrentScale', artWidth: 1070 },
	},
	resistance: {
		symbol: 'R', unit: 'Ω', name: 'resistance', title: 'Resistance =', fallback: 100000, keys: ['K', 'M', '±'],
		parse: parseResistance, format: formatResistanceSpaced, formatResult: (r) => `${formatResistanceSpaced(r)} Ω`,
		rule: { minimum: 1, decade: 150, length: 1050, art: 'ResistorScale', artWidth: 1070 },
	},
};

export const EQUATIONS = {
	'I=V/R': { result: 'current', terms: ['voltage', 'resistance'], solve: (v, r) => v / r },
	'V=IxR': { result: 'voltage', terms: ['current', 'resistance'], solve: (i, r) => i * r },
	'R=V/I': { result: 'resistance', terms: ['voltage', 'current'], solve: (v, i) => v / i },
};

/** Where value is along its rule, and whether it had to be pinned to one of the ends. */
export function rulePosition(quantity, value) {
	const { minimum, decade, length } = QUANTITIES[quantity].rule;
	const position = Math.log10(value / minimum) * decade;
	if (!(position >= -1e-6))		// Also catches NaN.
		return { position: 0, pinned: true };
	if (position > length + 1e-6)
		return { position: length, pinned: true };
	return { position: Math.min(Math.max(position, 0), length), pinned: false };
}

/** The value at a position along a rule, to the nearest point. */
export function ruleValue(quantity, position) {
	const { minimum, decade, length } = QUANTITIES[quantity].rule;
	return 10 ** (Math.min(Math.max(Math.round(position), 0), length) / decade) * minimum;
}

export class OhmsLaw {
	/** store has load() and save(object). */
	constructor(store) {
		this.store = store;
		const saved = store.load() ?? {};
		this.equation = Object.hasOwn(EQUATIONS, saved.equation) ? saved.equation : 'I=V/R';
		this.values = {
			voltage: saved.voltage,
			current: saved.current,
			resistance: saved.resistance,
		};
		this.#replaceUndefined();
		this.#solve();
	}

	get terms() { return EQUATIONS[this.equation].terms; }
	get result() { return EQUATIONS[this.equation].result; }
	get isDefined() { return Number.isFinite(this.values[this.result]); }

	get resultText() {
		return this.isDefined ? QUANTITIES[this.result].formatResult(this.values[this.result]) : 'undefined';
	}

	get powerText() {
		return `Power = ${this.isDefined ? formatPower(this.values.voltage * this.values.current) : 'undefined'}`;
	}

	termText(quantity) {
		return QUANTITIES[quantity].format(this.values[quantity]);
	}

	/** Only when resistance is a term, and not a standard value already. */
	get offersE12() {
		const { resistance } = this.values;
		return this.result !== 'resistance' && resistance > 0 && Number.isFinite(resistance) && !isStandardValue(resistance);
	}

	setEquation(equation) {
		this.equation = equation;
		// The old result is now one of the terms. Dividing by zero may have left it infinite or NaN.
		this.#replaceUndefined();
		this.#update();
	}

	setTerm(quantity, value) {
		this.values[quantity] = value;
		this.#update();
	}

	setTermText(quantity, text) {
		this.setTerm(quantity, QUANTITIES[quantity].parse(text));
	}

	useE12() {
		if (this.values.resistance > 0)
			this.setTerm('resistance', nearestStandardValue(this.values.resistance));
	}

	#update() {
		this.#solve();

		// Undefined values are shown, but never stored. Keep what was there before.
		const saved = { ...this.store.load(), equation: this.equation };
		for (const [quantity, value] of Object.entries(this.values)) {
			if (Number.isFinite(value))
				saved[quantity] = value;
		}
		this.store.save(saved);
	}

	#solve() {
		const { result, terms, solve } = EQUATIONS[this.equation];
		this.values[result] = solve(...terms.map((term) => this.values[term]));
	}

	#replaceUndefined() {
		for (const quantity of Object.keys(this.values)) {
			if (!Number.isFinite(this.values[quantity]))
				this.values[quantity] = QUANTITIES[quantity].fallback;
		}
	}
}
