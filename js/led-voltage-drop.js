// L.E.D. Voltage Drop: a table of typical values.

import { label, picture } from './widgets.js';

const DROPS = [
	['Infrared', '1.4 to 1.7 V'],
	['Red', '1.6 to 2.0 V'],
	['Orange', '2.0 to 2.1 V'],
	['Yellow', '2.1 to 2.2 V'],
	['Green', '2.1 V'],
	['Blue', '3.6 to 3.8 V'],
	['White', '3.6 V'],
];

export function mount(container) {
	container.innerHTML = `
		${label([10, 19, 311, 60], 18, 'Voltage drop for typical L.E.D.s of various\ncolors. Drive current is in the range of\n10-20 mA depending on L.E.D. type.')}
		<table class="voltage-drops">
			<thead><tr><th><span>Color:</span></th><th><span>Voltage Drop:</span></th></tr></thead>
			<tbody>${DROPS.map(([color, drop]) => `<tr><td>${color}</td><td>${drop}</td></tr>`).join('')}</tbody>
		</table>
		${picture([194, 126, 56, 160], 'LEDSmallColor', 0.5)}
		${picture([223, 135, 81, 142], 'LEDSmall', 0.75)}`;
}
