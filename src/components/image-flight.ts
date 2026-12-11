function positionFlight(dialog: HTMLDialogElement, bounds: DOMRect, src: string) {
	const flight = new Image();
	flight.src = src;
	flight.className = 'portfolio-image-flight';
	flight.setAttribute('aria-hidden', 'true');
	Object.assign(flight.style, {
		left: `${bounds.left}px`, top: `${bounds.top}px`,
		width: `${bounds.width}px`, height: `${bounds.height}px`,
	});
	dialog.append(flight);
	return flight;
}

function centerOffset(from: DOMRect, to: DOMRect) {
	return {
		x: to.left + to.width / 2 - (from.left + from.width / 2),
		y: to.top + to.height / 2 - (from.top + from.height / 2),
	};
}

function flightTransform(x: number, y: number, yaw: number, pitch: number, scaleX: number, scaleY: number) {
	return `translate(${x}px, ${y}px) perspective(1200px) rotateY(${yaw}deg) rotateX(${pitch}deg) scale(${scaleX}, ${scaleY})`;
}

export function flyPortfolioImage(dialog: HTMLDialogElement, image: HTMLImageElement, origin: DOMRect, duration: number, bitmap = image.currentSrc || image.src) {
	const target = image.getBoundingClientRect();
	if (!origin.width || !origin.height || !target.width || !target.height || typeof image.animate !== 'function') return;

	const flight = positionFlight(dialog, target, bitmap);

	const { x, y } = centerOffset(target, origin);
	const scaleX = origin.width / target.width;
	const scaleY = origin.height / target.height;
	const depth = Math.min(1, innerWidth / 900);
	const turn = Math.max(-16, Math.min(16, x / 14)) * depth;
	const hideImage = image.animate([{ opacity: 0 }, { opacity: 0 }], { duration, fill: 'both' });
	const travel = flight.animate([
		{ transform: flightTransform(x, y, 0, 0, scaleX, scaleY), easing: 'cubic-bezier(0.32, 0, 0.5, 1)' },
		{ transform: flightTransform(x * 0.28, y * 0.28 - 24 * depth, turn, 9 * depth, scaleX * 0.24 + 0.76, scaleY * 0.24 + 0.76), offset: 0.51, easing: 'ease-out' },
		{ transform: flightTransform(0, -10 * depth, turn / 4, 3 * depth, 1.015, 1.015), offset: 0.79, easing: 'ease-out' },
		{ transform: flightTransform(0, 0, 0, 0, 1, 1) },
	], { duration, fill: 'both' });
	const settle = () => {
		image.removeEventListener('load', settle);
		image.removeEventListener('error', settle);
		travel.cancel();
		hideImage.cancel();
		flight.remove();
	};
	travel.onfinish = () => {
		if (image.complete) {
			settle();
			return;
		}
		image.addEventListener('load', settle, { once: true });
		image.addEventListener('error', settle, { once: true });
	};
	return { element: flight, settle };
}

export function returnPortfolioImages(
	dialog: HTMLDialogElement,
	pairs: { source: HTMLImageElement; target: HTMLImageElement; flight?: ReturnType<typeof flyPortfolioImage>; landing?: HTMLElement }[],
	scroller: Element | null = null,
) {
	if (dialog.hasAttribute('data-returning')) return;
	const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
	if (reducedMotion.matches || typeof dialog.animate !== 'function') {
		dialog.close();
		return;
	}

	dialog.dataset.returning = '';
	const visibleArea = scroller?.getBoundingClientRect();
	const returning = pairs.flatMap(({ source, target, flight, landing }) => {
		const movingImage = flight?.element.isConnected ? flight.element : target;
		const start = movingImage.getBoundingClientRect();
		const end = (landing ?? source).getBoundingClientRect();
		flight?.settle();
		const visible = !visibleArea || movingImage !== target || (start.bottom > visibleArea.top && start.top < visibleArea.bottom);
		if (!visible || !start.width || !start.height || !end.width || !end.height || end.bottom < 0 || end.top > innerHeight || end.right < 0 || end.left > innerWidth) return [];

		const image = positionFlight(dialog, start, movingImage.currentSrc || movingImage.src);
		const { x, y } = centerOffset(start, end);
		const scaleX = end.width / start.width;
		const scaleY = end.height / start.height;
		const depth = Math.min(1, innerWidth / 900);
		const turn = Math.max(-11, Math.min(11, x / 16)) * depth;
		source.dataset.lifted = '';
		const motion = image.animate([
			{ transform: flightTransform(0, 0, 0, 0, 1, 1) },
			{ transform: flightTransform(x * 0.55, y * 0.55 - 12 * depth, turn, 7 * depth, (1 + scaleX) / 2, (1 + scaleY) / 2), offset: 0.55 },
			{ transform: flightTransform(x, y, 0, 0, scaleX, scaleY) },
		], { duration: 610, easing: 'cubic-bezier(0.36, 0.05, 0.23, 1)', fill: 'both' });
		return [{ image, motion, source }];
	});
	dialog.toggleAttribute('data-returning-images', returning.length > 0);

	const finish = () => {
		window.removeEventListener('resize', finish);
		dialog.removeEventListener('close', finish);
		reducedMotion.removeEventListener('change', finish);
		if (dialog.open) dialog.close();
		returning.forEach(({ image, motion, source }) => {
			motion.cancel();
			image.remove();
			delete source.dataset.lifted;
		});
		delete dialog.dataset.returning;
		dialog.removeAttribute('data-returning-images');
	};
	window.addEventListener('resize', finish, { once: true });
	dialog.addEventListener('close', finish, { once: true });
	reducedMotion.addEventListener('change', finish, { once: true });
	if (returning.length) Promise.all(returning.map(({ motion }) => motion.finished)).then(finish, () => {});
	else dialog.animate([{ opacity: 1 }, { opacity: 0 }], 230).finished.then(finish, () => {});
}
