import { flyPortfolioImage, returnPortfolioImages } from '../image-flight';

let opener: HTMLAnchorElement | undefined;
let activeDialog: HTMLDialogElement | undefined;
let activeFlights: { source: HTMLImageElement; target: HTMLImageElement; flight?: ReturnType<typeof flyPortfolioImage> }[] = [];

function gallerySources(link: HTMLAnchorElement) {
	return (link.closest('.studio-role, .studio-event') ?? link).querySelectorAll<HTMLImageElement>('[data-detail-origin]');
}

function animateDetail(dialog: HTMLDialogElement, origins: { source: HTMLImageElement; bounds: DOMRect }[]) {
	const details = dialog.querySelector<HTMLElement>('.studio-dialog-heading');
	const targets = dialog.querySelectorAll<HTMLImageElement>('[data-detail-image]');
	const duration = 960;
	const flights = origins.flatMap(({ source, bounds }, index) => {
		const target = targets[index];
		if (!target || !source.naturalWidth) return [];
		const flight = flyPortfolioImage(dialog, target, bounds, duration, source.currentSrc || source.src);
		if (!flight) return [];
		source.dataset.lifted = '';
		return [{ source, target, flight }];
	});
	if (!flights.length) return;
	activeFlights = flights;

	const settle = () => flights.forEach(({ flight }) => flight.settle());
	const reveal = details?.animate([
		{ opacity: 0, translate: '0 0.5rem' },
		{ opacity: 1, translate: '0 0' },
	], { delay: duration * 0.78, duration: 530, easing: 'ease-out', fill: 'backwards' });
	const showDetailsNow = () => reveal?.cancel();
	const scroller = dialog.querySelector('.studio-dialog-scroll');
	details?.addEventListener('focusin', showDetailsNow, { once: true });
	scroller?.addEventListener('scroll', settle, { once: true });
	window.addEventListener('resize', settle, { once: true });
	dialog.addEventListener('close', () => {
		settle();
		showDetailsNow();
		window.removeEventListener('resize', settle);
		scroller?.removeEventListener('scroll', settle);
		details?.removeEventListener('focusin', showDetailsNow);
		flights.forEach(({ source }) => { delete source.dataset.lifted; });
	}, { once: true });
}

function showDetails(dialog: HTMLDialogElement) {
	const previous = activeDialog;
	activeDialog = dialog;
	activeFlights = [];
	previous?.close();
	dialog.showModal();
	dialog.querySelector<HTMLElement>('.studio-dialog-scroll')!.scrollTop = 0;
}

document.querySelectorAll<HTMLDialogElement>('.studio-dialog').forEach(dialog => {
	if (typeof dialog.showModal !== 'function') return;
	let backdropPressed = false;
	const requestClose = () => {
		const link = document.querySelector<HTMLAnchorElement>(`[data-studio-detail="${dialog.id}"]`);
		const targets = dialog.querySelectorAll<HTMLImageElement>('[data-detail-image]');
		const pairs = activeFlights.length || !link ? activeFlights :
			Array.from(gallerySources(link)).flatMap((source, index) => targets[index] ? [{ source, target: targets[index] }] : []);
		returnPortfolioImages(dialog, pairs, dialog.querySelector('.studio-dialog-scroll'));
	};
	dialog.addEventListener('submit', event => {
		if (!(event.target instanceof HTMLFormElement) || event.target.method !== 'dialog') return;
		event.preventDefault();
		requestClose();
	});
	dialog.addEventListener('cancel', event => {
		event.preventDefault();
		requestClose();
	});
	dialog.addEventListener('keydown', event => {
		if (event.key !== 'Escape' || event.defaultPrevented) return;
		event.preventDefault();
		if (!event.repeat) requestClose();
	});

	dialog.addEventListener('pointerdown', event => {
		backdropPressed = event.target === dialog;
	});
	dialog.addEventListener('pointercancel', () => { backdropPressed = false; });
	dialog.addEventListener('click', event => {
		if (dialog.hasAttribute('data-returning')) return;
		const element = event.target instanceof Element ? event.target : null;
		const button = element?.closest<HTMLButtonElement>('[data-studio-dialog-to]');
		if (button?.dataset.studioDialogTo) {
			const destination = document.getElementById(button.dataset.studioDialogTo);
			if (destination instanceof HTMLDialogElement) showDetails(destination);
			return;
		}
		if (element?.closest('[data-studio-dialog-chapter]')) {
			// Chapter navigation moves focus to its destination.
			opener = undefined;
			dialog.close();
		} else if (backdropPressed && event.target === dialog) {
			requestClose();
		}
		backdropPressed = false;
	});
	dialog.addEventListener('close', () => {
		if (activeDialog !== dialog) return;
		activeDialog = undefined;
		activeFlights = [];
		backdropPressed = false;
		opener?.focus({ preventScroll: true });
		opener = undefined;
	});

	document.querySelectorAll<HTMLAnchorElement>(`[data-studio-detail="${dialog.id}"]`).forEach(link => {
		link.setAttribute('aria-haspopup', 'dialog');
		link.addEventListener('click', event => {
			if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
			event.preventDefault();
			opener = link;
			const origins = matchMedia('(prefers-reduced-motion: reduce)').matches ? [] :
				Array.from(gallerySources(link), source => ({
					source, bounds: source.getBoundingClientRect(),
				}));
			showDetails(dialog);
			if (origins.length) animateDetail(dialog, origins);
		});
	});
});
