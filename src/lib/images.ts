const compressedImageUrls = import.meta.glob('/src/lib/assets/images/optimised/*.webp', {
	eager: true,
	query: '?url',
	import: 'default'
}) as Record<string, string>;

const usageIconUrls = import.meta.glob('/src/lib/assets/icons/*', {
	eager: true,
	query: '?url',
	import: 'default'
}) as Record<string, string>;

export function getCompressedImageUrl(imageName: string) {
	return (
		compressedImageUrls[`/src/lib/assets/images/optimised/${imageName}.webp`] ??
		`/images/optimised/${encodeURIComponent(imageName)}.webp`
	);
}

export function getUsageIconUrl(iconName: string) {
	return (
		usageIconUrls[`/src/lib/assets/icons/${iconName}`] ??
		`/icons/${encodeURIComponent(iconName)}`
	);
}