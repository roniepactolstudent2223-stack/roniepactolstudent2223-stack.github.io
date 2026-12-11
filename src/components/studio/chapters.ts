export const chapters = [
	{ id: 'intro', label: 'Intro', classicUrl: '/' },
	{ id: 'projects', label: 'Projects', classicUrl: '/projects/' },
	{ id: 'experience', label: 'Experience', classicUrl: '/experience/' },
	{ id: 'community', label: 'Community', classicUrl: '/community/' },
	{ id: 'certificates', label: 'Certificates', classicUrl: '/certificates/' },
	{ id: 'contact', label: 'Contact', classicUrl: '/#get-in-touch' },
] as const;

export function studioUrl(pathname: string, hash = '') {
	if (hash === '#get-in-touch') return '/studio/#contact';
	const section = pathname.split('/')[1];
	const chapter = chapters.find(({ id }) => id === section);
	if (chapter) return `/studio/#${chapter.id}`;
	if (hash === '#selected-work') return '/studio/#projects';
	return '/studio/';
}
