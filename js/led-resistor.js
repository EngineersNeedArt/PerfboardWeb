// The L.E.D. Limiting Resistor tool's user interface. The math is in led-resistor-model.js.

import { LEDResistor } from './led-resistor-model.js';
import { formatResistance, formatTrimmed } from './numbers.js';
import { localStore } from './store.js';
import { box, label, picture, shrinkToFit, TextField, textInput } from './widgets.js';

export function mount(container) {
	container.innerHTML = [
		label([10, 19, 116, 20], 18, 'Supply voltage:'),
		textInput([14, 40, 110, 32], 'supply', 'supply'),
		label([130, 38, 24, 34], 30, 'V'),
		label([10, 79, 111, 20], 18, 'Voltage drop:'),
		textInput([14, 100, 110, 32], 'drop', 'drop'),
		label([130, 98, 24, 34], 30, 'V'),
		label([10, 139, 122, 20], 18, 'Desired current:'),
		textInput([14, 160, 110, 32], 'current', 'current'),
		label([130, 158, 44, 34], 30, 'mA'),

		box([170, 49, 120, 80], 'equation', [
			label([12, 30, 31, 27], 24, 'R ='),
			label([43, 10, 63, 27], 24, 'V<sub>S</sub> - V<sub>D</sub>', 'center'),
			picture([43, 40, 63, 4], 'EquationDivider1', 0.5),
			label([43, 44, 63, 27], 24, 'I', 'center'),
		].join('')),

		box([204, 211, 106, 32], 'highlight pink'),
		label([10, 213, 198, 27], 27, 'Limiting resistor:'),
		label([210, 213, 97, 27], 27, '<output for="supply drop current"></output>'),
		label([10, 239, 300, 22], 18, '', 'soft standard'),
		label([20, 280, 280, 59], 18, 'Enter supply voltage, voltage drop\nacross the LED and desired current to\ncalculate the limiting resistor needed.'),
	].join('');

	const led = new LEDResistor(localStore('perfboard.led-resistor'));
	const fields = ['supply', 'drop', 'current'].map((key) => {
		const field = new TextField(container.querySelector(`#${key}`), (text) => {
			led.setText(key, text);
			show();
		});
		return { key, field };
	});

	function show() {
		for (const { key, field } of fields)
			field.show(formatTrimmed(led[key] * (key === 'current' ? 1000 : 1)));
		const output = container.querySelector('output');
		output.textContent = `${formatResistance(led.resistance)}Ω`;
		shrinkToFit(output);
		container.querySelector('.standard').textContent = `next higher E12 value: ${formatResistance(led.standardResistance)}Ω`;
	}
	show();
}
