import {
    bootstrapCameraKit,
    createMediaStreamSource,
    type CameraKit,
    type CameraKitSession,
    type Lens,
} from "@snap/camera-kit";

async function getCamera(): Promise<MediaStream | null> {
    try {
        return await navigator.mediaDevices.getUserMedia({
            video: { facingMode: "environment" },
        });
    } catch (e) {
        const name = e instanceof Error ? e.name : String(e);
        let hint = "The camera could not be started.";
        if (name === "NotAllowedError") {
            hint = "Allow camera access, then reload the page.";
        } else if (name === "NotFoundError") {
            hint = "No camera found. Connect one, then reload the page.";
        } else if (name === "NotReadableError") {
            hint = "The camera is in use by another app.";
        }
        logError(`getUserMedia failed: ${e}\n${hint}`);
        return null;
    }
}

// configure if error messages are shown as pop up alerts, so they can be seen on mobile devices where it is hard to reach the console
// TODO: maybe set it to false for the production release?
const allowAlertPopUp = true;

function logError(errorMessage: string) {
    console.error(errorMessage);
    if (allowAlertPopUp) {
        alert(errorMessage);
    }
}

const jsonForm = document.getElementById("json-form") as HTMLFormElement;
const jsonInput = document.getElementById("json-url") as HTMLInputElement;
const liveRenderTarget = document.getElementById("canvas") as HTMLCanvasElement;

jsonForm.addEventListener("submit", async (event) => {
    event.preventDefault(); // prevent the browser from reloading the page, which is the default form behaviour
    await applyJson(jsonInput.value);
});

let applyJson = async (url: string) => {
    // add this placeholder for applyJson because session & lens are not yet loaded
    console.warn(`Lens not ready yet, ignoring ${url}`);
};

const token = import.meta.env.VITE_API_KEY;
if (!token) {
    logError(`Error with env variables: VITE_API_KEY: ${token}`);
    throw new Error("Missing VITE_API_KEY");
}

let cameraKit: CameraKit;
let session: CameraKitSession;
try {
    cameraKit = await bootstrapCameraKit({
        apiToken: token,
        logger: "console",
    });
    session = await cameraKit.createSession({ liveRenderTarget });
} catch (e) {
    logError(`Camera Kit setup failed: ${e}`);
    throw e;
}

session.events.addEventListener("error", (event) => {
    const { error, lens } = event.detail;
    logError(`Lens error (${lens.name}): ${error.name}: ${error.message}`);
});

const mediaStream = await getCamera();
if (!mediaStream) {
    throw new Error("No camera stream");
}

try {
    const source = createMediaStreamSource(mediaStream, {
        cameraType: "environment",
    });
    await session.setSource(source);
    await session.play();
} catch (e) {
    logError(`Starting the camera feed failed: ${e}`);
    throw e;
}

let lens: Lens | null = null;

if (!import.meta.env.VITE_SAXR_LENS_ID || !import.meta.env.VITE_GROUP_ID) {
    logError(
        `Error with env variables: VITE_SAXR_LENS_ID: ${import.meta.env.VITE_SAXR_LENS_ID}, VITE_GROUP_ID: ${import.meta.env.VITE_GROUP_ID}`,
    );
} else {
    try {
        lens = await cameraKit.lensRepository.loadLens(
            import.meta.env.VITE_SAXR_LENS_ID,
            import.meta.env.VITE_GROUP_ID,
        );
    } catch (e) {
        logError(`loadLens failed: ${e}`);
    }
}

if (lens !== null) {
    const loadedLens = lens;
    applyJson = async (url: string) => {
        try {
            await session.applyLens(loadedLens, { launchParams: { url: url } });
        } catch (e) {
            logError(`applyLens failed: ${e}`);
        }
    };
    await applyJson(jsonInput.value);
}
