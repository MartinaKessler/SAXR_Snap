// Downloads images and JSON files from a URL and hands them to a callback
// Works on Camera Kit and Spectacles (InternetModule is not available in Snapchat lenses)

// @input Asset.InternetModule    internetModule
// @input Asset.RemoteMediaModule remoteMediaModule
// @input string                  textureUrl        = "https://service.metason.net/ar/content/viz/irisLOD/lc.png"

// Prefix relative paths with global.config.basePath
// absolute http(s) URLs are returned unchanged
function resolveUrl(url) {
    if (/^https?:\/\//i.test(url)) {
        return url;
    }
    return global.config.basePath + url;
}

// Returns a DynamicResource for the URL, or undefined if remote loading is not possible in this runtime
function loadResource(url) {
    // internetModule & remoteMediaModule is missing in Snapchat and in the Lens submission test runtime
    if (
        !script.internetModule ||
        typeof script.internetModule.makeResourceFromUrl !== "function" ||
        !script.remoteMediaModule
    ) {
        print("RemoteMedia: remote loading not supported in this runtime, skipping " + url);
        return;
    }
    let resource;
    try {
        resource = script.internetModule.makeResourceFromUrl(url);
    } catch (e) {
        print("RemoteMedia: makeResourceFromUrl failed for " + url + ": " + e);
        return;
    }
    return resource;
}

/**
 * Download an image and pass it to onLoaded as options.texture
 * Asynchronous: returns immediately, onLoaded is called once the download has finished
 * Does nothing (except log) if remote loading is not supported in this runtime
 * @param {Function} [onLoaded]          called with options once the texture has loaded
 * @param {Object}   options             passed to onLoaded with options.texture containing the loaded texture
 * @param {string}   options.textureName image URL
 */
function loadTexture(onLoaded, options) {
    const url = resolveUrl(options.textureName);

    const resource = loadResource(url);
    if (!resource || typeof script.remoteMediaModule.loadResourceAsImageTexture !== "function") {
        return;
    }
    script.remoteMediaModule.loadResourceAsImageTexture(
        resource,
        function (texture) {
            if (onLoaded) {
                try {
                    options.texture = texture;
                    onLoaded(options);
                } catch (e) {
                    print(
                        "RemoteTexture: error in onLoaded callback for " +
                            url +
                            ": " +
                            e +
                            "\n" +
                            e.stack,
                    );
                }
            }
        },
        function (error) {
            print("RemoteTexture: failed to load " + url + ": " + error);
        },
    );
}

/**
 * Download a JSON file and pass the parsed data to a callback
 * Asynchronous: returns immediately, onLoaded is called once the download has finished
 * onLoaded is not called if remote loading is not supported, the download fails or the JSON is invalid
 * @param {string}   url        JSON URL
 * @param {Function} [onLoaded] called with the parsed data (Object or Array)
 */
function loadJson(url, onLoaded) {
    const resource = loadResource(url);
    if (!resource || typeof script.remoteMediaModule.loadResourceAsString !== "function") {
        return;
    }
    script.remoteMediaModule.loadResourceAsString(
        resource,
        function (jsonString) {
            let data;
            try {
                data = JSON.parse(jsonString);
            } catch (e) {
                print("RemoteJSON: invalid JSON from " + url + ": " + e);
                return;
            }
            if (onLoaded) {
                try {
                    onLoaded(data);
                } catch (e) {
                    // prettier-ignore
                    print("RemoteJSON: error in onLoaded callback for " + url + ": " + e + "\n" + e.stack);
                }
            }
        },
        function (error) {
            print("RemoteJSON: failed to load " + url + ": " + error);
        },
    );
}

/**
 * Download an text file and pass it to onLoaded as options.fileString
 * Asynchronous: returns immediately, onLoaded is called once the download has finished
 * Does nothing (except log) if remote loading is not supported in this runtime
 * @param {Function} [onLoaded]       called with options once the file has loaded
 * @param {Object}   options          passed to onLoaded with options.fileString containing the loaded file string
 * @param {string}   options.fileName file URL
 */
function loadTextFile(onLoaded, options) {
    const url = resolveUrl(options.fileName);
    const resource = loadResource(url);
    if (!resource || typeof script.remoteMediaModule.loadResourceAsString !== "function") {
        return;
    }
    script.remoteMediaModule.loadResourceAsString(
        resource,
        function (string) {
            if (onLoaded) {
                try {
                    options.fileString = string;
                    onLoaded(options);
                } catch (e) {
                    print(
                        "RemoteTextFile: error in onLoaded callback for " +
                            url +
                            ": " +
                            e +
                            "\n" +
                            e.stack,
                    );
                }
            }
        },
        function (error) {
            print("RemoteTextFile: failed to load " + url + ": " + error);
        },
    );
}

script.loadTexture = loadTexture;
script.loadJson = loadJson;
script.loadTextFile = loadTextFile;

script.createEvent("OnStartEvent").bind(function () {
    global.inputUtils.warnIfMissing(script, ["internetModule", "remoteMediaModule", "textureUrl"]);
});
