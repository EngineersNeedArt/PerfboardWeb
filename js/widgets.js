// The parts tools are made of. Frames are [x, y, width, height] in the points of the iOS app's xib files.

import { offerKeys } from './number-keys.js';

const rem = (points) => `${Number((points / 10).toFixed(3))}rem`;

function place([x, y, width, height]) {
	return `left: ${rem(x)}; top: ${rem(y)}; width: ${rem(width)}; height: ${rem(height)};`;
}

/** Text, centered vertically in its frame like a UILabel. html may contain line breaks and <sub>. */
export function label(frame, size, html, classes = '') {
	return `<div class="label ${classes}" style="${place(frame)} font-size: ${rem(size)}">${html}</div>`;
}

export function picture(frame, name, opacity = 1) {
	return `<img class="picture" src="art/${name}.png" alt="" style="${place(frame)}${opacity < 1 ? ` opacity: ${opacity}` : ''}">`;
}

/** Any other element. */
export function box(frame, classes, html = '') {
	return `<div class="${classes}" style="${place(frame)}">${html}</div>`;
}

export function textInput(frame, id, name, classes = '') {
	return `<input class="field ${classes}" id="${id}" style="${place(frame)}" type="text" placeholder="${name}"
		aria-label="${name}" autocomplete="off" autocorrect="off" autocapitalize="characters" spellcheck="false" enterkeyhint="done">`;
}

/** Goes over the left end of a field. */
export function e12Button([x, y, , height]) {
	return `<button class="e12" type="button" style="${place([x, y, 40, height])}" aria-label="Use nearest E12 value" hidden>
		<img src="art/E12.png" alt=""></button>`;
}

/** Shows or hides the button, and keeps the field's text clear of it. */
export function offerE12(button, offer) {
	button.hidden = !offer;
	button.previousElementSibling.classList.toggle('has-e12', offer);
}

/** Calls action without taking the focus away from a field, as what was typed would then take effect before the click. */
export function onPress(button, action) {
	button.addEventListener('pointerdown', (event) => event.preventDefault());
	button.addEventListener('click', action);
}

/** A field that calls onChange with its text once the user is done, but only if that is not what it was showing: what is
    shown is rounded, and would otherwise replace the actual value. keys are those to offer next to the numeric on-screen
    keyboard, see number-keys.js. */
export class TextField {
	constructor(input, onChange, keys = []) {
		this.input = input;
		this.keys = keys;
		this.onChange = onChange;
		this.shownText = '';

		input.inputMode = 'decimal';
		offerKeys(input, () => this.keys);
		input.addEventListener('blur', () => this.commit());
		input.addEventListener('keydown', (event) => {
			if (event.key === 'Enter') {
				this.commit();
				// Puts away the on-screen keyboard. With a real one, be ready for the next value.
				if (matchMedia('(pointer: coarse)').matches)
					input.blur();
				else
					input.select();
			} else if (event.key === 'Escape') {
				input.value = this.shownText;
				input.dispatchEvent(new Event('input'));
			}
		});
	}

	show(text) {
		this.input.value = this.shownText = text;
	}

	/** onChange is to call show(), also if it does not accept the text. */
	commit() {
		if (this.input.value !== this.shownText)
			this.onChange(this.input.value);
	}
}

/** Shrinks text that is too long for its element, down to half the size. */
export function shrinkToFit(element) {
	const fit = () => {
		element.style.fontSize = '';
		const ratio = element.clientWidth / element.scrollWidth;
		if (ratio < 1)
			element.style.fontSize = `${Math.max(ratio, 0.5) * 100}%`;
	};
	fit();
	// Once more when a font has been downloaded.
	if (document.fonts.status === 'loading')
		document.fonts.ready.then(fit);
}

/** "[micro] [nano] [pico]", of which one is highlighted. Calls onChoose with a button's value. */
export function choiceButton(frame, size, value, text) {
	return `<button class="choice" type="button" style="${place(frame)} font-size: ${rem(size)}" value="${value}">[${text}]</button>`;
}

export function setUpChoices(container, onChoose) {
	const buttons = [...container.querySelectorAll('.choice')];
	for (const button of buttons)
		button.addEventListener('click', () => onChoose(button.value));
	return (value) => {
		for (const button of buttons)
			button.setAttribute('aria-pressed', button.value === String(value));
	};
}
