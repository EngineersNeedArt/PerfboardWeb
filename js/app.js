// Shows the home screen or a tool, depending on the address: "#/" or "#/equations/ohms-law".

import { SECTIONS } from './sections.js';
import { shrinkToFit } from './widgets.js';

const sheet = document.getElementById('sheet');

function homeScreen() {
	const items = SECTIONS.map((section, index) => `
		<li style="top: ${4 + index * 6}rem">
			<a href="#/${section.slug}">
				<img class="swatch" src="art/${section.swatch}.png" alt="">
				<img class="adornment" src="art/${section.adornment}.png" alt="">
				<span>${section.name}</span>
			</a>
		</li>`);
	return `
		<h1 class="visually-hidden">Perfboard</h1>
		<nav class="home-items"><ul>${items.join('')}</ul></nav>
		<footer class="home-footer"><span>©2011-2015 John Calhoun</span><span>web preview</span></footer>`;
}

function toolScreen(section, tool) {
	const tabs = section.tools.map((other) => `
		<a href="#/${section.slug}/${other.slug}" ${other === tool ? 'aria-current="page"' : ''}>
			<img src="art/${other.icon}.png" alt=""><span>${other.tab}</span>
		</a>`);
	return `
		<header class="tool-header" style="--section-color: ${section.color}">
			<a href="#/" aria-label="Home"><img src="art/BackButton.png" alt=""></a>
			<h1>${tool.title}</h1>
		</header>
		<section class="tool" aria-label="${tool.title}"></section>
		<nav class="tabs" aria-label="${section.name}">${tabs.join('')}</nav>`;
}

async function show() {
	const [sectionSlug, toolSlug] = location.hash.replace(/^#\/?/, '').split('/');
	const section = SECTIONS.find((s) => s.slug === sectionSlug);
	const tool = section?.tools.find((t) => t.slug === toolSlug) ?? section?.tools[0];

	document.body.dataset.screen = tool ? 'tool' : 'home';
	document.title = tool ? `${tool.title} – Perfboard` : 'Perfboard';
	sheet.innerHTML = tool ? toolScreen(section, tool) : homeScreen();
	scrollTo(0, 0);
	if (!tool)
		return;

	shrinkToFit(sheet.querySelector('.tool-header h1'));
	const container = sheet.querySelector('.tool');
	(await tool.load()).mount(container, tool);
}

addEventListener('hashchange', show);
show();

// Keeps a copy for use without a connection, see sw.js. Browsers only allow this over https, or on this computer.
async function keepOfflineCopy() {
	const { serviceWorker } = navigator;
	// A newer version takes over all open pages at once, as files of two versions may not go together. Values are saved.
	if (serviceWorker.controller)
		serviceWorker.addEventListener('controllerchange', () => location.reload(), { once: true });

	// One that was downloaded earlier is used now, while nothing has been typed yet. One found just now waits its turn.
	const earlier = await serviceWorker.getRegistration();
	earlier?.waiting?.postMessage('use now');
	await serviceWorker.register('sw.js');
}

if (navigator.serviceWorker)
	keepOfflineCopy().catch((error) => console.warn('No offline copy:', error));
