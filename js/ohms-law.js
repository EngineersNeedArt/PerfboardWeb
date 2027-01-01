// The Ohm's Law tool's user interface. The math is in ohms-law-model.js.

import { OhmsLaw, QUANTITIES, rulePosition, ruleValue } from './ohms-law-model.js';
import { SlideRule } from './slide-rule.js';
import { localStore } from './store.js';

const termRow = (index) => `
	<div class="term term-${index}">
		<label for="term-${index}"></label>
		<input id="term-${index}" type="text" autocomplete="off" autocorrect="off" autocapitalize="characters"
			spellcheck="false" enterkeyhint="done">
		<span class="unit"></span>
		${index === 1 ? '<button class="e12" type="button" aria-label="Use nearest E12 value"><img src="art/E12.png" alt=""></button>' : ''}
		<div class="rule" role="slider" tabindex="0" aria-valuemin="0">
			<img class="scale" alt="" draggable="false"><div class="reticle"></div>
		</div>
	</div>`;

const fraction = (symbol, top, bottom) => `
	<span class="left">${symbol} =</span><span class="over">${top}</span><span class="bar">—</span><span class="under">${bottom}</span>`;

const TEMPLATE = `
	<div class="ohms">
		<div class="result">
			<span class="title"></span>
			<span class="highlight"></span>
			<output></output>
			<div class="rule narrow" aria-hidden="true">
				<img class="scale" alt="" draggable="false"><div class="reticle"></div>
			</div>
		</div>
		${termRow(0)}
		${termRow(1)}
		<p class="power"></p>
		<div class="equations" role="group" aria-label="Equation">
			<button type="button" data-equation="I=V/R" aria-label="I = V / R">${fraction('I', 'V', 'R')}</button>
			<button type="button" data-equation="V=IxR" aria-label="V = I × R"><span class="product">V = I\u2004·\u2004R</span></button>
			<button type="button" data-equation="R=V/I" aria-label="R = V / I">${fraction('R', 'V', 'I')}</button>
		</div>
		<p class="help">Select equation from the three choices above. Either enter the values with the keyboard or explore with the "slide rules".</p>
	</div>`;

export function mount(container) {
	container.innerHTML = TEMPLATE;
	const find = (selector) => container.querySelector(selector);

	const law = new OhmsLaw(localStore('perfboard.ohms-law'));
	const output = find('output');
	const e12Button = find('.e12');
	const equationButtons = [...container.querySelectorAll('[data-equation]')];
	const resultRule = new SlideRule(find('.result .rule'));
	const terms = [0, 1].map((index) => {
		const row = find(`.term-${index}`);
		return {
			index,
			row,
			input: row.querySelector('input'),
			rule: new SlideRule(row.querySelector('.rule'), (position) => slide(index, position)),
			shownText: '',
		};
	});

	function showEquation() {
		for (const button of equationButtons)
			button.setAttribute('aria-pressed', button.dataset.equation === law.equation);

		const result = QUANTITIES[law.result];
		find('.result .title').textContent = result.title;
		resultRule.setScale(result.rule, true);

		for (const { index, row, input, rule } of terms) {
			const quantity = QUANTITIES[law.terms[index]];
			row.querySelector('label').textContent = `${quantity.symbol}:`;
			row.querySelector('.unit').textContent = quantity.unit;
			row.querySelector('.rule').setAttribute('aria-label', `${quantity.name} slide rule`);
			input.placeholder = quantity.name;
			input.setAttribute('aria-label', quantity.name);
			rule.setScale(quantity.rule);
		}
	}

	/** slidingIndex is the term whose rule the user is moving, which is then left where it is. */
	function showValues(slidingIndex = null) {
		output.textContent = law.resultText;
		fitOutput();
		find('.power').textContent = law.powerText;
		resultRule.show(rulePosition(law.result, law.values[law.result]));

		for (const term of terms) {
			const quantity = law.terms[term.index];
			const text = law.termText(quantity);
			term.input.value = term.shownText = text;
			if (term.index === slidingIndex)
				term.rule.describe(`${text} ${QUANTITIES[quantity].unit}`);
			else
				term.rule.show(rulePosition(quantity, law.values[quantity]), `${text} ${QUANTITIES[quantity].unit}`);
		}

		e12Button.hidden = !law.offersE12;
		terms[1].row.classList.toggle('offers-e12', law.offersE12);
	}

	/** Have long results shrink to fit within the highlight. */
	function fitOutput() {
		output.style.fontSize = '';
		const ratio = output.clientWidth / output.scrollWidth;
		if (ratio < 1)
			output.style.fontSize = `${2.8 * Math.max(ratio, 0.5)}rem`;
	}

	function slide(index, position) {
		const quantity = law.terms[index];
		law.setTerm(quantity, ruleValue(quantity, position));
		showValues(index);
	}

	/** What is displayed is rounded, so only take over what has actually been typed. */
	function commit({ index, input, shownText }) {
		if (input.value === shownText)
			return;
		law.setTermText(law.terms[index], input.value);
		showValues();
	}

	for (const term of terms) {
		term.input.addEventListener('blur', () => commit(term));
		term.input.addEventListener('keydown', (event) => {
			if (event.key === 'Enter') {
				commit(term);
				// Puts away the on-screen keyboard. With a real one, be ready for the next value.
				if (matchMedia('(pointer: coarse)').matches)
					term.input.blur();
				else
					term.input.select();
			} else if (event.key === 'Escape') {
				term.input.value = term.shownText;
			}
		});
	}

	// Keep the focus in the field, or else what was typed takes effect first and the button may be gone.
	e12Button.addEventListener('pointerdown', (event) => event.preventDefault());
	e12Button.addEventListener('click', () => {
		commit(terms[1]);
		law.useE12();
		showValues();
	});

	for (const button of equationButtons) {
		button.addEventListener('click', () => {
			if (button.dataset.equation === law.equation)
				return;
			law.setEquation(button.dataset.equation);
			showEquation();
			showValues();
		});
	}

	showEquation();
	showValues();

	// A downloaded font may change how much room the result takes.
	document.fonts.ready.then(fitOutput);
}
