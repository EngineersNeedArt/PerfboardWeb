// Choosing between micro-, nano- and picofarads.

import { choiceButton, label } from './widgets.js';

export function unitChoices(top) {
	return `<div class="choices" role="group" aria-label="Units">
		${label([11, top, 64, 29], 26, 'units:')}
		${choiceButton([78, top, 78, 29], 26, 'micro', 'micro')}
		${choiceButton([161, top, 72, 29], 26, 'nano', 'nano')}
		${choiceButton([238, top, 62, 29], 26, 'pico', 'pico')}
	</div>`;
}
