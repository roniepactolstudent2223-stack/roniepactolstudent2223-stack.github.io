const pointerTilt = matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');

document.querySelectorAll<HTMLElement>('[data-studio-tilt]').forEach(sheet => {
	sheet.addEventListener('pointermove', event => {
		if (!pointerTilt.matches || event.pointerType !== 'mouse') return;
		// Measure the stationary link so tilting the image cannot move the hit area.
		const { left, top, width, height } = sheet.getBoundingClientRect();
		if (!width || !height) return;
		const x = Math.max(-1, Math.min(1, (event.clientX - left) / width * 2 - 1));
		const y = Math.max(-1, Math.min(1, (event.clientY - top) / height * 2 - 1));
		sheet.style.setProperty('--paper-pointer-x', x.toFixed(3));
		sheet.style.setProperty('--paper-pointer-y', y.toFixed(3));
	});

	sheet.addEventListener('pointerleave', () => {
		sheet.style.removeProperty('--paper-pointer-x');
		sheet.style.removeProperty('--paper-pointer-y');
	});
});
