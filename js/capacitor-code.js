// The three digit code printed on ceramic capacitors: two digits and a power of ten, in picofarads. No DOM in here.

/** 100000 -> "104". Below 10 pF the third digit is special: 9 is for tenths, 8 for hundredths. */
export function codeForCapacitance(picofarads) {
	const [digits, exponent] = roundedToTwoDigits(picofarads);
	const third = exponent >= 1 ? exponent - 1 : exponent === 0 ? 9 : 8;
	return `${digits}${third}`;
}

/** Picofarads, or 0 if it is not a code. Anything after the three digits, such as the tolerance, is ignored. */
export function capacitanceForCode(code) {
	const match = /^(\d\d)(\d)/.exec(code.trim());
	if (!match)
		return 0;
	const exponent = { 9: -1, 8: -2, 7: NaN, 6: NaN }[match[2]] ?? Number(match[2]);
	return Number(`${match[1]}e${exponent}`) || 0;
}

/** What a code can stand for. */
export function isCapacitanceValid(picofarads) {
	return picofarads >= 1 && picofarads <= 9900000;
}

/** 4700 -> [47, 3]. And 997 -> [10, 3], rather than 100 and the wrong power. */
function roundedToTwoDigits(value) {
	const [mantissa, exponent] = value.toExponential(11).split('e');
	const digits = Math.round(Number(mantissa) * 10);
	return digits === 100 ? [10, Number(exponent) + 1] : [digits, Number(exponent)];
}
