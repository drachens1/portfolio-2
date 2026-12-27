import { spawn } from 'node:child_process';
import { readdir, mkdir, rename, rm, stat } from 'node:fs/promises';
import { basename, extname, resolve } from 'node:path';

const defaultSourceDirectories = ['static/videos', 'src/lib/assets/mosaics'];
const requestedDirectories = process.argv.slice(2).filter((argument) => argument !== '--force');
const sourceDirectories = (requestedDirectories.length ? requestedDirectories : defaultSourceDirectories).map(
	(directory) => resolve(directory)
);
const force = process.argv.includes('--force');

function runFfmpeg(args) {
	return new Promise((resolvePromise, reject) => {
		const ffmpeg = spawn('ffmpeg', args, { stdio: 'inherit' });
		ffmpeg.once('error', reject);
		ffmpeg.once('close', (code) => {
			if (code === 0) {
				resolvePromise();
			} else {
				reject(new Error(`FFmpeg exited with code ${code}`));
			}
		});
	});
}

for (const sourceDirectory of sourceDirectories) {
	const outputDirectory = resolve(sourceDirectory, 'optimised');
	const entries = await readdir(sourceDirectory, { withFileTypes: true });
	const sourceFiles = entries.filter(
		(entry) => entry.isFile() && extname(entry.name).toLowerCase() === '.mp4'
	);

	await mkdir(outputDirectory, { recursive: true });

	for (const entry of sourceFiles) {
		const sourcePath = resolve(sourceDirectory, entry.name);
		const outputPath = resolve(outputDirectory, basename(entry.name));
		const temporaryPath = resolve(outputDirectory, `${basename(entry.name, '.mp4')}.tmp.mp4`);
		const sourceStats = await stat(sourcePath);

		if (!force) {
			try {
				const outputStats = await stat(outputPath);
				if (outputStats.mtimeMs >= sourceStats.mtimeMs) {
					console.log(`${entry.name}: already optimised`);
					continue;
				}
			} catch (error) {
				if (error.code !== 'ENOENT') throw error;
			}
		}

		try {
			await runFfmpeg([
				'-hide_banner',
				'-loglevel',
				'error',
				'-y',
				'-i',
				sourcePath,
				'-map',
				'0:v:0',
				'-map',
				'0:a?',
				'-c:v',
				'libx264',
				'-preset',
				'medium',
				'-crf',
				'27',
				'-pix_fmt',
				'yuv420p',
				'-c:a',
				'aac',
				'-b:a',
				'96k',
				'-movflags',
				'+faststart',
				temporaryPath
			]);
			await rename(temporaryPath, outputPath);
		} catch (error) {
			await rm(temporaryPath, { force: true });
			throw error;
		}

		const outputStats = await stat(outputPath);
		const savedPercent = ((sourceStats.size - outputStats.size) / sourceStats.size) * 100;
		const result = savedPercent >= 0 ? `${savedPercent.toFixed(1)}% smaller` : `${Math.abs(savedPercent).toFixed(1)}% larger`;
		console.log(
			`${entry.name}: ${(sourceStats.size / 1024 / 1024).toFixed(1)} MiB → ${(outputStats.size / 1024 / 1024).toFixed(1)} MiB (${result})`
		);
	}

	console.log(`Optimised ${sourceFiles.length} video(s) from ${sourceDirectory}`);
}