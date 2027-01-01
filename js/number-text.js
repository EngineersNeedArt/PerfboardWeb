// What the K, M, mA and ± buttons do to the text in a number field. No DOM in here.

const SUFFIXES = { K: 'K', M: 'M', mA: ' mA' };

/** The text after pressing key. A suffix replaces the one there is, and pressing the same one again takes it away. */
export function pressKey(text, key) {
	text = text.trim();
	if (key === '±')
		return /^[-−]/.test(text) ? text.slice(1).trimStart() : `-${text}`;

	const number = text.replace(/\s*[a-zµ]+$/i, '');
	const suffix = text.slice(number.length).trim();
	return suffix.toUpperCase() === key.toUpperCase() ? number : number + SUFFIXES[key];
}
