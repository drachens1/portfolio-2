export function parseDescriptionHeading(description: string): { level: number; text: string } | undefined {
	if (!description.startsWith('$')) return undefined;

	const match = /^\$(?:([1-6])\s*)?(.*)$/.exec(description);
	return match ? { level: Number(match[1] ?? 2), text: match[2].trim() } : undefined;
}

export function getDescriptionText(description: string[]): string {
	return description
		.map((entry) => parseDescriptionHeading(entry)?.text ?? entry)
		.join(' ')
		.trim();
}