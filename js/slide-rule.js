// A logarithmic scale that slides beneath a fixed reticle, like the UIScrollViews in the iOS app.
// Drag it, flick it, scroll it sideways, or use the arrow keys. Positions are in points, as in the artwork.

const SHEET_WIDTH = 320;		// Points across.
const RETICLE_X = 160;
const SCALE_START = 10;			// Where a scale's first mark is in its artwork.
const GLIDE_TIME = 500;			// Milliseconds for a flick to lose most of its speed. That of UIScrollView.
const GLIDE_STOP = 0.02;		// Points per millisecond.
const GLIDE_MAXIMUM = 2;

export class SlideRule {
	/** onSlide(position) is only called for the user's own sliding. Without it the rule just displays. */
	constructor(element, onSlide = null) {
		this.element = element;
		this.onSlide = onSlide;
		this.position = 0;
		this.length = 0;
		this.scale = element.querySelector('.scale');
		if (onSlide)
			this.#listen();
	}

	setScale({ art, artWidth, length }, narrow = false) {
		this.stop();
		this.length = length;
		this.scale.src = `art/${art}${narrow ? 'Narrow' : ''}.png`;
		this.scale.style.width = `${artWidth / 10}rem`;
	}

	/** Darkens the reticle when pinned, the value is then beyond the end of the scale. */
	show({ position, pinned }, text = null) {
		this.stop();
		this.element.classList.toggle('pinned', pinned);
		this.#place(position);
		this.describe(text);
	}

	describe(text) {
		if (!this.onSlide)
			return;
		this.element.setAttribute('aria-valuemax', this.length);
		this.element.setAttribute('aria-valuenow', Math.round(this.position));
		this.element.setAttribute('aria-valuetext', text);
	}

	stop() {
		cancelAnimationFrame(this.frame);
	}

	#place(position) {
		this.position = position;
		this.scale.style.transform = `translateX(${(RETICLE_X - SCALE_START - position) / 10}rem)`;
	}

	/** Returns whether there was any room left to slide. */
	#slideTo(position) {
		const was = this.position;
		this.#place(Math.min(Math.max(position, 0), this.length));
		if (Math.round(this.position) !== Math.round(was)) {
			this.element.classList.remove('pinned');
			this.onSlide(this.position);
		}
		return this.position !== was;
	}

	#glide(velocity) {
		let last = performance.now();
		const step = (now) => {
			const elapsed = Math.max(now - last, 0);
			last = now;
			const moved = this.#slideTo(this.position + velocity * elapsed);
			velocity *= Math.exp(-elapsed / GLIDE_TIME);
			if ((moved || elapsed === 0) && Math.abs(velocity) > GLIDE_STOP)
				this.frame = requestAnimationFrame(step);
		};
		this.frame = requestAnimationFrame(step);
	}

	#listen() {
		const { element } = this;
		let drag = null;

		element.addEventListener('pointerdown', (event) => {
			if (event.button !== 0 || drag)
				return;
			// Have whatever is being typed take effect first, as that may move the rule.
			if (document.activeElement !== element)
				document.activeElement?.blur();
			this.stop();
			element.setPointerCapture(event.pointerId);
			drag = {
				id: event.pointerId,
				x: event.clientX,
				position: this.position,
				pointsPerPixel: SHEET_WIDTH / element.getBoundingClientRect().width,
				recent: [{ time: event.timeStamp, x: event.clientX }],
			};
		});

		element.addEventListener('pointermove', (event) => {
			if (event.pointerId !== drag?.id)
				return;
			drag.recent.push({ time: event.timeStamp, x: event.clientX });
			drag.recent = drag.recent.filter((sample) => event.timeStamp - sample.time < 100);
			this.#slideTo(drag.position - (event.clientX - drag.x) * drag.pointsPerPixel);
		});

		element.addEventListener('pointerup', (event) => {
			if (event.pointerId !== drag?.id)
				return;
			const first = drag.recent.find((sample) => event.timeStamp - sample.time < 100);
			const elapsed = first ? event.timeStamp - first.time : 0;
			const velocity = elapsed > 0 ? -(event.clientX - first.x) * drag.pointsPerPixel / elapsed : 0;
			drag = null;
			if (Math.abs(velocity) > GLIDE_STOP && !matchMedia('(prefers-reduced-motion: reduce)').matches)
				this.#glide(Math.min(Math.max(velocity, -GLIDE_MAXIMUM), GLIDE_MAXIMUM));
		});

		element.addEventListener('pointercancel', () => { drag = null; });

		element.addEventListener('wheel', (event) => {
			// Leave vertical scrolling to the page.
			if (Math.abs(event.deltaX) <= Math.abs(event.deltaY))
				return;
			event.preventDefault();
			this.stop();
			this.#slideTo(this.position + event.deltaX * SHEET_WIDTH / element.getBoundingClientRect().width);
		}, { passive: false });

		element.addEventListener('keydown', (event) => {
			const target = {
				ArrowLeft: this.position - 1, ArrowDown: this.position - 1,
				ArrowRight: this.position + 1, ArrowUp: this.position + 1,
				PageDown: this.position - 50, PageUp: this.position + 50,
				Home: 0, End: this.length,
			}[event.key];
			if (target === undefined || event.altKey || event.ctrlKey || event.metaKey)
				return;
			event.preventDefault();
			this.stop();
			this.#slideTo(target);
		});
	}
}
