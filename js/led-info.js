// L.E.D. Info: which lead is which.

import { label, picture } from './widgets.js';

export function mount(container) {
	container.innerHTML = [
		label([30, 19, 82, 20], 18, 'Anode:'),
		label([34, 39, 175, 80], 18, '• Positive (+)\n• Long lead\n• Round side\n• Round pad (usually)'),
		label([30, 139, 82, 20], 18, 'Cathode:'),
		label([34, 159, 175, 80], 18, '• Negative (–)\n• Short lead\n• Flat side\n• Square pad (usually)'),

		picture([214, 7, 53, 68], 'LEDSideColor', 0.7),
		picture([213, 5, 56, 216], 'LEDSide'),
		label([201, 59, 19, 39], 36, '+'),
		label([266, 56, 16, 39], 36, '-'),
		label([215, 222, 51, 20], 18, 'side', 'center'),

		picture([37, 247, 86, 71], 'LEDSymbol'),
		label([33, 246, 19, 39], 36, '+'),
		label([117, 243, 16, 39], 36, '-'),
		label([52.5, 316, 55, 20], 18, 'symbol', 'center'),

		picture([211, 255, 54, 61], 'LEDTopColor', 0.7),
		picture([210, 255, 54, 61], 'LEDTop'),
		label([193, 259, 19, 39], 36, '+'),
		label([267, 256, 16, 39], 36, '-'),
		label([213, 316, 51, 20], 18, 'top', 'center'),
	].join('');
}
