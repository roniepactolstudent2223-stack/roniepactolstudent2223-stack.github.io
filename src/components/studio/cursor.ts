const cursor = document.querySelector<HTMLElement>('[data-studio-cursor]')!;
const canAnimate = window.matchMedia('(any-pointer: fine) and (prefers-reduced-motion: no-preference)');
let frame = 0;
let x = 0;
let y = 0;
let targetX = 0;
let targetY = 0;

function draw() {
	x += (targetX - x) * 0.27;
	y += (targetY - y) * 0.27;
	cursor.style.transform = `translate3d(${x}px, ${y}px, 0)`;
	frame = Math.abs(targetX - x) + Math.abs(targetY - y) > 0.4 ? requestAnimationFrame(draw) : 0;
}

function hide() {
	cancelAnimationFrame(frame);
	frame = 0;
	cursor.removeAttribute('data-visible');
	cursor.removeAttribute('data-pressed');
}

window.addEventListener('pointermove', (event) => {
	if (!canAnimate.matches || event.pointerType !== 'mouse') {
		hide();
		return;
	}

	targetX = event.clientX;
	targetY = event.clientY;
	if (!cursor.hasAttribute('data-visible')) {
		x = targetX;
		y = targetY;
		cursor.setAttribute('data-visible', '');
	}
	const target = event.target instanceof Element ? event.target : null;
	cursor.toggleAttribute('data-interactive', Boolean(target?.closest('a[href], button:not([aria-disabled="true"]), summary')));
	if (!frame) frame = requestAnimationFrame(draw);
}, { passive: true });

window.addEventListener('pointerdown', (event) => {
	if (event.pointerType === 'mouse' && cursor.hasAttribute('data-visible')) cursor.setAttribute('data-pressed', '');
});
window.addEventListener('pointerup', () => cursor.removeAttribute('data-pressed'));
window.addEventListener('pointercancel', hide);
window.addEventListener('blur', hide);
window.addEventListener('scroll', () => cursor.removeAttribute('data-interactive'), { capture: true, passive: true });
document.documentElement.addEventListener('pointerleave', hide);
canAnimate.addEventListener('change', hide);
