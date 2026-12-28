# sv

Everything you need to build a Svelte project, powered by [`sv`](https://github.com/sveltejs/cli).

## Creating a project

If you're seeing this, you've probably already done this step. Congrats!

```sh
# create a new project
npx sv create my-app
```

To recreate this project with the same configuration:

```sh
# recreate this project
npx sv@1.7.1 create --template minimal --types ts --install npm portfolio
```

## Adding features

Add features to your project with `sv add`:

```sh
npx sv add
```

For example, to add Tailwind CSS:

```sh
npx sv add tailwindcss
```

## Developing

Once you've created a project and installed dependencies with `npm install` (or `pnpm install` or `yarn`), start a development server:

```sh
npm run dev

# or start the server and open the app in a new browser tab
npm run dev -- --open
```

## Building

To create a production version of your app:

```sh
npm run build
```

You can preview the production build with `npm run preview`.

> To deploy your app, you may need to install an [adapter](https://svelte.dev/docs/kit/adapters) for your target environment.

If your hosting platform starts the app through its own `index.js`, import the project entrypoint:

```js
process.env.PORT ??= '8000';
process.env.HOST ??= '0.0.0.0';

await import('./server/adapter-index.js');
```

This project-owned entrypoint delegates to the adapter-node server in `build/index.js`.

## Editing portfolio content after building

Portfolio content is bundled from the JSON files in `src/lib/data/`. Edit those source files and rebuild with `npm run build`; changes are not reloaded from disk at runtime.

For a new project, add its images to `src/lib/assets/images/` and project videos to `src/lib/assets/videos/`, then update `src/lib/data/projects.json`; update `src/lib/data/project_layout.json` too to place its videos in the home mosaic. Add paired light and dark mosaic videos to `src/lib/assets/videos/` for the configured screen dimensions, using the names `mosaic-grid-{width}x{height}-{light|dark}.mp4`.

Project images are converted to 1216×760 WebP files for the site’s 16:10 image frames before `npm run dev` and `npm run build`. Vite emits them as content-hashed assets with long-lived immutable caching, so replacing an image and rebuilding produces a fresh URL. Add or replace source images in `src/lib/assets/images/` and rebuild to publish the changes. Technology icons are Vite assets in `src/lib/assets/icons/` and receive the same caching behavior.

Project preview videos and home mosaic presets are encoded as H.264 MP4 files in `optimised/` subdirectories before `npm run dev` and `npm run build`. Vite emits optimized videos as content-hashed assets. This requires FFmpeg with `libx264` available on `PATH`. Source videos remain unchanged; outputs are refreshed when their source is newer, or with `npm run videos:optimise -- --force`.
