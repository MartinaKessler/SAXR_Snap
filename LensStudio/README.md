# Lens Studio

This project implements the visualization of the Situated Analytics in eXtended Reality ([SAXR](https://doi.org/10.1007/978-3-032-33500-5_3)) specification as a Snapchat Lens. It displays the content of a `datareps.json` file in Augmented Reality (AR).

## Technology Overview

| Technology | Purpose |
|---|---|
| [Lens Studio](https://lensstudio.com/) | AR development platform |
| [JavaScript](https://developer.mozilla.org/en-US/docs/Web/JavaScript) | Programming language for the application code |

## Setup

### Prerequisites

- [Lens Studio](https://lensstudio.com/download/v5-25-0): version 5.25.0
- Snapchat account
- [Camera Kit](https://developers.snap.com/camera-kit/home): only for testing with Camera Kit

### Opening the Project in Lens Studio

After downloading Lens Studio, open the file [SAXR.esproj](SAXR.esproj) by double-clicking on it. It will automatically open in Lens Studio.

## Project Structure

All the scripts are in the folder [Assets/Scripts](Assets/Scripts).

Scene Hierarchy in Lens Studio:

![Scene Hierarchy](Graphics/scene_hierarchy.png)

The scene consists of three top-level objects:

- **Camera**: the camera with a Device Tracking component in Surface mode
- **Lighting**: an environment map (Envmap) and a light source that light the visualization
- **SAXR**: all scripts of the Lens, each on its own scene object

Lens Studio runs scripts in the order of the Scene Hierarchy, from top to bottom. The SAXR objects are therefore ordered so that helper scripts initialize before the scripts that use them:

1. **Utils**: helper scripts (`ColorUtils`, `MaterialUtils`, `InputUtils`), exposed as global objects
2. **Config**: project-wide settings in the Inspector, such as whether the `datareps.json` is loaded from a URL or from a local file in the project
3. **RemoteMediaLoader**: downloader for JSON files and images from a URL
4. **DataRepsLoader**: loader for the `datareps.json` that passes each element to the matching spawner
5. **Spawners**: one spawner per visualization type, each creating the scene objects for its elements
    - `PrefabSpawner`: helper that instantiates a prefab and sets its position, rotation, scale and material. It is the first child so that it initializes before the spawners that use it
    - `PlaneSpawner` and `TextSpawner`: spawners for textured planes and text from their prefab via the `PrefabSpawner`
    - `QuadSpawner` and `ArcSpawner`: spawners that build their mesh at runtime instead of using a prefab
    - **3DObjectSpawners**: spawners for 3D objects. They all use the generic `3DObjectSpawner` script and differ only in the prefab set in the Inspector

The connections between the scripts are set in the Inspector: `DataRepsLoader` has one input per spawner and one for the `RemoteMediaLoader`. If an input is missing, a warning is printed in the Logger.

## Local Development

For local development that doesn't require tracking, you can directly see the changes inside Lens Studio in the [Scene](https://docs.lensstudio.com/develop/foundation/lens-studio-workflow/lens-studio-interface/panels#scene) panel.

![Scene Panel](Graphics/scene_panel.png)

### Testing on a Mobile Device

#### Testing inside the Snapchat App

To test the Lens inside the Snapchat app, `useUrl` must be disabled, because the [InternetModule](https://docs.lensstudio.com/api/lens-scripting/InternetModule) required to load resources from a URL is not available inside the Snapchat app.

![Config Inspector](Graphics/config_inspector.png)

Make sure that the corresponding textures for the sample referenced in the `datareps.json` are uncommented inside [PlaneSpawner.js](Assets/Scripts/PlaneSpawner.js). Only assets referenced with `requireAsset` get bundled into the Lens.

```js
const planeTextures = {
    // needed for when global.config.useUrl = false
    "xy.png": requireAsset("../Datasets/iris/xy.png"),
    "-xy.png": requireAsset("../Datasets/iris/-xy.png"),
    "xz.png": requireAsset("../Datasets/iris/xz.png"),
    "zy.png": requireAsset("../Datasets/iris/zy.png"),
    "-zy.png": requireAsset("../Datasets/iris/-zy.png"),
    "lc.png": requireAsset("../Datasets/iris/lc.png"),
};
```

Press the button `Preview Lens`, then select `Send to All` on the top right corner inside Lens Studio. Note that you must be logged into your Snapchat account in Lens Studio and on your Snapchat app. After sending, which usually takes a few seconds, the Lens will appear inside the Snapchat app on your mobile device, where you can test it.

![Preview Lens](Graphics/preview_lens.png)

#### Testing with Camera Kit

To test the Lens with Camera Kit, set `useUrl` to true, then press the button `Publish` on the top right corner inside Lens Studio. After the upload, a website opens in your browser, where you are required to select the organization and a Lens Folder. When uploading a Lens for the first time, press the button `Submit Lens`. For resubmission, press the button `Update an Existing Lens`, then select the Lens to update.

![Select Lens Folder](Graphics/select_lens_folder.png)

Afterwards, the `Lens Details` page opens up. Select `Save as Draft`. A full explanation can be found in this [guide](https://developers.snap.com/lens-studio/publishing/submitting/submitting-your-lens).

![Lens Details](Graphics/lens_details.png)

It takes 1-3 hours for the Lens to be available. You can check the status in the Lens Folder on the [Developer Portal](https://kit.snapchat.com/manage/). If only the Snapchat part without the Camera Kit part of the code is tested, [Testing inside the Snapchat App](#testing-inside-the-snapchat-app) is the faster way.

![Lens Folder](Graphics/lens_folder.png)

Once the Lens is available, the Camera Kit app needs to be set up to load it, see [Developer Portal Setup](../CameraKit/README.md#developer-portal-setup). This is only needed for a new Lens. When an existing Lens is updated, its IDs stay the same.

## Lens Studio Updates

If you update Lens Studio, make sure to have the matching Camera Kit version, see [Camera Kit Updates](../CameraKit/README.md#camera-kit-updates).