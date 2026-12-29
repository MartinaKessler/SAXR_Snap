# To Do

## Code Improvements
- improve JS Documentation: check which parameters should be optional and which ones not
- find out how to clear the cache, e.g. https://service.metason.net/saxr/samples/eco/datareps.json and https://service.metason.net/saxr/samples/fruits/datareps.json serve old versions of the file, appending e.g. ?nocache=123 to the URL serves the new file, only needed in Lens Studio, works fine in the browser -> check out repo, different folder, try out if it works
- improve warning in browser without motion & orientation tracking that the lens needs this tracking (maybe before the camera feed)

## Documentation
- improve documentation in SAXR Repo:
    - explain all the inputs for the types, e.g. for arc
    - explain text pose: d = 0 -> upright, h = 0 -> flat
    - explain plane origin is at the lower edge
- Plane Spawner: add link to SAXR README for panels
- new README in Schema folder, explaining the different parameters, etc. (put paragraph Data Reps there, link it in the main README), add test shapes images
    - tests: add datareps.json & screenshots (maybe generate glb with Blender, view on Mac for nicer background) to main SAXR repository
- explain how to disable Prettier & ESLint
- upate screenshots (only when the project is stable or before the release to the public, don't add every change individually, takes too much time)
- check Push to Web: https://developers.snap.com/camera-kit/integrate-sdk/web/guides/push-2-web for faster testing

## New Features
- surface: analyze other frontend: do they calculate the normals automatically? Decide if to calculate normals in Lens Studio or in the SAXR Repo and pass them in the ply file, make sure that the material is lit
- implement scene & stage (in DataRepsLoader)
- implement placement of the scene in the world?, maybe tell it on which height to render, tapping to place it on a table/floor?
- add tap on screen or programatically initiate it to ask for motion tracking permissions on mobile device (maybe ask on Snap Discord)
- find out is there is a way to show 3D mode without AR tracking on desktop?
- maybe publish the examples as one hardcoded Snap Lens, switching between the different data sets
- idea: create a testing website: generate glb of testing datareps.json with Blender, create a website with [model-viewer](https://modelviewer.dev/) tag, add the model to view it in 3D within the browser

## Research
- find out how to publish a lens on Snap, how the review process is, etc.
- license model, can we just publish it as a Camera Kit webapp, or what do we need to take into account
