// Number parsing, formatting and standard component values shared by all the tools.
// Ported from Perfboard/PBAppDelegate.m, and checked against it (see README.md). No DOM in here.

const SERIES = {
	E3: [100, 220, 470, 1000],
	E6: [100, 150, 220, 330, 470, 680, 1000],
	E12: [100, 120, 150, 180, 220, 270, 330, 390, 470, 560, 680, 820, 1000],
};

// ---------------------------------------------------------------------------------------------------- Decimal separator

let separator = null;

/** A comma or a period, depending on the user's region. */
export function decimalSeparator() {
	if (separator === null)
		setRegion(globalThis.navigator?.language);
	return separator;
}

export function setRegion(locale) {
	const part = new Intl.NumberFormat(locale).formatToParts(1.5).find((p) => p.type === 'decimal');
	separator = part?.value === ',' ? ',' : '.';
}

// -------------------------------------------------------------------------------------------------------------- Parsing

// Far more than any real value. Without a limit, results can overflow to infinity and are too long to show.
const LARGEST = 1e12;

function pinSize(value) {
	return Math.min(Math.max(value, -LARGEST), LARGEST);
}

/** Takes either a period or a comma as the decimal separator, whatever the region. "1,000" is 1. Not a number is 0. */
export function parseNumber(string) {
	const value = parseFloat(string.replaceAll(',', '.'));
	return Number.isNaN(value) ? 0 : pinSize(value);
}

/** Ohms from text such as "470", "4.7K" or "1M". Anything else after the number makes it 0. */
export function parseResistance(string) {
	string = string.trim();
	const match = /^(.*?)([kKmM]?)$/s.exec(string);
	if (match[2] === '' && !/[0-9.,]$/.test(string))
		return 0;

	const multiplier = { '': 1, K: 1e3, M: 1e6 }[match[2].toUpperCase()];
	return roundTo(pinSize(parseNumber(match[1]) * multiplier), 1000);
}

/** Amps from text such as "0.02" or "20 mA". */
export function parseCurrent(string) {
	const milli = string.search(/m/i);
	const value = milli >= 0 ? parseNumber(string.slice(0, milli)) / 1000 : parseNumber(string);
	return roundTo(value, 100000);
}

/** Like C's round(), halves go away from zero. */
function roundTo(value, scale) {
	return Math.sign(value) * Math.round(Math.abs(value) * scale) / scale;
}

// ----------------------------------------------------------------------------------------------------------- Formatting

/** printf's "%.*f", with the region's decimal separator. */
export function formatFixed(value, decimals) {
	let string = value.toFixed(decimals);

	// toFixed() rounds an exact half up (12.5 -> 13), printf rounds it to even (12.5 -> 12).
	const digits = Math.abs(value).toFixed(decimals + 40);
	if (/^50*$/.test(digits.slice(-40))) {
		const down = digits.slice(0, -40).replace(/\.$/, '');
		if (Number(down.at(-1)) % 2 === 0)
			string = (value < 0 ? '-' : '') + down;
	}

	return string.replace('.', decimalSeparator());
}

/** Without trailing zeros: 0.10 -> "0.1", 100.00 -> "100". */
export function formatTrimmed(value, decimals = 2) {
	return formatFixed(value, decimals).replace(/[.,]?0+$/, '');
}

/** Fewer decimals the larger the number is. */
export function formatNumber(value) {
	const size = Math.abs(value);
	const decimals = size < 0.001 ? 5 : size < 0.01 ? 4 : size < 0.1 ? 3 : size < 1 ? 2 : size < 10 ? 1 : 0;
	return formatFixed(value, decimals);
}

/** "4.7K". The compact form used by most of the tools. */
export function formatResistance(ohms) {
	if (ohms < 10)
		return formatTrimmed(roundTo(ohms, 100));
	if (ohms < 1e3)
		return formatTrimmed(roundTo(ohms, 1));
	if (ohms < 1e6)
		return formatTrimmed(roundTo(ohms, 1) / 1e3) + 'K';
	return formatTrimmed(roundTo(ohms, 1) / 1e6) + 'M';
}

/** "4.7 K", with a hair space. The form used by Ohm's Law, which may be negative. */
export function formatResistanceSpaced(ohms) {
	const size = Math.abs(ohms);
	if (size < 1e3)
		return formatFixed(ohms, size < 1 ? 2 : size < 10 ? 1 : 0);
	if (size < 1e6)
		return formatFixed(ohms / 1e3, size < 1e5 ? 1 : 0) + '\u200aK';
	return formatFixed(ohms / 1e6, size < 1e7 ? 1 : 0) + '\u200aM';
}

export function formatCurrent(amps) {
	return Math.abs(amps) < 0.1 ? `${formatNumber(amps * 1000)} mA` : `${formatNumber(amps)} A`;
}

export function formatPower(watts) {
	const size = Math.abs(watts);
	if (size < 0.1)
		return `${formatNumber(watts * 1000)} mW`;
	if (size < 1e3)
		return `${formatNumber(watts)} W`;
	if (size < 1e6)
		return `${formatNumber(watts / 1e3)} KW`;
	return `${formatNumber(watts / 1e6)} MW`;
}

/** Resistors are kept within 0 to 1M, other than in Ohm's Law. */
export function pinResistance(ohms) {
	return Math.min(Math.max(ohms, 0), 1e6);
}

// ----------------------------------------------------------------------------------------------------------- Capacitors

export const CAPACITOR_UNITS = {
	micro: { symbol: 'µF', farads: 'µFarads', name: 'microfarads', picofarads: 1e6 },
	nano: { symbol: 'nF', farads: 'nFarads', name: 'nanofarads', picofarads: 1e3 },
	pico: { symbol: 'pF', farads: 'pFarads', name: 'picofarads', picofarads: 1 },
};

export function toPicofarads(value, units) {
	return withoutNoise(value * CAPACITOR_UNITS[units].picofarads);
}

export function fromPicofarads(picofarads, units) {
	return withoutNoise(picofarads / CAPACITOR_UNITS[units].picofarads);
}

/** Two decimals, or as many as three significant digits take. The iOS app always uses two, and shows 0.047 as 0.05. */
export function formatCapacitance(value) {
	const exponent = value === 0 ? 0 : exponentOf(value);
	return formatTrimmed(value, exponent < 0 ? Math.min(2 - exponent, 12) : 2);
}

/** Drops the rounding error that turns 10000 into 10000.000000000002. */
function withoutNoise(value) {
	return Number(value.toPrecision(12));
}

function exponentOf(value) {
	return Number(value.toExponential().split('e')[1]);
}

// ------------------------------------------------------------------------------------------------------ Standard values

/** The standard value closest to value: 950 -> 1000. */
export function nearestStandardValue(value, series = 'E12') {
	if (value === 0 || !Number.isFinite(value))
		return value;

	// Three significant digits, and the decade they are in.
	const [digits, exponent] = Math.abs(value).toExponential(2).split('e');
	const target = Math.round(Number(digits) * 100);

	let nearest = SERIES[series][0];
	for (const standard of SERIES[series]) {
		if (Math.abs(target - standard) < Math.abs(target - nearest))
			nearest = standard;
	}
	return scaled(nearest, Number(exponent));
}

/** Like the above, but never less than value: 300 -> 330. A value that is a standard one already stays put. */
export function standardValueAtLeast(value, series = 'E12') {
	if (!(value > 0))
		return 0;
	if (!Number.isFinite(value))
		return value;

	// Allow for rounding errors, so that a standard value is not bumped to the next.
	const exponent = exponentOf(value);
	const standard = SERIES[series].find((s) => scaled(s, exponent) >= value * 0.99999);
	return scaled(standard, exponent);
}

/** Whether value is a standard one, give or take a rounding error. */
export function isStandardValue(value, series = 'E12') {
	return Math.abs(nearestStandardValue(value, series) - value) <= Math.abs(value) * 0.00001;
}

/** The series are in hundredths. Going through text gives exactly 4.7 rather than 4.700000000000001. */
function scaled(standard, exponent) {
	return Number(`${standard}e${exponent - 2}`);
}
