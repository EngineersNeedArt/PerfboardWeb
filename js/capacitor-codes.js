// The Capacitor Codes tool's user interface. The math is in capacitor-code.js.

import { capacitanceForCode, codeForCapacitance, isCapacitanceValid } from './capacitor-code.js';
import { CAPACITOR_UNITS, formatCapacitance, formatNumber, fromPicofarads, parseNumber, toPicofarads } from './numbers.js';
import { localStore } from './store.js';
import { unitChoices } from './units.js';
import { box, label, picture, setUpChoices, TextField, textInput } from './widgets.js';

export function mount(container) {
	container.innerHTML = [
		picture([90, 1, 139, 148], 'CapacitorColor', 0.5),
		picture([89, 0, 140, 148], 'Capacitor'),
		textInput([111, 41, 94, 31], 'code', 'code', 'center clear'),
		label([124, 78, 68, 22], 18, '(3 digits)', 'center'),
		textInput([32, 161, 172, 32], 'capacitance', 'capacitance'),
		label([210, 159, 99, 34], 30, '', 'farads'),
		unitChoices(212),
		label([11, 257, 304, 44], 18, 'Enter the three digit code to display the\ncapacitance beneath or vice versa.'),
		label([29, 318, 263, 23], 20, '1 µF = 1,000 nF = 1,000,000 pF', 'soft'),
		box([20, 352, 280, 50], 'equation', label([0, 5, 276, 40], 18,
			'The standard E6 value multipliers\nare: 1.0, 1.5, 2.2, 3.3, 4.7 and 6.8.', 'note center')),
	].join('');

	const store = localStore('perfboard.capacitor-codes');
	const saved = store.load() ?? {};
	let picofarads = isCapacitanceValid(saved.picofarads) ? saved.picofarads : 100000;
	let units = saved.units in CAPACITOR_UNITS ? saved.units : 'micro';

	const codeField = new TextField(container.querySelector('#code'), (text) => set(capacitanceForCode(text)));
	const valueField = new TextField(container.querySelector('#capacitance'), (text) => set(toPicofarads(parseNumber(text), units)));
	const showChoice = setUpChoices(container, (choice) => {
		units = choice;
		store.save({ picofarads, units });
		show();
	});

	function set(capacitance) {
		if (isCapacitanceValid(capacitance))
			picofarads = capacitance;
		store.save({ picofarads, units });
		show();
	}

	function show() {
		const value = fromPicofarads(picofarads, units);
		codeField.show(codeForCapacitance(picofarads));
		// The latter for values that the former would round to next to nothing, such as 47 pF in microfarads.
		valueField.show(value >= 0.001 ? formatNumber(value) : formatCapacitance(value));

		const { farads, name } = CAPACITOR_UNITS[units];
		container.querySelector('.farads').textContent = farads;
		valueField.input.placeholder = name;
		valueField.input.setAttribute('aria-label', `Capacitance in ${name}`);
		showChoice(units);
	}
	show();
}
