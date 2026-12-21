export interface WrittenProject {
	slug: string;
	title: string;
	organization: string;
	kind: string;
	stack: string[];
	summary: string;
	outcome: string;
	decision?: { title: string; description: string };
	note?: string;
	experienceUrl?: string;
	features: { title: string; description: string }[];
	flow?: { title: string; detail: string }[];
	screenshots?: { src: string; width: number; height: number; title: string; alt: string; caption: string }[];
}

export const writtenProjects: WrittenProject[] = [
	{
		slug: 'treasury-collection-deposit',
		title: 'Treasury Collection & Deposit Report Enhancement',
		organization: 'Wilcon Depot Inc.',
		kind: 'Work contribution',
		stack: ['Laravel 7', 'Vue.js 2', 'PHP', 'MySQL'],
		summary: 'Enhanced Treasury reports with transaction drill-downs, multi-branch filtering, and PDF and Excel exports.',
		outcome: 'Made payment details and report exports easier to inspect across branches.',
		decision: {
			title: 'Keep the report summary and add drill-downs',
			description: 'I made the amounts in the existing report clickable so Treasury staff could start with branch totals and inspect individual payments when needed. In the detail view, unpaid checks and cash transactions are distinguished so the two can be reviewed separately.',
		},
		experienceUrl: '/experience/#wilcon-depot',
		features: [
			{ title: 'Interactive transaction breakdown', description: 'Made report amounts clickable so users can inspect detailed check payments and clearly distinguish unpaid checks from cash transactions.' },
			{ title: 'Multi-branch filtering', description: 'Aligned payment dates and statuses, added branch columns, and updated filters to load all branches automatically when no specific branch is selected.' },
			{ title: 'One-click report exports', description: 'Added PDF and Excel download options for both summary tables and detailed payment breakdowns.' },
		],
		flow: [
			{ title: 'Branch filter', detail: 'Loads every branch when no branch is selected.' },
			{ title: 'Clickable totals', detail: 'Each amount in the branch summary opens the payments behind it.' },
			{ title: 'Payment breakdown', detail: 'Unpaid checks and cash transactions are listed separately.' },
			{ title: 'PDF & Excel export', detail: 'Downloads for both the summary and the payment details.' },
		],
		screenshots: [
			{
				src: '/images/projects/wilcon/treasury-collection-workstation.webp',
				width: 1200,
				height: 1600,
				title: 'Treasury report development',
				alt: 'Laptop with a code editor open at a Wilcon Depot workstation.',
				caption: 'At my Wilcon workstation, where I worked on transaction drill-downs, branch filters, and PDF and Excel exports for the Treasury report.',
			},
		],
	},
	{
		slug: 'closing-process-automation',
		title: 'Closing Process Automation',
		organization: 'Wilcon Depot Inc.',
		kind: 'Work contribution · Accounting & dashboard modules',
		stack: ['Laravel 7', 'Vue.js 2', 'PHP', 'MySQL'],
		summary: 'Automated account synchronization, validated accounting entries, and connected approvals with posting and a live closing dashboard.',
		outcome: 'Connected synchronization, validation, approval, and posting in one closing workflow.',
		decision: {
			title: 'Validate entries before manager approval',
			description: 'The workflow accepts both uploads and manual entries. I added required-field and duplicate checks at entry, then built the manager approval step with an activity log and posting to the main accounting system. This separates checks the software can perform from the approval a manager needs to make.',
		},
		experienceUrl: '/experience/#wilcon-depot',
		features: [
			{ title: 'Automated account sync', description: 'Set up scheduled background updates and a manual sync button to pull the latest account records from the main database while blocking inactive accounts.' },
			{ title: 'Automated entry & error checking', description: 'Built file-upload and manual-entry forms that validate required fields, prevent duplicate entries across departments, calculate net balances, and automatically generate next-month reversal entries.' },
			{ title: 'Approval workflow & live dashboard', description: 'Created a step-by-step manager approval workflow with activity logs, one-click posting to the main accounting system, real-time balance tracking, and a visual progress dashboard.' },
		],
		flow: [
			{ title: 'Account sync', detail: 'Scheduled updates and a manual sync pull accounts from the main database; inactive accounts are blocked.' },
			{ title: 'Upload or manual entry', detail: 'Entries arrive as a file upload or through a manual-entry form.' },
			{ title: 'Checks', detail: 'Required fields, duplicates across departments, and net balances. Next-month reversals are generated.' },
			{ title: 'Manager approval', detail: 'A step-by-step approval with an activity log.' },
			{ title: 'Posting', detail: 'One click posts to the main accounting system, and a live dashboard tracks progress.' },
		],
		screenshots: [
			{
				src: '/images/projects/wilcon/closing-process-dashboard.webp',
				width: 400,
				height: 534,
				title: 'Closing dashboard',
				alt: 'Laptop showing the closing dashboard with a chart summarizing entry statuses.',
				caption: 'The dashboard summarizes closing entries as they move through review, approval, and posting.',
			},
			{
				src: '/images/projects/wilcon/closing-process-balance.webp',
				width: 400,
				height: 534,
				title: 'Account balance review',
				alt: 'Laptop showing a filter panel and account balance table in the closing system.',
				caption: 'The balance view lets staff filter and review synchronized account balances during closing.',
			},
		],
	},
	{
		slug: 'ofb-sampling-automation',
		title: 'OFB Sampling & Documentation Automation',
		organization: 'Kaizen project · Quality Assurance and Control Department, Bangko Sentral ng Pilipinas',
		kind: 'Freelance process improvement',
		stack: ['Excel', 'Formulas', 'Data validation', 'Conditional formatting'],
		summary: 'One connected workbook for sampling calculations, data encoding, validation, and report preparation for Outsourced Finished Banknotes (OFB).',
		outcome: 'Shipment details are entered once, and the sampling plan, linked reports, and print range update from them.',
		note: 'Physical sample selection, serial encoding, inspection, count results, signatories, and approvals remain manual. The workbook reduces repeated documentation work and does not replace QC judgment.',
		features: [
			{ title: 'Centralized shipment details', description: 'Shipment information is entered once in a Details sheet. The related worksheets read from it, and an invalid box range is flagged before work continues.' },
			{ title: 'Automatic sampling plan', description: 'Required sample sizes and allocations are calculated from the shipment inputs: for a 180-box shipment, 50 sample boxes, 200 sample bundles, and 1,250 sample notes.' },
			{ title: 'Duplicate and invalid entry checks', description: 'Selected box numbers are checked as they are encoded. Duplicate or invalid entries are highlighted in red for correction before serial numbers and bundle results are entered.' },
			{ title: 'Connected reports', description: 'Sample Notes, the Sampling List, and Table 2 share linked information, so box numbers, prefixes, and serials are encoded once and retrieved by each report.' },
			{ title: 'Simplified printing', description: 'Table 2 assigns bundles, records counts, and calculates its own print range and page count, with footers entered once for all pages.' },
		],
		flow: [
			{ title: 'Shipment details', detail: 'Entered once in the Details sheet. An invalid box range is flagged.' },
			{ title: 'Sampling plan', detail: 'Sample boxes, bundles, and notes are calculated from the shipment inputs.' },
			{ title: 'Box selection', detail: 'Duplicate or invalid box numbers are highlighted as they are encoded.' },
			{ title: 'Linked reports', detail: 'Sample Notes, the Sampling List, and Table 2 reuse the encoded data.' },
			{ title: 'Print range', detail: 'Table 2 calculates its own print range and page count.' },
		],
		screenshots: [
			{ src: '/images/kaizen-details.webp', width: 1468, height: 552, title: 'Shipment details', alt: 'Details worksheet with shipment inputs highlighted in green and automatically allocated sample box numbers in orange.', caption: 'Manual inputs and automatic allocations are colour-coded in a single sheet.' },
			{ src: '/images/kaizen-sampling-plan.webp', width: 1066, height: 990, title: 'Sampling plan', alt: 'Sampling Plan worksheet listing required sample boxes, bundles, and notes for a 180-box shipment.', caption: 'Sample sizes for boxes, bundles, and notes are generated from the Details sheet.' },
		],
	},
	{
		slug: 'pdf-locker-unlocker',
		title: 'PDF Locker / Unlocker Utility',
		organization: 'Python CLI tool',
		kind: 'Utility',
		stack: ['Python', 'CLI'],
		summary: 'A terminal utility for password-protecting and unlocking PDFs, with direct file paths, drag-and-drop input, and validation.',
		outcome: 'Made PDF protection and unlocking repeatable from the terminal.',
		features: [
			{ title: 'File encryption', description: 'Implemented password-based encryption and decryption for PDF files.' },
			{ title: 'CLI automation', description: 'Created an interactive terminal interface that supports direct file paths and drag-and-drop execution.' },
			{ title: 'Validation & error handling', description: 'Added encryption-state checks and error handling for invalid file paths or passwords.' },
		],
		flow: [
			{ title: 'Pick a PDF', detail: 'By direct file path or drag-and-drop.' },
			{ title: 'Check its state', detail: 'Checks whether the PDF is already encrypted.' },
			{ title: 'Lock or unlock', detail: 'Password-based encryption or decryption, with errors for invalid paths or passwords.' },
		],
	},
	{
		slug: 'hospital-patient-flow',
		title: 'Hospital Patient Flow Management System',
		organization: 'Laravel 13 learning project',
		kind: 'Learning project',
		stack: ['Laravel 13', 'Laravel policies'],
		summary: 'A full-stack Laravel learning project following the patient journey from appointment booking and triage through consultation and billing.',
		outcome: 'Practiced a complete role-based workflow from booking through billing.',
		note: 'Built for learning Laravel 13, not as a production hospital system.',
		features: [
			{ title: 'End-to-end patient workflow', description: 'Built a management system covering appointment booking, nurse triage, doctor consultation, and final billing.' },
			{ title: 'Role-based access control', description: 'Implemented granular permissions across seven hospital roles using Laravel policies to control access to sensitive medical and financial records.' },
		],
		flow: [
			{ title: 'Appointment booking', detail: 'Where the patient journey starts.' },
			{ title: 'Nurse triage', detail: 'Before the doctor’s consultation.' },
			{ title: 'Doctor consultation', detail: 'Medical records stay limited to permitted roles.' },
			{ title: 'Final billing', detail: 'Financial records stay limited to permitted roles.' },
		],
	},
	{
		slug: 'church-sms-automation',
		title: 'Church SMS Automation System',
		organization: 'Church software',
		kind: 'Messaging & registration',
		stack: ['Python', 'FastAPI', 'REST API', 'SQLite', 'Twilio', 'HTML', 'JavaScript'],
		summary: 'Scheduled service reminders and member registration connected through a FastAPI backend, SQLite, and the Twilio API.',
		outcome: 'Connected member registration records with scheduled service reminders.',
		features: [
			{ title: 'Automated SMS reminders', description: 'Scheduled weekly service reminders using Python and the Twilio API.' },
			{ title: 'Backend API', description: 'Built a FastAPI backend with SQLite for creating, reading, updating, and deleting member records.' },
			{ title: 'Frontend registration form', description: 'Created an HTML and JavaScript member-registration form integrated with the API.' },
		],
		flow: [
			{ title: 'Registration form', detail: 'Members register through an HTML and JavaScript form.' },
			{ title: 'FastAPI backend', detail: 'A REST API creates, reads, updates, and deletes member records in SQLite.' },
			{ title: 'Weekly reminders', detail: 'Python schedules service reminders sent with the Twilio API.' },
		],
	},
];
