// ASCII Chart: four pages of 32 characters that scroll.

const CONTROL_NAMES = `NUL SOH STX ETX EOT ENQ ACK BEL BSL TAB LF VT FF CR SO SI
	DLE DC1 DC2 DC3 DC4 NAK SYN ETB CAN EM SUB ESC FS GS RS US`.split(/\s+/);

function characterName(code) {
	if (code < 0x20)
		return `&lt;${CONTROL_NAMES[code]}&gt;`;
	if (code === 0x20)
		return '&lt;SP&gt;';
	if (code === 0x7f)
		return '&lt;DEL&gt;';
	return `&#${code};`;
}

function column(start) {
	const rows = Array.from({ length: 16 }, (_, index) => {
		const code = start + index;
		return `<tr><td>0x${code.toString(16).toUpperCase().padStart(2, '0')}</td><td>${characterName(code)}</td></tr>`;
	});
	return `<table><thead><tr><th>Hex</th><th>Char</th></tr></thead><tbody>${rows.join('')}</tbody></table>`;
}

export function mount(container) {
	const pages = [0x00, 0x20, 0x40, 0x60].map((start) => `<div class="page">${column(start)}${column(start + 0x10)}</div>`);
	container.innerHTML = `
		<div class="ascii" tabindex="0" role="region" aria-label="Characters">${pages.join('')}</div>
		<div class="scroll-hint" aria-hidden="true">Scrolls</div>`;
}
