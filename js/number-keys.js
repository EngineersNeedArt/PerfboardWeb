// A strip of buttons above the field being edited, with what the numeric on-screen keyboard lacks. Only for touch: with a
// real keyboard it would be in the way.

import { pressKey } from './number-text.js';

const NAMES = { K: 'Thousand', M: 'Million', mA: 'Milliamps', '±': 'Change sign' };

const strip = document.createElement('div');
strip.className = 'number-keys';
strip.setAttribute('role', 'group');
strip.setAttribute('aria-label', 'Number keys');
strip.hidden = true;
document.body.append(strip);

let current = null;

// On a phone or tablet, and on a laptop with a touch screen if that is what the user last used.
const isTouchDevice = matchMedia('(pointer: coarse)');
let usedTouch = false;
addEventListener('pointerdown', (event) => { usedTouch = event.pointerType !== 'mouse'; }, { capture: true });

// Keep the focus in the field. It takes both, as not every browser goes by the same event.
for (const type of ['pointerdown', 'mousedown'])
	strip.addEventListener(type, (event) => event.preventDefault());

strip.addEventListener('click', (event) => {
	const key = event.target.closest('button')?.value;
	if (!key || !current)
		return;
	current.value = pressKey(current.value, key);
	current.setSelectionRange(current.value.length, current.value.length);
	current.dispatchEvent(new Event('input', { bubbles: true }));
});

/** getKeys returns the keys for the field at that moment, such as ['K', 'M']. */
export function offerKeys(input, getKeys) {
	input.addEventListener('focus', () => {
		const keys = getKeys();
		if (!(isTouchDevice.matches || usedTouch) || keys.length === 0)
			return;
		current = input;
		strip.innerHTML = keys.map((key) => `<button type="button" tabindex="-1" value="${key}" aria-label="${NAMES[key]}">${key}</button>`).join('');
		strip.hidden = false;
		place();
	});
	input.addEventListener('blur', () => {
		if (current === input)
			hide();
	});
}

function hide() {
	current = null;
	strip.hidden = true;
}

/** Above the field's right end, in the page so that it moves along with it. */
function place() {
	if (!current)
		return;
	if (!current.isConnected) {
		hide();
		return;
	}
	const field = current.getBoundingClientRect();
	// Not for a field that is scrolled out of its list.
	const list = current.closest('.parts')?.getBoundingClientRect();
	strip.style.visibility = list && (field.top < list.top - 1 || field.bottom > list.bottom + 1) ? 'hidden' : '';
	strip.style.left = `${field.right + scrollX - strip.offsetWidth}px`;
	strip.style.top = `${field.top + scrollY - strip.offsetHeight}px`;
}

addEventListener('resize', place);
addEventListener('scroll', place, { capture: true, passive: true });		// Also of the lists in the series and parallel tools.
addEventListener('hashchange', hide);
