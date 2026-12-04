# Snap Implementation of SAXR

This project implements the visualization of the Situated Analytics in eXtended Reality ([SAXR](https://link.springer.com/chapter/10.1007/978-3-032-33500-5_3)) specification using [Snap's AR platform](https://developers.snap.com/) with [Lens Studio](https://developers.snap.com/lens-studio/home) and [Camera Kit](https://developers.snap.com/camera-kit/home).
The implementation of the data processing, as well as the documentation of the syntax can be found on the [SAXR GitHub](https://github.com/metason/SAXR).

## Project Structure

- [LensStudio](LensStudio/): Lens Studio project of the SAXR Lens, [README](LensStudio/README.md)
- [CameraKit](CameraKit/): Web app (Vite + TypeScript) that runs the SAXR Lens in the browser using Camera Kit, [README](CameraKit/README.md)

## Development Tools

Lens Studio & VS Code

### Linting & Formatting

The repository uses [ESLint](https://eslint.org/) for linting (configured in [eslint.config.mjs](eslint.config.mjs)) and [Prettier](https://prettier.io/) for formatting (configured in [.prettierrc](.prettierrc)). Both run automatically before every commit through a git hook set up with [husky](https://typicode.github.io/husky/) and [lint-staged](https://github.com/lint-staged/lint-staged): when you commit, ESLint (with `--fix`) and Prettier are run on the staged files only, and the commit is blocked if ESLint finds errors it cannot fix automatically. To set this up, run `npm install` once in the repository root. This installs the tools and activates the hook. To check or fix files manually, run `npx eslint --fix` and `npx prettier --write .`, then review the changes with `git diff` before committing.
