## Installation

```bash
npm i
```

if peer resolution fails, use `--legacy-peer-deps` flag:

```bash
npm i --legacy-peer-deps
```

## Development (run server with `web-dev-server`)

```bash
npm run dev
```

## Usage

To build the project, run

```bash
npm run build
```

## Linting and formatting

To scan the project for linting and formatting errors, run

```bash
npm run lint
```

To automatically fix linting and formatting errors, run

```bash
npm run format
```

## Testing with Web Test Runner

To execute a single test run:

```bash
npm run test
```

To run the tests in interactive watch mode run:

```bash
npm run test:watch
```

## Demoing with Storybook

To run a local instance of Storybook for your component, run

```bash
npm run storybook
```

To build a production version of Storybook, run

```bash
npm run storybook:build
```

## Tooling configs

For most of the tools, the configuration is in the `package.json` to minimize the amount of files in your project.

If you customize the configuration a lot, you can consider moving them to individual files.

## Local Demo with `web-dev-server` (after build)

```bash
npm start
```

This will start a local server at `http://localhost:8000/demo/index.html` where you can see a demo of the component in action.
