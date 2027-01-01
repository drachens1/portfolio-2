export function parseDescriptionHeading(description: string): { level: number; text: string } | undefined {
	if (!description.startsWith('$') || description.startsWith('$B')) return undefined;

	const match = /^\$(?:([1-6])\s*)?(.*)$/.exec(description);
	return match ? { level: Number(match[1] ?? 2), text: match[2].trim() } : undefined;
}

export interface DescriptionPart {
	text: string;
	bold: boolean;
}

export function parseDescriptionFormatting(description: string): DescriptionPart[] {
	const parts: DescriptionPart[] = [];
	let bold = false;
	let segmentStart = 0;
	let markerIndex = description.indexOf('$B');

	while (markerIndex !== -1) {
		if (markerIndex > segmentStart) {
			parts.push({ text: description.slice(segmentStart, markerIndex), bold });
		}
		bold = !bold;
		segmentStart = markerIndex + 2;
		markerIndex = description.indexOf('$B', segmentStart);
	}

	if (segmentStart < description.length) {
		parts.push({ text: description.slice(segmentStart), bold });
	}

	return parts;
}

export function getDescriptionText(description: string[]): string {
	return description
		.map((entry) =>
			parseDescriptionFormatting(parseDescriptionHeading(entry)?.text ?? entry)
				.map((part) => part.text)
				.join('')
		)
		.join(' ')
		.trim();
}