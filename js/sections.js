// The sections on the home screen and the tools within them. Order, names and artwork are those of the iOS app.
// A tool without "load" has not been ported.

export const SECTIONS = [
	{
		slug: 'resistors', name: 'Resistors', swatch: 'RedSwatch', adornment: 'ResistorAdorn', color: '#ff8080',
		tools: [
			{ slug: 'codes', title: 'Resistor Color Code', tab: 'Codes', icon: 'ResCodesItem' },
			{ slug: 'series', title: 'Resistors In Series', tab: 'Series', icon: 'SeriesItem' },
			{ slug: 'parallel', title: 'Resistors In Parallel', tab: 'Parallel', icon: 'ParallelItem' },
			{ slug: 'divider', title: 'Voltage Divider', tab: 'Divider', icon: 'VoltageDividerItem' },
		],
	},
	{
		slug: 'capacitors', name: 'Capacitors', swatch: 'OrangeSwatch', adornment: 'CapacitorAdorn', color: '#ffc080',
		tools: [
			{ slug: 'codes', title: 'Capacitor Codes', tab: 'Codes', icon: 'CapacitorCapacitanceItem' },
			{ slug: 'tolerance', title: 'Capacitor Tolerance', tab: 'Tolerance', icon: 'CapacitorToleranceItem' },
			{ slug: 'series', title: 'Capacitors In Series', tab: 'Series', icon: 'SeriesItem' },
			{ slug: 'parallel', title: 'Capacitors In Parallel', tab: 'Parallel', icon: 'ParallelItem' },
		],
	},
	{
		slug: 'leds', name: 'L.E.D.s', swatch: 'YellowSwatch', adornment: 'LEDAdorn', color: '#ffff80',
		tools: [
			{ slug: 'info', title: 'L.E.D. Info', tab: 'Info', icon: 'InfoItem' },
			{ slug: 'limit', title: 'L.E.D. Limit. Resistor', tab: 'Limit', icon: 'LEDResistorItem' },
			{ slug: 'voltage-drop', title: 'L.E.D. Voltage Drop', tab: 'Volt. Drop', icon: 'LEDVoltageItem' },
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
			{ slug: 'ascii', title: 'ASCII Chart', tab: 'ASCII', icon: 'ASCIIItem' },
		],
	},
];
