// The Voltage Divider tool's user interface. The math is in voltage-divider-model.js.

import { formatCurrent, formatPower, formatResistance, formatTrimmed, isStandardValue, nearestStandardValue } from './numbers.js';
import { localStore } from './store.js';
import { VoltageDivider } from './voltage-divider-model.js';
import { box, e12Button, label, offerE12, onPress, picture, shrinkToFit, TextField, textInput } from './widgets.js';

export function mount(container) {
	container.innerHTML = [
		picture([16, 29, 51, 268], 'VoltageDivider'),
		label([43, 20, 60, 34], 30, 'V<sub class="large">in</sub>'),
		textInput([116, 22, 148, 32], 'voltage-in', 'voltage in'),
		label([272, 21, 24, 34], 30, 'V'),

		label([43, 80, 60, 34], 30, 'R<sub class="large">1</sub>'),
		textInput([116, 82, 148, 32], 'resistor1', 'resistor 1'),
		e12Button([116, 82, 148, 32]),
		label([270, 81, 24, 34], 30, 'Ω'),
		label([81, 118, 217, 22], 20, '<output class="standard1"></output>', 'soft right'),

		label([68, 140, 48, 34], 30, 'V<sub class="large">out</sub>'),
		textInput([116, 142, 148, 32], 'voltage-out', 'voltage out'),
		label([272, 141, 24, 34], 30, 'V'),

		label([43, 200, 60, 34], 30, 'R<sub class="large">2</sub>'),
		textInput([116, 202, 148, 32], 'resistor2', 'resistor 2'),
		e12Button([116, 202, 148, 32]),
		label([270, 201, 24, 34], 30, 'Ω'),
		label([81, 238, 217, 22], 20, '<output class="standard2"></output>', 'soft right'),

		label([46, 279, 244, 20], 20, '<output class="current"></output>', 'right'),
		label([46, 299, 244, 20], 20, '<output class="power-dissipation"></output>', 'right'),
		box([72, 327, 180, 64], 'equation', [
			label([0, 17, 60, 25], 22, 'V<sub>out</sub>\u200a=', 'right'),
			label([63, 3, 63, 25], 22, 'R<sub>2</sub>', 'center'),
			picture([63, 31, 63, 4], 'EquationDivider1', 0.5),
			label([63, 33, 63, 25], 22, 'R<sub>1</sub> + R<sub>2</sub>', 'center'),
			label([130, 17, 46, 25], 22, '· V<sub>in</sub>'),
		].join('')),
		label([20, 399, 285, 20], 18, 'Assumes circuit load is small.', 'center'),
	].join('');

	const divider = new VoltageDivider(localStore('perfboard.voltage-divider'));
	const find = (selector) => container.querySelector(selector);
	const field = (id, keys, change) => new TextField(find(`#${id}`), (text) => {
		change(text);
		show();
	}, keys);

	const voltageIn = field('voltage-in', ['±'], (text) => divider.setVoltageInText(text));
	const voltageOut = field('voltage-out', ['±'], (text) => divider.setVoltageOutText(text));
	const resistors = ['resistor1', 'resistor2'].map((key, index) => {
		const resistor = field(key, ['K', 'M'], (text) => divider.setResistorText(key, text));
		const button = container.querySelectorAll('.e12')[index];
		onPress(button, () => {
			resistor.commit();
			divider.useE12(key);
			show();
		});
		return { key, field: resistor, button, standard: find(`.standard${index + 1}`) };
	});

	const orUndefined = (value, format) => (Number.isFinite(value) ? format(value) : 'undefined');

	function show() {
		voltageIn.show(formatTrimmed(divider.voltageIn));
		voltageOut.show(orUndefined(divider.voltageOut, formatTrimmed));
		for (const { key, field: resistor, button, standard } of resistors) {
			const ohms = divider[key];
			resistor.show(formatResistance(ohms));
			resistor.input.classList.toggle('illegal', ohms === 0);
			standard.textContent = `nearest E12 value: ${formatResistance(nearestStandardValue(ohms))}Ω`;
			offerE12(button, !isStandardValue(ohms));
		}
		find('.current').textContent = `Resistor current: ${orUndefined(divider.current, formatCurrent)}`;
		find('.power-dissipation').textContent = `Power dissipation: ${orUndefined(divider.power, formatPower)}`;
		for (const line of ['.current', '.power-dissipation', '.standard1', '.standard2'])
			shrinkToFit(find(line));
	}
	show();
}
