// Capacitor Tolerance: what the letter after the capacitance code means.

import { label, picture } from './widgets.js';

const TOLERANCES = [
	['B', '±0.1 pF'], ['C', '±0.25 pF'], ['D', '±0.5 pF'], ['F', '±1%'], ['G', '±2%'], ['H', '±3%'], ['J', '±5%'],
	['K', '±10%'], ['M', '±20%'], ['P', '+100%,\u200a-0%'], ['Z', '+80%,\u200a-20%'],
];

export function mount(container) {
	container.innerHTML = `
		${label([12, 19, 158, 80], 18, 'Tolerance is indicated\nby a letter following\nthe three digits that\nindicate capacitance.')}
		${picture([170, 1, 139, 148], 'CapacitorColor', 0.2)}
		${picture([169, 0, 140, 148], 'Capacitor', 0.7)}
		${label([200, 28, 56, 34], 30, '321', 'faint')}
		${label([251, 28, 22, 34], 30, 'Z', 'red')}
		<svg class="picture" style="left: 25.5rem; top: 6.2rem; width: 1.2rem; height: 2.5rem" viewBox="0 0 12 25" aria-hidden="true">
			<path fill="rgb(0 0 192 / 0.75)" d="M6 0l6 5.5H0zM4 8h4v4H4zM4 14h4v4H4zM4 20h4v4H4z"/></svg>
		${label([243.5, 82, 38, 23], 20, 'code', 'blue center')}
		<table class="tolerances">
			<thead><tr><th>Code</th><th></th><th>Toler.</th></tr></thead>
			<tbody>${TOLERANCES.map(([code, tolerance]) => `<tr><td>${code}</td><td>=</td><td>${tolerance}</td></tr>`).join('')}</tbody>
		</table>
		${label([158, 199, 154, 80], 18, 'Additional letters or\ndigits may indicate\nother properties\nof the capacitor.')}`;
}
