import { chapters } from './chapters';

const track = document.querySelector<HTMLElement>('.studio-track')!;
const panels = Array.from(track.querySelectorAll<HTMLElement>('.studio-panel'));
const controls = document.querySelector<HTMLElement>('[data-studio-controls]')!;
const previous = controls.querySelector<HTMLButtonElement>('[data-studio-prev]')!;
const next = controls.querySelector<HTMLButtonElement>('[data-studio-next]')!;
const status = controls.querySelector<HTMLElement>('[data-studio-status]')!;
const announcement = controls.querySelector<HTMLElement>('[data-studio-announcement]')!;
const chapterLinks = document.querySelectorAll<HTMLAnchorElement>('[data-studio-chapter]');
const chapterNav = document.querySelector<HTMLElement>('.studio-nav')!;
const chapterTrigger = document.querySelector<HTMLButtonElement>('.studio-chapter-trigger')!;
const currentChapterLabel = chapterTrigger.querySelector<HTMLElement>('[data-current-chapter]')!;
const dust = document.querySelector<HTMLElement>('.studio-dissolve-dust')!;
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const readingLayout = window.matchMedia('(max-width: 760px), (max-width: 1000px) and (max-height: 540px)');
const supportsScrollEnd = 'onscrollend' in track;

const last = panels.length - 1;
const clampIndex = (value: number) => Math.max(0, Math.min(last, value));
const indexFromHash = (hash: string) => chapters.findIndex(({ id }) => hash === `#${id}`);
const hashFor = (position: number) => `#${chapters[position].id}`;
const readingOffset = () => parseFloat(getComputedStyle(track).scrollPaddingTop) || 0;
const visibleIndex = () => {
	if (!readingLayout.matches) return clampIndex(Math.round(track.scrollLeft / Math.max(1, track.clientWidth)));
	if (track.scrollTop > 0 && track.scrollHeight - track.clientHeight - track.scrollTop < 2) return last;
	const readingLine = track.scrollTop + readingOffset() + Math.min(80, track.clientHeight * 0.12);
	return Math.max(0, panels.findLastIndex(panel => panel.offsetTop <= readingLine));
};
const formatNumber = (value: number) => String(value).padStart(2, '0');
const sceneLabel = (position: number) => `${formatNumber(position + 1)} / ${formatNumber(panels.length)} · ${chapters[position].label}`;

let current = -1;
let settled = -1;
let target: number | null = null;
let frame = 0;
let settleTimer = 0;
let trackWidth = track.clientWidth;
let activeReadingLayout = readingLayout.matches;
let wheelFrame = 0;
let wheelDirection = 0;
let wheelOrigin = 0;
let dustFrom: number | null = null;
let dustAnimation: Animation | undefined;

function updateControls(position: number) {
	previous.setAttribute('aria-disabled', String(position === 0));
	next.setAttribute('aria-disabled', String(position === last));
}

function updateProgress() {
	const isReading = readingLayout.matches;
	const extent = isReading ? track.scrollHeight - track.clientHeight : track.scrollWidth - track.clientWidth;
	const offset = isReading ? track.scrollTop : track.scrollLeft;
	const progress = extent > 0 ? Math.min(1, Math.max(0, offset / extent)) : 0;
	document.body.style.setProperty('--studio-progress', String((1 + progress * last) / panels.length));
}

function updateScene(position: number) {
	if (current === position) return;
	current = position;
	const chapter = chapters[position];
	document.body.dataset.scene = chapter.id;
	currentChapterLabel.textContent = chapter.label;
	status.textContent = sceneLabel(position);
	chapterLinks.forEach(link => {
		if (link.hash === hashFor(position)) link.setAttribute('aria-current', 'location');
		else link.removeAttribute('aria-current');
	});
	revealChapterLink();
}

function revealChapterLink() {
	if (chapterNav.scrollWidth <= chapterNav.clientWidth) return;
	const link = chapterLinks[current];
	if (!link) return;
	const rail = chapterNav.getBoundingClientRect();
	const item = link.getBoundingClientRect();
	if (item.left < rail.left) chapterNav.scrollLeft += item.left - rail.left;
	if (item.right > rail.right) chapterNav.scrollLeft += item.right - rail.right;
}

function animateDuringTravel() {
	if (readingLayout.matches || reducedMotion.matches || settled < 0 || dustFrom === settled) return;
	const distance = track.scrollLeft - panels[settled].offsetLeft;
	if (Math.abs(distance) < track.clientWidth * 0.045) return;
	dustFrom = settled;
	const opacity = getComputedStyle(dust).opacity;
	const travel = Math.sign(distance);
	dustAnimation?.cancel();
	dustAnimation = dust.animate([
		{ transform: `perspective(1100px) translateX(${travel * 3}%) rotateY(${travel * 8}deg)`, opacity },
		{ opacity: 0.44, offset: 0.2 },
		{ transform: `perspective(1100px) translateX(${travel * -3}%) translateZ(35px)`, opacity: 0 },
	], { duration: 440, easing: 'ease-out' });
}

function finishScroll() {
	if (syncReadingLayout()) return;
	if (wheelFrame) return;
	window.clearTimeout(settleTimer);
	const position = visibleIndex();
	if (settled !== position) {
		panels[settled]?.removeAttribute('data-entered');
		if (settled === 0) document.documentElement.removeAttribute('data-mode-entry');
		panels[position].style.setProperty('--studio-enter-turn', position < settled ? '-7deg' : '7deg');
		panels[position].setAttribute('data-entered', '');
		settled = position;
	}
	dustFrom = null;
	target = null;
	updateScene(position);
	updateControls(position);
	updateProgress();
	const label = sceneLabel(position);
	if (announcement.textContent !== label) announcement.textContent = label;
	if (indexFromHash(location.hash) !== position && (position !== 0 || indexFromHash(location.hash) !== -1)) {
		history.replaceState(null, '', hashFor(position));
	}
}

function moveTo(position: number, behavior: ScrollBehavior) {
	stopWheelTravel();
	target = position;
	window.clearTimeout(settleTimer);
	updateControls(position);
	if (readingLayout.matches) {
		const top = Math.max(0, panels[position].offsetTop - readingOffset());
		track.scrollTo({ top, left: 0, behavior });
		if (behavior === 'auto' || Math.abs(track.scrollTop - top) < 2) finishScroll();
		return;
	}
	if (Math.abs(track.scrollLeft - panels[position].offsetLeft) < 2 || behavior === 'auto') {
		track.scrollTo({ left: panels[position].offsetLeft, top: 0, behavior: 'auto' });
		finishScroll();
		return;
	}
	track.scrollTo({ left: panels[position].offsetLeft, behavior });
}

function stopWheelTravel() {
	if (!wheelFrame) return;
	cancelAnimationFrame(wheelFrame);
	wheelFrame = 0;
	delete track.dataset.wheelTravel;
}

function travelByWheel(position: number, origin: number, direction: number) {
	if (reducedMotion.matches) {
		moveTo(position, 'auto');
		return;
	}
	stopWheelTravel();
	window.clearTimeout(settleTimer);
	target = position;
	wheelOrigin = origin;
	wheelDirection = direction;
	updateControls(position);
	track.dataset.wheelTravel = '';
	const start = track.scrollLeft;
	const distance = panels[position].offsetLeft - start;
	const duration = Math.min(430, 190 + 240 * Math.abs(distance) / track.clientWidth);
	const started = performance.now();

	const advance = (now: number) => {
		const progress = Math.min(1, (now - started) / duration);
		track.scrollLeft = start + distance * (1 - (1 - progress) ** 3);
		if (progress < 1) {
			wheelFrame = requestAnimationFrame(advance);
		} else {
			wheelFrame = 0;
			delete track.dataset.wheelTravel;
			finishScroll();
		}
	};
	wheelFrame = requestAnimationFrame(advance);
}

function chooseChapter(position: number, focusChapter = false) {
	if (location.hash !== hashFor(position)) history.pushState(null, '', hashFor(position));
	if (focusChapter) panels[position].focus({ preventScroll: true });
	moveTo(position, reducedMotion.matches ? 'auto' : 'smooth');
}

function step(direction: number) {
	const base = target ?? visibleIndex();
	const position = clampIndex(base + direction);
	if (base !== position) chooseChapter(position);
}

function restoreChapter() {
	const position = indexFromHash(location.hash);
	moveTo(position === -1 ? 0 : position, 'auto');
}

controls.hidden = false;
chapterTrigger.hidden = false;
document.body.dataset.enhanced = '';
restoreChapter();
previous.addEventListener('click', () => step(-1));
next.addEventListener('click', () => step(1));

const chapterMenuOpen = () => chapterTrigger.getAttribute('aria-expanded') === 'true';
function setChapterMenu(open: boolean) {
	chapterTrigger.setAttribute('aria-expanded', String(open));
}
function syncReadingLayout() {
	if (activeReadingLayout === readingLayout.matches) return false;
	activeReadingLayout = readingLayout.matches;
	setChapterMenu(false);
	dustAnimation?.cancel();
	moveTo(Math.max(0, target ?? settled), 'auto');
	return true;
}
chapterTrigger.addEventListener('click', () => setChapterMenu(!chapterMenuOpen()));
document.addEventListener('keydown', event => {
	if (event.key !== 'Escape' || !chapterMenuOpen()) return;
	setChapterMenu(false);
	chapterTrigger.focus();
});

document.addEventListener('click', (event) => {
	if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
	if (!(event.target instanceof Element)) return;
	if (chapterMenuOpen() && !chapterTrigger.contains(event.target) && !chapterNav.contains(event.target)) setChapterMenu(false);
	const link = event.target.closest<HTMLAnchorElement>('a[href^="#"]');
	if (link?.hash === '#studio-track') {
		event.preventDefault();
		track.focus({ preventScroll: true });
		return;
	}
	const position = indexFromHash(link?.hash ?? '');
	if (position === -1) return;
	event.preventDefault();
	setChapterMenu(false);
	chooseChapter(position, true);
});

new ResizeObserver(revealChapterLink).observe(chapterNav);

track.addEventListener('keydown', (event) => {
	if (readingLayout.matches || event.target !== track || event.altKey || event.ctrlKey || event.metaKey) return;
	const actions = {
		ArrowLeft: () => step(-1),
		ArrowRight: () => step(1),
		PageUp: () => step(-1),
		PageDown: () => step(1),
		Home: () => chooseChapter(0),
		End: () => chooseChapter(last),
	};
	const action = actions[event.key as keyof typeof actions];
	if (!action) return;
	event.preventDefault();
	action();
});

track.addEventListener('wheel', (event) => {
	if (readingLayout.matches || event.ctrlKey || event.shiftKey || !event.deltaY || Math.abs(event.deltaX) >= Math.abs(event.deltaY)) return;
	if (!event.cancelable || (event.target instanceof Element && event.target.closest('textarea, select, .studio-dialog'))) return;

	const direction = Math.sign(event.deltaY);
	if (wheelFrame) {
		event.preventDefault();
		if (direction !== wheelDirection && target !== null) travelByWheel(wheelOrigin, target, direction);
		return;
	}

	const origin = target ?? visibleIndex();
	const destination = clampIndex(origin + direction);
	if (origin === destination) return;
	const panel = panels[origin];
	const room = direction > 0 ? panel.scrollHeight - panel.clientHeight - panel.scrollTop : panel.scrollTop;
	if (room > 2) return;
	event.preventDefault();
	travelByWheel(destination, origin, direction);
}, { passive: false });

track.addEventListener('scroll', () => {
	if (syncReadingLayout()) return;
	if (!frame) {
		frame = requestAnimationFrame(() => {
			frame = 0;
			if (syncReadingLayout()) return;
			animateDuringTravel();
			const position = visibleIndex();
			updateScene(position);
			updateControls(target ?? position);
			updateProgress();
		});
	}
	if (!supportsScrollEnd) {
		window.clearTimeout(settleTimer);
		settleTimer = window.setTimeout(finishScroll, 140);
	}
}, { passive: true });
if (supportsScrollEnd) track.addEventListener('scrollend', finishScroll);

window.addEventListener('popstate', restoreChapter);
window.addEventListener('pageshow', (event) => { if (event.persisted) restoreChapter(); });
readingLayout.addEventListener('change', syncReadingLayout);
reducedMotion.addEventListener('change', () => {
	if (!reducedMotion.matches) return;
	dustAnimation?.cancel();
	if (target !== null) moveTo(target, 'auto');
});

new ResizeObserver(() => {
	if (syncReadingLayout()) return;
	if (trackWidth === track.clientWidth) return;
	trackWidth = track.clientWidth;
	if (!readingLayout.matches) moveTo(target ?? settled, 'auto');
}).observe(track);
