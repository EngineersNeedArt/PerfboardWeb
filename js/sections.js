// The sections on the home screen and the tools within them. Order, names and artwork are those of the iOS app.

export const SECTIONS = [
	{
		slug: 'resistors', name: 'Resistors', swatch: 'RedSwatch', adornment: 'ResistorAdorn', color: '#ff8080',
		tools: [
			{ slug: 'codes', title: 'Resistor Color Code', tab: 'Codes', icon: 'ResCodesItem',
				load: () => import('./color-code-tool.js') },
			{ slug: 'series', title: 'Resistors In Series', tab: 'Series', icon: 'SeriesItem',
				variant: 'resistors-series', load: () => import('./combine-tool.js') },
			{ slug: 'parallel', title: 'Resistors In Parallel', tab: 'Parallel', icon: 'ParallelItem',
				variant: 'resistors-parallel', load: () => import('./combine-tool.js') },
			{ slug: 'divider', title: 'Voltage Divider', tab: 'Divider', icon: 'VoltageDividerItem',
				load: () => import('./voltage-divider.js') },
		],
	},
	{
		slug: 'capacitors', name: 'Capacitors', swatch: 'OrangeSwatch', adornment: 'CapacitorAdorn', color: '#ffc080',
		tools: [
			{ slug: 'codes', title: 'Capacitor Codes', tab: 'Codes', icon: 'CapacitorCapacitanceItem',
				load: () => import('./capacitor-codes.js') },
			{ slug: 'tolerance', title: 'Capacitor Tolerance', tab: 'Tolerance', icon: 'CapacitorToleranceItem',
				load: () => import('./capacitor-tolerance.js') },
			{ slug: 'series', title: 'Capacitors In Series', tab: 'Series', icon: 'SeriesItem',
				variant: 'capacitors-series', load: () => import('./combine-tool.js') },
			{ slug: 'parallel', title: 'Capacitors In Parallel', tab: 'Parallel', icon: 'ParallelItem',
				variant: 'capacitors-parallel', load: () => import('./combine-tool.js') },
		],
	},
	{
		slug: 'leds', name: 'L.E.D.s', swatch: 'YellowSwatch', adornment: 'LEDAdorn', color: '#ffff80',
		tools: [
			{ slug: 'info', title: 'L.E.D. Info', tab: 'Info', icon: 'InfoItem',
				load: () => import('./led-info.js') },
			{ slug: 'limit', title: 'L.E.D. Limit. Resistor', tab: 'Limit', icon: 'LEDResistorItem',
				load: () => import('./led-resistor.js') },
			{ slug: 'voltage-drop', title: 'L.E.D. Voltage Drop', tab: 'Volt. Drop', icon: 'LEDVoltageItem',
				load: () => import('./led-voltage-drop.js') },
		],
	},
	{
		slug: 'equations', name: 'Equations', swatch: 'GreenSwatch', adornment: 'EquationAdorn', color: '#80ff80',
		tools: [
			{ slug: 'ohms-law', title: "Ohm's Law", tab: "Ohm's", icon: 'OhmsItem', load: () => import('./ohms-law.js') },
		],
	},
	{
		slug: 'miscellaneous', name: 'Miscellaneous', swatch: 'BlueSwatch', adornment: 'MiscellaneousAdorn', color: '#8080ff',
		tools: [
			{ slug: 'ascii', title: 'ASCII Chart', tab: 'ASCII', icon: 'ASCIIItem',
				load: () => import('./ascii-chart.js') },
		],
	},
];
