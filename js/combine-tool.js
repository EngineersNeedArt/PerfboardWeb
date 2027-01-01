// Resistors and capacitors, in series and in parallel: a list of values and what they add up to. The math is in combine.js.

import { describeCapacitance, inverseSum, sum } from './combine.js';
import { CAPACITOR_UNITS, formatCapacitance, formatResistance, nearestStandardValue, parseNumber, parseResistance,
	pinResistance } from './numbers.js';
import { localStore } from './store.js';
import { unitChoices } from './units.js';
import { box, label, picture, setUpChoices, shrinkToFit, TextField } from './widgets.js';

const RESISTORS = {
	part: 'Resistor', symbol: 'R', quantity: 'resistance',
	parse: (text) => pinResistance(parseResistance(text)),
	format: formatResistance,
	describe: (total) => ({ total: `${formatResistance(total)}Ω`, standard: `${formatResistance(nearestStandardValue(total))}Ω` }),
	series: 'E12',
	keys: ['K', 'M'],
};

const CAPACITORS = {
	part: 'Capacitor', symbol: 'C', quantity: 'capacitance',
	parse: (text) => Math.max(parseNumber(text), 0),
	format: formatCapacitance,
	describe: describeCapacitance,
	series: 'E6',
	hasUnits: true,
};

/** Heights are in points, from the bottom of the tool: where the list ends, the top of what is below it, and the equation as
    [width, height, bottom, html]. The list gets whatever height is left. */
const VARIANTS = {
	'resistors-series': {
		...RESISTORS, layout: 'series', combine: sum, defaults: [1000, 10000], listBottom: 163, totalsTop: 142, zeroIsFine: true,
		equation: [188, 36, 7, 'R<sub>T</sub> = R<sub>1</sub> + R<sub>2</sub> + … R<sub>n</sub>'],
	},
	'resistors-parallel': {
		...RESISTORS, layout: 'parallel', combine: inverseSum, defaults: [1000, 10000], listBottom: 183, totalsTop: 182,
		equation: [172, 60, 24, picture([0, 0, 168, 56], 'ResParallelEquation')],
	},
	'capacitors-series': {
		...CAPACITORS, layout: 'series', combine: inverseSum, defaults: [0.01, 0.22], listBottom: 203, totalsTop: 202,
		equation: [164, 56, 10, picture([0, 0, 160, 52], 'CapSeriesEquation')],
	},
	'capacitors-parallel': {
		...CAPACITORS, layout: 'parallel', combine: sum, defaults: [0.1, 0.22], listBottom: 183, totalsTop: 182,
		equation: [180, 32, 12, 'C<sub>T</sub> = C<sub>1</sub> + C<sub>2</sub> + … C<sub>n</sub>'],
	},
};

const ROW_HEIGHT = 80;
const SHORT_ROW_HEIGHT = 60;
const ENDS_HEIGHT = 30;		// Of the artwork above and below the rows when in series.

export function mount(container, { variant }) {
	const kind = VARIANTS[variant];
	const [equationWidth, equationHeight, equationBottom, equation] = kind.equation;
	const totalTop = kind.hasUnits ? 82 : 42;

	container.innerHTML = `
		<div class="parts ${kind.layout} ${kind.part.toLowerCase()}s" style="bottom: ${kind.listBottom / 10}rem">
			${kind.layout === 'series' ? `<img class="end" src="art/${kind.part}SeriesHeader.png" alt="">` : ''}
			<ol></ol>
			${kind.layout === 'series' ? `<img class="end" src="art/${kind.part}SeriesFooter.png" alt="">` : ''}
		</div>
		<div class="totals" style="height: ${kind.totalsTop / 10}rem">
			<button class="add" type="button"><img src="art/AddAdornment.png" alt="">Add ${kind.part}</button>
			${kind.hasUnits ? unitChoices(42) : ''}
			${box(kind.hasUnits ? [207, totalTop - 2, 103, 32] : [196, totalTop - 2, 114, 32], 'highlight pink')}
			${label([10, totalTop, 201, 29], 26, `Total ${kind.hasUnits ? 'Capacitance' : 'Resistance'}:`)}
			${label(kind.hasUnits ? [211, totalTop, 97, 29] : [201, totalTop, 106, 29], 26, '<output></output>')}
			${label([10, totalTop + 27, 300, 22], 20, '', 'soft standard')}
		</div>
		<div class="equation formula" style="width: ${equationWidth / 10}rem; height: ${equationHeight / 10}rem;
			bottom: ${equationBottom / 10}rem">${equation}</div>`;

	const scroller = container.querySelector('.parts');
	const list = container.querySelector('ol');
	const output = container.querySelector('output');
	const addButton = container.querySelector('.add');

	const store = localStore(`perfboard.${variant}`);
	const saved = store.load() ?? {};
	const isList = Array.isArray(saved.values) && saved.values.length >= 2 && saved.values.every((value) => value >= 0);
	let units = saved.units in CAPACITOR_UNITS ? saved.units : 'micro';
	const rows = (isList ? saved.values : kind.defaults).map(createRow);

	function createRow(value) {
		const element = document.createElement('li');
		element.innerHTML = `
			<img class="symbol" alt="">
			<span class="name" aria-hidden="true">${kind.symbol}<sub></sub></span>
			<input class="field" type="text" placeholder="${kind.quantity}" autocomplete="off" autocorrect="off"
				autocapitalize="characters" spellcheck="false" enterkeyhint="done">
			<button class="remove" type="button"><img src="art/CloseAdornment.png" alt=""></button>
			<span class="unit">Ω</span>`;
		const row = { element, value, input: element.querySelector('input'), removeButton: element.querySelector('.remove') };

		row.field = new TextField(row.input, (text) => {
			if (!rows.includes(row))
				return;
			if (text.trim() === '' && rows.length > 2) {
				remove(row);
				return;
			}
			row.value = kind.parse(text);
			showValue(row);
			update();
		}, kind.keys);
		row.input.addEventListener('input', () => {
			row.input.classList.toggle('illegal', !kind.zeroIsFine && row.input.value !== '' && kind.parse(row.input.value) === 0);
		});

		// Not to have what was typed in this field take effect first.
		row.removeButton.addEventListener('pointerdown', (event) => event.preventDefault());
		row.removeButton.addEventListener('click', (event) => {
			remove(row);
			if (event.detail === 0)
				addButton.focus();
		});

		showValue(row);
		list.append(element);
		return row;
	}

	function showValue(row) {
		row.field.show(kind.format(row.value));
		row.input.classList.toggle('illegal', !kind.zeroIsFine && row.value === 0);
	}

	function remove(row) {
		rows.splice(rows.indexOf(row), 1);
		row.element.remove();
		update();
	}

	/** Everything that depends on the values, their number or the units. */
	function update() {
		store.save(kind.hasUnits ? { values: rows.map((row) => row.value), units } : { values: rows.map((row) => row.value) });

		const { total, standard } = kind.describe(kind.combine(rows.map((row) => row.value)), units);
		output.textContent = total;
		shrinkToFit(output);
		container.querySelector('.standard').textContent = `nearest ${kind.series} value: ${standard}`;

		rows.forEach((row, index) => {
			const name = `${kind.part} ${index + 1}`;
			row.element.querySelector('sub').textContent = index + 1;
			row.input.setAttribute('aria-label', name);
			row.removeButton.setAttribute('aria-label', `Remove ${name}`);
			row.removeButton.hidden = rows.length <= 2;
			if (kind.hasUnits)
				row.element.querySelector('.unit').textContent = CAPACITOR_UNITS[units].symbol;
		});
		showChoice?.(units);
		arrange();
	}

	/** In series, use short rows if that is what it takes to have them fit. */
	function arrange() {
		const point = parseFloat(getComputedStyle(document.documentElement).fontSize) / 10;
		const room = scroller.clientHeight / point + 0.5;
		const isShort = kind.layout === 'series' && rows.length * ROW_HEIGHT + ENDS_HEIGHT > room;
		const height = isShort ? SHORT_ROW_HEIGHT : ROW_HEIGHT;
		const ends = kind.layout === 'series' ? ENDS_HEIGHT : 10;
		scroller.classList.toggle('short', isShort);
		scroller.classList.toggle('scrolls', rows.length * height + ends > room);

		rows.forEach((row, index) => {
			const name = kind.layout === 'series' ? `${kind.part}SymbolVertical${isShort ? 'Short' : ''}`
				: `Parallel${kind.part}${parallelPosition(index, rows.length)}`;
			row.element.querySelector('.symbol').src = `art/${name}.png`;
		});
	}

	addButton.addEventListener('click', () => {
		const row = createRow(rows.at(-1).value);
		rows.push(row);
		update();
		row.element.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
	});

	const showChoice = kind.hasUnits && setUpChoices(container, (choice) => {
		units = choice;
		update();
	});

	update();
	new ResizeObserver(arrange).observe(scroller);
}

/** Which part of the artwork to use, the terminals are halfway down. */
function parallelPosition(index, count) {
	if (index === 0)
		return 'Top';
	if (index === count - 1)
		return count === 2 ? 'PairBottom' : 'Bottom';
	if (count % 2 === 0 && index === count / 2)
		return 'EvenMiddle';
	if (count % 2 === 1 && index === (count - 1) / 2)
		return 'OddMiddle';
	return 'Middle';
}
