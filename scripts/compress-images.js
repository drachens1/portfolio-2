import { readdir, mkdir, stat } from 'node:fs/promises';
import { basename, extname, resolve } from 'node:path';
import sharp from 'sharp';

const sourceDirectory = resolve(process.argv[2] ?? 'static/images');
const defaultOutputDirectory = sourceDirectory === resolve('static/images')
	? resolve('src/lib/assets/images/optimised')
	: resolve(sourceDirectory, 'optimised');
const outputDirectory = resolve(process.argv[3] ?? defaultOutputDirectory);
const supportedExtensions = new Set(['.avif', '.jpeg', '.jpg', '.png', '.svg', '.tif', '.tiff', '.webp']);
const entries = await readdir(sourceDirectory, { withFileTypes: true });
const sourceFiles = entries.filter(
	(entry) => entry.isFile() && supportedExtensions.has(extname(entry.name).toLowerCase())
);

await mkdir(outputDirectory, { recursive: true });

for (const entry of sourceFiles) {
	const sourcePath = resolve(sourceDirectory, entry.name);
	const outputPath = resolve(outputDirectory, `${basename(entry.name)}.webp`);
	const sourceSize = (await stat(sourcePath)).size;
	await sharp(sourcePath)
		.rotate()
		.resize(1216, 760, { fit: 'cover', position: 'centre' })
		.webp({ quality: 82, effort: 5 })
		.toFile(outputPath);
	const outputSize = (await stat(outputPath)).size;

	console.log(
		`${entry.name}: 1216×760 WebP, ${(sourceSize / 1024).toFixed(1)} KB → ${(outputSize / 1024).toFixed(1)} KB`
	);
}

console.log(`Compressed ${sourceFiles.length} image(s) from ${sourceDirectory}`);