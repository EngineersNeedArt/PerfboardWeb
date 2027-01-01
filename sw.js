// The service worker, which keeps a copy of the whole site so that it works without a connection.
//
// VERSION and FILES are written by make-offline.js. Run that after any change to the site, or visitors keep the old copy.
// A new version is downloaded in the background, all of it or nothing, and is used from the next time Perfboard is opened.

// BEGIN GENERATED
const VERSION = 'db2df3a50a17';
const FILES = [
	'./',
	'manifest.webmanifest',
	'art/ASCIIItem.png',
	'art/AddAdornment.png',
	'art/BackButton.png',
	'art/BlueSwatch.png',
	'art/BracketLeft.png',
	'art/BracketRight.png',
	'art/CapSeriesEquation.png',
	'art/Capacitor.png',
	'art/CapacitorAdorn.png',
	'art/CapacitorCapacitanceItem.png',
	'art/CapacitorColor.png',
	'art/CapacitorSeriesFooter.png',
	'art/CapacitorSeriesHeader.png',
	'art/CapacitorSymbolVertical.png',
	'art/CapacitorSymbolVerticalShort.png',
	'art/CapacitorToleranceItem.png',
	'art/CloseAdornment.png',
	'art/CurrentScale.png',
	'art/CurrentScaleNarrow.png',
	'art/E12.png',
	'art/EquationAdorn.png',
	'art/EquationDivider1.png',
	'art/GoldBand.png',
	'art/GoldSwatch.png',
	'art/GreenSwatch.png',
	'art/InfoItem.png',
	'art/LEDAdorn.png',
	'art/LEDResistorItem.png',
	'art/LEDSide.png',
	'art/LEDSideColor.png',
	'art/LEDSmall.png',
	'art/LEDSmallColor.png',
	'art/LEDSymbol.png',
	'art/LEDTop.png',
	'art/LEDTopColor.png',
	'art/LEDVoltageItem.png',
	'art/MiscellaneousAdorn.png',
	'art/OhmsItem.png',
	'art/OrangeSwatch.png',
	'art/ParallelCapacitorBottom.png',
	'art/ParallelCapacitorEvenMiddle.png',
	'art/ParallelCapacitorMiddle.png',
	'art/ParallelCapacitorOddMiddle.png',
	'art/ParallelCapacitorPairBottom.png',
	'art/ParallelCapacitorTop.png',
	'art/ParallelItem.png',
	'art/ParallelResistorBottom.png',
	'art/ParallelResistorEvenMiddle.png',
	'art/ParallelResistorMiddle.png',
	'art/ParallelResistorOddMiddle.png',
	'art/ParallelResistorPairBottom.png',
	'art/ParallelResistorTop.png',
	'art/RedSwatch.png',
	'art/ResCodesItem.png',
	'art/ResParallelEquation.png',
	'art/Resistor1Band.png',
	'art/Resistor3Band.png',
	'art/Resistor4Band.png',
	'art/Resistor5Band.png',
	'art/ResistorAdorn.png',
	'art/ResistorColor.png',
	'art/ResistorScale.png',
	'art/ResistorScaleNarrow.png',
	'art/ResistorSeriesFooter.png',
	'art/ResistorSeriesHeader.png',
	'art/ResistorSymbolVertical.png',
	'art/ResistorSymbolVerticalShort.png',
	'art/Reticle.png',
	'art/ReticleNarrow.png',
	'art/SeriesItem.png',
	'art/SilverBand.png',
	'art/SilverSwatch.png',
	'art/StretchableHighlightPink.png',
	'art/StretchableHighlightYellow.png',
	'art/VoltageDivider.png',
	'art/VoltageDividerItem.png',
	'art/VoltageScale.png',
	'art/VoltageScaleNarrow.png',
	'art/YellowSwatch.png',
	'art/icon-192.png',
	'art/icon-512.png',
	'art/icon.png',
	'art/paper-home-bottom.webp',
	'art/paper-home-row.webp',
	'art/paper-home-top.webp',
	'art/paper-tool-bottom.webp',
	'art/paper-tool-row.webp',
	'art/paper-tool-top.webp',
	'art/perfboard.webp',
	'css/style.css',
	'fonts/caveat-brush.woff2',
	'js/app.js',
	'js/ascii-chart.js',
	'js/capacitor-code.js',
	'js/capacitor-codes.js',
	'js/capacitor-tolerance.js',
	'js/color-code-tool.js',
	'js/color-code.js',
	'js/combine-tool.js',
	'js/combine.js',
	'js/led-info.js',
	'js/led-resistor-model.js',
	'js/led-resistor.js',
	'js/led-voltage-drop.js',
	'js/number-keys.js',
	'js/number-text.js',
	'js/numbers.js',
	'js/ohms-law-model.js',
	'js/ohms-law.js',
	'js/sections.js',
	'js/slide-rule.js',
	'js/store.js',
	'js/units.js',
	'js/voltage-divider-model.js',
	'js/voltage-divider.js',
	'js/widgets.js',
];
// END GENERATED

const PREFIX = 'perfboard-';
const CACHE = PREFIX + VERSION;

// While developing, changes should show right away. Use http://127.0.0.1:8123/ to try what visitors get.
const isDevelopment = location.hostname === 'localhost';

addEventListener('install', (event) => {
	event.waitUntil((async () => {
		const cache = await caches.open(CACHE);
		// Past the browser's own cache, which may still have files of the previous version.
		await cache.addAll(FILES.map((file) => new Request(file, { cache: 'reload' })));
	})());
});

// From app.js, when Perfboard is opened.
addEventListener('message', (event) => {
	if (event.data === 'use now')
		skipWaiting();
});

addEventListener('activate', (event) => {
	event.waitUntil((async () => {
		for (const name of await caches.keys()) {
			if (name.startsWith(PREFIX) && name !== CACHE)
				await caches.delete(name);
		}
		await clients.claim();
	})());
});

addEventListener('fetch', (event) => {
	const { request } = event;
	if (request.method === 'GET' && new URL(request.url).origin === location.origin)
		event.respondWith(respond(request));
});

async function respond(request) {
	const cache = await caches.open(CACHE);
	const cached = () => cache.match(request, { ignoreSearch: true });
	if (isDevelopment) {
		try {
			return await fetch(request);
		} catch (error) {
			const response = await cached();
			if (response)
				return response;
			throw error;
		}
	}
	return await cached() ?? fetch(request);
}
