# Snap Implementation of SAXR

This project implements the visualization of the Situated Analytics in eXtended Reality ([SAXR](https://doi.org/10.1007/978-3-032-33500-5_3)) specification using [Snap](https://developers.snap.com/)'s Augmented Reality (AR) platform with [Lens Studio](https://lensstudio.com/) and [Camera Kit](https://developers.snap.com/camera-kit/home).
The implementation of the data processing as well as the documentation of the SAXR specification can be found in the [SAXR GitHub repository](https://github.com/metason/SAXR).

**Try it out on your mobile device:** [martinakessler.github.io/SAXR_Snap](https://martinakessler.github.io/SAXR_Snap/)

![Camera Kit Website](CameraKit/Graphics/camera_kit_website.jpg)

To learn how the website works and which sample files are available, see the [Camera Kit README](CameraKit/README.md).

## Project Structure

- [LensStudio](LensStudio/): Lens Studio project of the SAXR Lens that visualizes the SAXR data in AR
- [CameraKit](CameraKit/): browser-based AR application that runs the SAXR Lens using Camera Kit

## Workflow

1. Develop and test the Lens in Lens Studio, see [Local Development](LensStudio/README.md#local-development)
2. Publish the Lens to the Developer Portal, see [Testing with Camera Kit](LensStudio/README.md#testing-with-camera-kit)
3. Set up the Camera Kit app with the API token and the Lens IDs, see [Developer Portal Setup](CameraKit/README.md#developer-portal-setup)
4. Run the Camera Kit app locally or deploy it, see [Local Development](CameraKit/README.md#local-development) and [Deployment](CameraKit/README.md#deployment)

## Linting & Formatting

The repository uses:

- [ESLint](https://eslint.org/) for linting (configured in [eslint.config.mjs](eslint.config.mjs))
- [Prettier](https://prettier.io/) for formatting (configured in [.prettierrc](.prettierrc))

Both run automatically before every commit through a git hook set up with [husky](https://typicode.github.io/husky/) and [lint-staged](https://github.com/lint-staged/lint-staged): when you commit, ESLint with `--fix` and Prettier are run on the staged files only, and the commit is blocked if ESLint finds errors it cannot fix automatically.

### Set Up

Run `npm install` once in the repository root. This installs the tools and activates the hook.

### Manual Run

Run `npx eslint --fix` and `npx prettier --write .`. You can review the changes with `git diff`.

### Ignoring Code for Prettier

Add this comment before the statement where Prettier should not be run. See the [Prettier documentation](https://prettier.io/docs/ignore).

```js
// prettier-ignore
```

## AI Use

This project was developed with the help of [Claude Code](https://claude.com/product/claude-code), which was used for software architecture design, feature implementation and debugging. Parts of the code were written by the author without AI assistance. Every line of AI-generated code was reviewed by the author and adapted where needed for readability and consistency. No code was committed or pushed without the author's review.

## License

Released under the [Creative Commons CC0 License](LICENSE).
