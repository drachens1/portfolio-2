export function getCompressedImageUrl(imageName: string) {
	return `/images/optimized/${encodeURIComponent(imageName)}.webp`;
}