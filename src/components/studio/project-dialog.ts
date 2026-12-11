let opener: HTMLAnchorElement | undefined;
let activeDialog: HTMLDialogElement | undefined;

function showProject(dialog: HTMLDialogElement) {
	const previous = activeDialog;
	activeDialog = dialog;
	previous?.close();
	dialog.showModal();
	dialog.querySelector<HTMLElement>('.studio-dialog-scroll')!.scrollTop = 0;
}

document.querySelectorAll<HTMLDialogElement>('.studio-project-dialog').forEach(dialog => {
	if (typeof dialog.showModal !== 'function') return;
	let backdropPressed = false;

	dialog.addEventListener('pointerdown', event => {
		backdropPressed = event.target === dialog;
	});
	dialog.addEventListener('pointercancel', () => { backdropPressed = false; });
	dialog.addEventListener('click', event => {
		const element = event.target instanceof Element ? event.target : null;
		const button = element?.closest<HTMLButtonElement>('[data-studio-dialog-to]');
		if (button?.dataset.studioDialogTo) {
			const destination = document.getElementById(button.dataset.studioDialogTo);
			if (destination instanceof HTMLDialogElement) showProject(destination);
			return;
		}
		if (element?.closest('[data-studio-dialog-chapter]')) {
			// Chapter navigation moves focus to its destination.
			opener = undefined;
			dialog.close();
		} else if (backdropPressed && event.target === dialog) {
			dialog.close();
		}
		backdropPressed = false;
	});
	dialog.addEventListener('close', () => {
		if (activeDialog !== dialog) return;
		activeDialog = undefined;
		backdropPressed = false;
		opener?.focus({ preventScroll: true });
		opener = undefined;
	});

	document.querySelectorAll<HTMLAnchorElement>(`[data-studio-project="${dialog.id}"]`).forEach(link => {
		link.setAttribute('aria-haspopup', 'dialog');
		link.addEventListener('click', event => {
			if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
			event.preventDefault();
			opener = link;
			showProject(dialog);
		});
	});
});
