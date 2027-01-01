// The Resistor Color Code tool's user interface. The math is in color-code.js.

import { COLORS, ColorCode, TOLERANCES } from './color-code.js';
import { decimalSeparator, formatResistance, isStandardValue, nearestStandardValue } from './numbers.js';
import { localStore } from './store.js';
import { box, choiceButton, e12Button, label, offerE12, onPress, setUpChoices, TextField, textInput } from './widgets.js';

const TOLERANCE_BAND = 4;		// The last of the five places for a band on the artwork.

const BAND_NAMES = ['First digit', 'Second digit', 'Third digit', 'Multiplier', 'Tolerance'];

const POWERS = { '-2': '÷10²', '-1': '÷10', 0: '×1', 1: '×10', 2: '×10²', 3: '×10³', 4: '×10⁴', 5: '×10⁵', 6: '×10⁶', 7: '×10⁷' };

/** What there is to choose from, as [value, text]. */
const DIGIT_CHOICES = Array.from({ length: 10 }, (_, digit) => [digit, String(digit)]);
const MULTIPLIER_CHOICES = [0, 1, 2, 3, 4, 5, 6, 7, -1, -2].map((power) => [power, POWERS[power]]);
const TOLERANCE_CHOICES = ['-2', '-1', '1', '2', '5', '6', '7', 'none'];

const PICKER_LEFT = 21;			// How far it overlaps the band.
const PICKER_MAXIMUM_X = 229;

const formatTolerance = (tolerance) => String(tolerance).replace('.', decimalSeparator());

export function mount(container) {
	container.innerHTML = [
		`<div class="resistor">
			<img class="body-color" src="art/ResistorColor.png" alt="">
			${BAND_NAMES.map((_, place) => `<div class="band band-${place}"></div>`).join('')}
			<img class="body" alt="">
		</div>`,
		BAND_NAMES.map((_, place) => `<button class="band-button" type="button" data-place="${place}"
			aria-haspopup="listbox" style="left: ${6 + place * 4.2}rem"></button>`).join(''),
		`<div role="group" aria-label="Number of bands">
			${label([144, 109, 78, 33], 30, 'bands:', 'right')}
			${choiceButton([225, 109, 42, 34], 30, '4', '4')}
			${choiceButton([269, 109, 42, 34], 30, '5', '5')}
		</div>`,
		textInput([13, 161, 150, 31], 'resistance', 'resistance'),
		e12Button([13, 161, 150, 31]),
		label([169, 158, 24, 34], 30, 'Ω'),
		textInput([203, 161, 80, 31], 'tolerance', 'toler.'),
		label([288, 158, 28, 34], 30, '%'),
		label([11, 199, 300, 22], 20, '', 'soft standard'),
		label([11, 227, 300, 44], 18, 'Touch a band on the resistor to change\nits color and the value will be displayed.'),
		label([11, 267, 300, 44], 18, 'Or enter a resistor value and the band\ncolors will be displayed.'),
		label([11, 318, 300, 23], 20, 'K = thousand, M = million', 'soft center'),
		box([20, 351, 280, 70], 'equation', label([15, 3, 262, 60], 18,
			'The standard E12 value multipliers\nare: 1.0, 1.2, 1.5, 1.8, 2.2, 2.7, 3.3,\n3.9, 4.7, 5.6, 6.8 and 8.2.', 'note')),
	].join('');

	const find = (selector) => container.querySelector(selector);
	const code = new ColorCode(localStore('perfboard.color-code'));
	const bands = [...container.querySelectorAll('.band')];
	const bandButtons = [...container.querySelectorAll('.band-button')];
	const e12 = find('.e12');
	let picker = null;

	const resistanceField = new TextField(find('#resistance'), (text) => {
		code.setResistanceText(text);
		show();
	}, ['K', 'M']);
	const toleranceField = new TextField(find('#tolerance'), (text) => {
		code.setToleranceText(text);
		show();
	});
	onPress(e12, () => {
		resistanceField.commit();
		code.useE12();
		show();
	});
	const showChoice = setUpChoices(container, (count) => {
		code.setFiveBands(count === '5');
		show();
	});

	/** Which of code.bands is at this place. With four bands the multiplier is at the third, and the fourth is empty. */
	const isMultiplier = (place) => place === code.bands.length - 1;

	function valueAt(place) {
		return place === TOLERANCE_BAND ? code.toleranceBand : code.bands[place];
	}

	function show() {
		const isZero = code.resistance === 0;
		for (const [place, band] of bands.entries()) {
			// A zero ohm resistor has a single black band.
			const value = isZero ? (place === 2 ? 0 : undefined) : valueAt(place);
			band.dataset.color = COLORS[value] ?? 'none';
		}
		for (const [place, button] of bandButtons.entries()) {
			const value = valueAt(place);
			button.hidden = value === undefined;
			const name = place !== TOLERANCE_BAND && isMultiplier(place) ? 'Multiplier' : BAND_NAMES[place];
			button.setAttribute('aria-label', `${name}: ${COLORS[value] ?? 'none'}`);
		}
		const count = isZero ? 1 : code.fiveBands ? 5 : code.toleranceBand === 'none' ? 3 : 4;
		const source = `art/Resistor${count}Band.png`;
		if (find('.body').getAttribute('src') !== source)
			find('.body').src = source;

		resistanceField.show(formatResistance(code.resistance));
		toleranceField.show(formatTolerance(code.tolerance));
		find('.standard').textContent = `nearest E12 value ${formatResistance(nearestStandardValue(code.resistance))}`;
		offerE12(e12, !isStandardValue(code.resistance));
		showChoice(code.fiveBands ? 5 : 4);
	}

	function choicesFor(place) {
		if (place === TOLERANCE_BAND)
			return TOLERANCE_CHOICES.map((band) => [band, band === 'none' ? 'None' : `${formatTolerance(TOLERANCES[band])}%`]);
		if (isMultiplier(place))
			return MULTIPLIER_CHOICES;
		return place === 0 ? DIGIT_CHOICES.slice(1) : DIGIT_CHOICES;
	}

	// ------------------------------------------------------------------------------------------------------ Choosing a color

	// Shows the effect while the finger is down, and takes it back if it is lifted outside of the picker.
	function openPicker(button) {
		closePicker();
		const place = Number(button.dataset.place);
		const choices = choicesFor(place);
		const current = String(valueAt(place));
		const before = code.snapshot();

		picker = document.createElement('div');
		picker.className = 'picker';
		picker.setAttribute('role', 'listbox');
		picker.setAttribute('aria-label', button.getAttribute('aria-label').split(':')[0]);
		picker.style.left = `${Math.min(60 + place * 42 + 38 - PICKER_LEFT, PICKER_MAXIMUM_X) / 10}rem`;
		picker.innerHTML = choices.map(([value, text]) => `
			<button type="button" role="option" data-color="${COLORS[value] ?? 'none'}" aria-selected="${String(value) === current}"
				aria-label="${COLORS[value] ?? 'no band'}, ${text}">${text}</button>`).join('');
		container.append(picker);
		const swatches = [...picker.children];
		document.addEventListener('pointerdown', closeIfOutside);

		const choose = (index) => {
			code.restore(before);
			if (index in choices) {
				const [value] = choices[index];
				if (place === TOLERANCE_BAND)
					code.setToleranceBand(value);
				else
					code.setBand(place, value);
			}
			show();
		};
		const finish = () => {
			closePicker();
			button.focus({ preventScroll: true });
		};

		const indexAt = ({ clientX, clientY }) => {
			const { left, right, top } = swatches[0].getBoundingClientRect();
			const spacing = swatches[1].getBoundingClientRect().top - top;
			return clientX >= left && clientX <= right ? Math.floor((clientY - top) / spacing) : -1;
		};
		picker.addEventListener('pointerdown', (event) => {
			event.preventDefault();
			picker.setPointerCapture(event.pointerId);
			choose(indexAt(event));
		});
		picker.addEventListener('pointermove', (event) => {
			if (picker?.hasPointerCapture(event.pointerId))
				choose(indexAt(event));
		});
		picker.addEventListener('pointerup', (event) => {
			choose(indexAt(event));
			finish();
		});
		picker.addEventListener('pointercancel', () => {
			choose(-1);
			closePicker();
		});

		picker.addEventListener('click', (event) => {
			// From the keyboard or a screen reader. Others have been dealt with.
			const index = swatches.indexOf(event.target);
			if (event.detail === 0 && index >= 0 && picker) {
				choose(index);
				finish();
			}
		});
		picker.addEventListener('keydown', (event) => {
			const step = { ArrowDown: 1, ArrowUp: -1 }[event.key];
			if (step) {
				event.preventDefault();
				swatches[(swatches.indexOf(document.activeElement) + step + swatches.length) % swatches.length].focus();
			} else if (event.key === 'Escape') {
				finish();
			} else if (event.key === 'Tab') {
				closePicker();
			}
		});
		(swatches.find((swatch) => swatch.ariaSelected === 'true') ?? swatches[0]).focus({ preventScroll: true });
	}

	function closeIfOutside(event) {
		if (!picker?.contains(event.target))
			closePicker();
	}

	function closePicker() {
		document.removeEventListener('pointerdown', closeIfOutside);
		const element = picker;
		picker = null;
		element?.remove();
	}

	for (const button of bandButtons)
		button.addEventListener('click', () => openPicker(button));
	show();
}
