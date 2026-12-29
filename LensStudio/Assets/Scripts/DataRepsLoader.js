// Loads the data representations (datareps.json) from a URL or a local file
// and spawns each element with the matching spawner script

// @input Component.ScriptComponent remoteMediaLoader
// @input Component.ScriptComponent sphereSpawner
// @input Component.ScriptComponent boxSpawner
// @input Component.ScriptComponent cylinderSpawner
// @input Component.ScriptComponent planeSpawner
// @input Component.ScriptComponent pyramidSpawner
// @input Component.ScriptComponent octahedronSpawner
// @input Component.ScriptComponent plusSpawner
// @input Component.ScriptComponent quadSpawner
// @input Component.ScriptComponent arcSpawner
// @input Component.ScriptComponent surfaceSpawner
// @input Component.ScriptComponent textSpawner

const LINE_WIDTH = 0.2; // width (cm) of the visualization type "line"

/**
 * Parse an attribute string of key:value pairs separated by ";" into an object
 * e.g. "angle:45;start:90" -> { angle: "45", start: "90" }
 * @param   {string} str attribute string
 * @returns {Object}     keys and values as strings, empty object if str is empty
 */
function parseKeyValuePairs(str) {
    const dict = {};
    if (!str) {
        return dict;
    }
    for (const keyValuePair of str.split(";")) {
        const idx = keyValuePair.indexOf(":");
        if (idx >= 0) {
            dict[keyValuePair.substring(0, idx).trim()] = keyValuePair.substring(idx + 1).trim();
        }
    }
    return dict;
}

/**
 * Spawn all elements of the scene selected by global.config.sceneIndex
 * @param {Array[]} data parsed datareps.json, one array of elements per scene
 */
function spawnDataReps(data) {
    for (const obj of data[global.config.sceneIndex]) {
        const type = obj.type.toLowerCase();
        const position = global.scaleUtils.toWorldScale(new vec3(obj.x, obj.y, obj.z));
        const color = obj.color ? global.colorUtils.toColor(obj.color) : undefined;
        let scale;
        let rotation = null;

        switch (type) {
            case "sphere": {
                if (obj.w !== obj.h || obj.w !== obj.d) {
                    print("Warning: sphere width, depth and height are not equal, using width");
                }

                scale = global.scaleUtils.toWorldScale(new vec3(obj.w, obj.h, obj.d));
                script.sphereSpawner.spawnObject({
                    position: position,
                    scale: scale,
                    color: color,
                });
                break;
            }

            case "box": {
                scale = global.scaleUtils.toWorldScale(new vec3(obj.w, obj.h, obj.d));
                script.boxSpawner.spawnObject({ position: position, scale: scale, color: color });
                break;
            }

            case "cylinder": {
                scale = global.scaleUtils.toWorldScale(new vec3(obj.w, obj.h, obj.d));
                script.cylinderSpawner.spawnObject({
                    position: position,
                    scale: scale,
                    color: color,
                });
                break;
            }

            case "pyramid":
            case "pyramid_down": {
                scale = global.scaleUtils.toWorldScale(new vec3(obj.w, obj.h, obj.d));
                if (type === "pyramid_down") {
                    rotation = quat.fromEulerAngles(Math.PI, 0, 0);
                }
                script.pyramidSpawner.spawnObject({
                    position: position,
                    rotation: rotation,
                    scale: scale,
                    color: color,
                });
                break;
            }

            case "octahedron": {
                scale = global.scaleUtils.toWorldScale(new vec3(obj.w, obj.h, obj.d));
                script.octahedronSpawner.spawnObject({
                    position: position,
                    scale: scale,
                    color: color,
                });
                break;
            }

            case "plus":
            case "cross": {
                scale = global.scaleUtils.toWorldScale(new vec3(obj.w, obj.h, obj.d));
                if (type === "cross") {
                    rotation = quat.fromEulerAngles(0, 0, Math.PI / 4);
                }
                script.plusSpawner.spawnObject({
                    position: position,
                    rotation: rotation,
                    scale: scale,
                    color: color,
                });
                break;
            }

            case "line": {
                const direction = global.scaleUtils.toWorldScale(new vec3(obj.w, obj.h, obj.d));
                const length = direction.length;
                scale = new vec3(LINE_WIDTH, length, LINE_WIDTH);
                if (length > 1e-6) {
                    rotation = quat.rotationFromTo(new vec3(0, 1, 0), direction.normalize());
                }
                script.boxSpawner.spawnObject({
                    position: position,
                    rotation: rotation,
                    scale: scale,
                    color: color,
                });
                break;
            }

            case "area": {
                const upperRight = position.add(
                    global.scaleUtils.toWorldScale(new vec3(obj.w, obj.h, obj.d).uniformScale(0.5)),
                );
                const upperLeft = position.add(
                    global.scaleUtils.toWorldScale(
                        new vec3(obj.w, obj.h, obj.d).uniformScale(-0.5),
                    ),
                );
                const lowerLeft = new vec3(upperLeft.x, 0, upperLeft.z);
                const lowerRight = new vec3(upperRight.x, 0, upperRight.z);
                script.quadSpawner.spawnQuad({
                    corners: [upperLeft, upperRight, lowerRight, lowerLeft],
                    color: color,
                });
                break;
            }

            case "arc": {
                const kvs = parseKeyValuePairs(obj.asset);
                let ratio = parseFloat(kvs.ratio);
                if (isNaN(ratio)) {
                    print("Warning: arc ratio missing or invalid, using default value 0.5");
                    ratio = 0.5;
                }
                let startAngle = parseFloat(kvs.start);
                if (isNaN(startAngle)) {
                    print("Warning: arc start angle missing or invalid, using default value 0");
                    startAngle = 0;
                }
                let sweepAngle = parseFloat(kvs.angle);
                if (isNaN(sweepAngle) || sweepAngle === 0) {
                    print("Warning: arc start angle missing or invalid, using default value 90");
                    sweepAngle = 90;
                }
                if (obj.w !== obj.d) {
                    print("Warning: arc width and depth are not equal, using width");
                }

                const outerRadius = global.scaleUtils.toWorldScale(obj.w / 2);
                script.arcSpawner.spawnArc({
                    position: position,
                    outerRadius: outerRadius,
                    innerRadius: outerRadius * ratio,
                    height: global.scaleUtils.toWorldScale(obj.h),
                    startAngle: startAngle,
                    sweepAngle: sweepAngle,
                    color: color,
                });
                break;
            }

            case "surface": {
                script.surfaceSpawner.spawnSurface({
                    fileName: obj.asset,
                });
                break;
            }

            case "text": {
                scale = global.scaleUtils.toWorldScale(obj.h);

                if (obj.h === 0) {
                    // flat for height = 0, upright for depth = 0
                    rotation = quat.fromEulerAngles(-Math.PI / 2, 0, 0);
                    scale = global.scaleUtils.toWorldScale(obj.d);
                }

                script.textSpawner.spawnText({
                    position: position,
                    rotation: rotation,
                    scale: scale,
                    color: color,
                    text: obj.asset,
                });
                break;
            }

            case "image": {
                rotation = quat.fromEulerAngles(0, 0, 0);
                scale = global.scaleUtils.toWorldScale(new vec3(obj.w, obj.h, obj.d));
                if (obj.d === 0) {
                    // upright for depth = 0, flat for height = 0
                    // for flat images: swap d and h, because the plane in Lens Studio has extensions in width & height
                    scale = global.scaleUtils.toWorldScale(new vec3(obj.w, obj.d, obj.h));
                    rotation = quat.fromEulerAngles(Math.PI / 2, 0, 0);
                }
                script.planeSpawner.spawnPlaneOfType(type, {
                    position: position,
                    rotation: rotation,
                    scale: scale,
                    textureName: obj.asset,
                });
                break;
            }

            case "xz": {
                scale = global.scaleUtils.toWorldScale(new vec3(obj.w, obj.h, obj.d));
                script.planeSpawner.spawnPlaneOfType(type, {
                    position: position,
                    scale: scale,
                    textureName: obj.asset,
                });
                break;
            }

            case "xy":
            case "-xy":
            case "zy":
            case "-zy": {
                // plane origin is at the lower edge -> shift up by half the height
                position.y += 0.5 * global.scaleUtils.toWorldScale(obj.h);

                // swap d and h, because the plane in Lens Studio has extensions in width & height
                scale = global.scaleUtils.toWorldScale(new vec3(obj.w, obj.d, obj.h));
                script.planeSpawner.spawnPlaneOfType(type, {
                    position: position,
                    scale: scale,
                    textureName: obj.asset,
                });
                break;
            }

            default: {
                if (script.planeSpawner.flatLegendPattern.test(type)) {
                    scale = global.scaleUtils.toWorldScale(new vec3(obj.w, obj.h, obj.d));
                    script.planeSpawner.spawnPlaneOfType(type, {
                        position: position,
                        scale: scale,
                        textureName: obj.asset,
                    });
                } else if (script.planeSpawner.uprightLegendPattern.test(type)) {
                    // plane origin is at the lower edge -> shift up by half the height
                    position.y += 0.5 * global.scaleUtils.toWorldScale(obj.h);
                    // swap d and h, because the plane in Lens Studio has extensions in width & height
                    scale = global.scaleUtils.toWorldScale(new vec3(obj.w, obj.d, obj.h));
                    script.planeSpawner.spawnPlaneOfType(type, {
                        position: position,
                        scale: scale,
                        textureName: obj.asset,
                    });
                } else {
                    print("Warning: unknown data rep type " + type);
                }
            }
        }
    }
}

function onStart() {
    global.inputUtils.warnIfMissing(script, [
        "remoteMediaLoader",
        "sphereSpawner",
        "boxSpawner",
        "cylinderSpawner",
        "planeSpawner",
        "pyramidSpawner",
        "octahedronSpawner",
        "plusSpawner",
        "quadSpawner",
        "arcSpawner",
        "surfaceSpawner",
        "textSpawner",
    ]);

    if (global.config.useUrl) {
        script.remoteMediaLoader.loadJson(global.config.jsonUrl, spawnDataReps);
    } else {
        const jsonString = global.config.jsonFile.getString();
        const data = JSON.parse(jsonString);
        spawnDataReps(data);
    }
}

script.createEvent("OnStartEvent").bind(onStart);
