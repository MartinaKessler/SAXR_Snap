# Camera Kit

This project implements a browser-based Augmented Reality (AR) application that runs the SAXR Lens using Snap's [Camera Kit](https://developers.snap.com/camera-kit/home). Camera Kit enables the SAXR Lens created in Lens Studio to run directly in a mobile browser, without the need for the Snapchat environment.

**Try it out on your mobile device:** [martinakessler.github.io/SAXR_Snap](https://martinakessler.github.io/SAXR_Snap/)

![Camera Kit Website](Graphics/camera_kit_website.jpg)

The user pastes a link to a `datareps.json` file (the data representations produced by the SAXR data processing) into the input field. The application passes this URL to the Lens as a [launch parameter](https://docs.lensstudio.com/develop/camera-kit/web/remote-api#launch-data), and the Lens loads and renders the AR data visualization.

Sample files are available on the SAXR sample server at `https://service.metason.net/saxr/samples/<sample_name>/datareps.json`, where `<sample_name>` is one of: [area](https://service.metason.net/saxr/samples/area/datareps.json), [burnout](https://service.metason.net/saxr/samples/burnout/datareps.json), [cluster](https://service.metason.net/saxr/samples/cluster/datareps.json), [eco](https://service.metason.net/saxr/samples/eco/datareps.json), [energy](https://service.metason.net/saxr/samples/energy/datareps.json), [fruits](https://service.metason.net/saxr/samples/fruits/datareps.json), [geo](https://service.metason.net/saxr/samples/geo/datareps.json), [ingredients](https://service.metason.net/saxr/samples/ingredients/datareps.json), [iris](https://service.metason.net/saxr/samples/iris/datareps.json), [line](https://service.metason.net/saxr/samples/line/datareps.json), [mesh](https://service.metason.net/saxr/samples/mesh/datareps.json).

## Technology Overview

| Technology | Purpose |
|---|---|
| [Camera Kit](https://developers.snap.com/camera-kit/home) | SDK for displaying Snap Lenses in the browser |
| [TypeScript](https://www.typescriptlang.org/docs/) | Programming language for the application code |
| [Vite](https://vite.dev/) | Frontend build tool |
| [GitHub Actions](https://docs.github.com/en/actions) & [GitHub Pages](https://docs.github.com/en/pages) | Automated build and static hosting of the application |

## Setup

### Prerequisites

- [Node.js](https://nodejs.org/): LTS version
- [Camera Kit](https://developers.snap.com/camera-kit/home): SDK activated
- The SAXR Lens uploaded to the [Developer Portal](https://kit.snapchat.com/manage/), see [Testing with Camera Kit](../LensStudio/README.md#testing-with-camera-kit)

### Dependency Installation

Run this command inside the `CameraKit` folder.

```bash
npm install
```

### Developer Portal Setup

The following steps are done in the Developer Portal. A full explanation can be found in the [Camera Kit documentation](https://developers.snap.com/camera-kit/getting-started/setting-up-accounts).

1. **API token**: Create a Camera Kit application and copy its staging API token.
2. **Lens Group**: Create a Lens Group and add the SAXR Lens to it. It can take a while for a newly uploaded Lens to appear in the selection.
3. **IDs**: Copy the `Lens ID` and the `Lens Group ID` from the Lens Scheduler.

![Lens Scheduler](Graphics/lens_scheduler.png)

The API token and the IDs are set as environment variables in the next step.

### Environment Variables

Create a `.env` file in the `CameraKit` folder:

```env
VITE_API_KEY=<Camera Kit API token>
VITE_SAXR_LENS_ID=<Lens ID of the SAXR Lens>
VITE_GROUP_ID=<Lens Group ID>
```

Vite exposes only variables prefixed with `VITE_` to the app, see [Env Variables and Modes](https://vite.dev/guide/env-and-mode).

Add the environment variables manually as repository [secrets](https://docs.github.com/en/actions/concepts/security/secrets) on GitHub, with the same names as in `.env`.

## Local Development

```bash
npm run dev
```

Then open the URL shown in the terminal. With the development server, code changes are automatically shown in the browser. Note that the browser on  a computer does not provide motion and orientation tracking, therefore the Lens cannot be loaded in this environment. Instead, test it on a mobile device, see following [section](#testing-on-a-mobile-device).

### Testing on a Mobile Device

To forward the locally hosted website, use [VS Code port forwarding](https://code.visualstudio.com/docs/editor/port-forwarding):

1. In VS Code, forward the port with visibility `private`.
2. On the mobile device, open the forwarded URL in a private/incognito browser window and sign in with the same GitHub account as in VS Code.

The `*.devtunnels.ms` host is allowed in [vite.config.ts](vite.config.ts).

## Build

Type-check and build the website for production and store the result in the `dist` folder.

```bash
npm run build
```

After building, serve the production build stored in the `dist` folder locally to test it before deployment.

```bash
npm run preview
```

## Deployment

Every push to the `main` branch triggers the [deploy workflow](../.github/workflows/deploy.yml), which:

1. installs the dependencies with `npm ci`
2. builds the application with the Camera Kit credentials from the repository's secrets (`VITE_API_KEY`, `VITE_SAXR_LENS_ID`, `VITE_GROUP_ID`)
3. publishes the `dist/` folder to GitHub Pages

The workflow can also be started manually from the Actions tab. Because the site is served from `/SAXR_Snap/`, `base` is set accordingly in [vite.config.ts](vite.config.ts).

> The API token is embedded in the built JavaScript and is therefore visible to anyone visiting the site. This is expected for Camera Kit applications.

## Camera Kit Updates

If you update Lens Studio, it may not be compatible with the Camera Kit version anymore. You can check the compatibility in the [Changelog](https://developers.snap.com/camera-kit/getting-started/changelog). In case of incompatibility, update Camera Kit to match the Lens Studio version using:

```bash
npm install @snap/camera-kit@latest
```
