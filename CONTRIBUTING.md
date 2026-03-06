# Contributing

Thanks for your interest in contributing to `@csauvage/app-store-button`.

## Prerequisites

- [Bun](https://bun.sh/) (preferred) or Node.js >= 18
- React >= 18

## Setup

```bash
git clone https://github.com/csauvage/app-store-button.git
cd app-store-button
bun install
```

## Development

### Build

```bash
bun run build
```

This runs `tsup` and outputs:
- `dist/index.js` — ESM
- `dist/index.cjs` — CJS
- `dist/index.d.ts` — TypeScript declarations
- Source maps

### Type Check

```bash
bunx tsc --noEmit
```

### Run the Example

```bash
cd example
bun install
bun run dev
```

Opens a local Vite dev server with a live preview of the component.

## Project Structure

```
src/
  index.ts             # Public exports
  enums.ts             # Store, Action, Theme, Locale enums
  AppStoreButton.tsx   # Main component
example/
  src/App.tsx          # Example app using the component
tsup.config.ts         # Build config
```

## Guidelines

### Code Style

- TypeScript strict mode
- No CSS files — use inline styles only
- Keep the bundle small — avoid heavy dependencies
- All public props must have JSDoc comments

### Adding a New Locale

1. Add the locale to the `Locale` enum in `src/enums.ts`
2. Add the "Download on" translation to `TESTFLIGHT_LINE1` in `src/AppStoreButton.tsx`
3. If the locale is RTL, add it to `RTL_LOCALES`
4. If the locale uses inverted layout (brand name on top), add it to `INVERTED_LAYOUT_LOCALES`

### Adding a New Store

1. Add the store to the `Store` enum in `src/enums.ts`
2. Add the CDN slug to `BADGE_STORE_SLUGS` in `src/AppStoreButton.tsx`
3. Add the display name to `storeDisplayNames` in the component

### Commit Messages

Use short, descriptive commit messages:

```
feat: add Finnish locale support
fix: QR code not rendering on Android Chrome
chore: update qrcode dependency
```

## Submitting a PR

1. Fork the repo
2. Create a feature branch (`git checkout -b feat/my-feature`)
3. Make your changes
4. Run `bun run build` and `bunx tsc --noEmit` to verify
5. Commit and push
6. Open a PR against `master`

## License

By contributing, you agree that your contributions will be licensed under the [MIT License](./LICENSE).
