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

For a new project, add its images and videos to the corresponding static asset directories, then update `src/lib/data/projects.json`; update `src/lib/data/project_layout.json` too to place its videos in the home mosaic.

Project images are converted to 1216×760 WebP files for the site’s 16:10 image frames. Conversion runs automatically before `npm run dev`, `npm run build`, and `npm start`. If you add images to `build/client/images/` while the server is already running, run `npm run images:compress -- build/client/images` before updating the project data.
