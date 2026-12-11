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
// @input Component.ScriptComponent textSpawner

const WORLD_SCALE = 100; // converts from units of the json (m) to units in Lens Studio (cm)
const LINE_WIDTH = 0.2; // width (cm) of the visualization type "line"

/**
 * Convert a value (m) into Lens Studio world-space (cm) by applying WORLD_SCALE
 * @param   {number|vec3} value a plain number or a vec3
 * @returns {number|vec3}       value in cm
 */
function toWorldScale(value) {
    if (typeof value === "number") {
        return value * WORLD_SCALE;
    }
    return value.uniformScale(WORLD_SCALE);
}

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
    // TODO: generalize code for array with several elements (stage & scenes)
    for (const obj of data[global.config.sceneIndex]) {
        // TODO: implement upper case stage elements separately
        const type = obj.type.toLowerCase();
        const position = toWorldScale(new vec3(obj.x, obj.y, obj.z));
        const color = obj.color ? global.colorUtils.toColor(obj.color) : undefined;
        let scale;
        let rotation = null;

        switch (type) {
            case "sphere": {
                if (obj.w !== obj.h || obj.w !== obj.d) {
                    print("Warning: sphere width, depth and height are not equal, using width");
                }

                // TODO: enable spheres with different width, height, depth
                scale = toWorldScale(obj.w);
                script.sphereSpawner.spawnObject({
                    position: position,
                    scale: scale,
                    color: color,
                });
                break;
            }

            case "box": {
                scale = toWorldScale(new vec3(obj.w, obj.h, obj.d));
                script.boxSpawner.spawnObject({ position: position, scale: scale, color: color });
                break;
            }

            case "cylinder": {
                scale = toWorldScale(new vec3(obj.w, obj.h, obj.d));
                script.cylinderSpawner.spawnObject({
                    position: position,
                    scale: scale,
                    color: color,
                });
                break;
            }

            case "pyramid":
            case "pyramid_down": {
                scale = toWorldScale(new vec3(obj.w, obj.h, obj.d));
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
                scale = toWorldScale(new vec3(obj.w, obj.h, obj.d));
                script.octahedronSpawner.spawnObject({
                    position: position,
                    scale: scale,
                    color: color,
                });
                break;
            }

            case "plus":
            case "cross": {
                scale = toWorldScale(new vec3(obj.w, obj.h, obj.d));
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
                const direction = toWorldScale(new vec3(obj.w, obj.h, obj.d));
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
                    toWorldScale(new vec3(obj.w, obj.h, obj.d).uniformScale(0.5)),
                );
                const upperLeft = position.add(
                    toWorldScale(new vec3(obj.w, obj.h, obj.d).uniformScale(-0.5)),
                );
                // TODO: add y offset of xz plane, or check if offset is always at 0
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
                const ratio = parseFloat(kvs.ratio);
                // TODO: add default values instead of skipping rendering
                if (isNaN(ratio)) {
                    print("Warning: arc ratio missing or invalid, skipping arc");
                    break;
                }
                const startAngle = parseFloat(kvs.start);
                if (isNaN(startAngle)) {
                    print("Warning: arc start angle missing or invalid, skipping arc");
                    break;
                }
                const sweepAngle = parseFloat(kvs.angle);
                if (isNaN(sweepAngle) || sweepAngle === 0) {
                    print("Warning: arc start angle missing or invalid, skipping arc");
                    break;
                }
                if (obj.w !== obj.d) {
                    print("Warning: arc width and depth are not equal, using width");
                }

                const outerRadius = toWorldScale(obj.w / 2);
                script.arcSpawner.spawnArc({
                    position: position,
                    outerRadius: outerRadius,
                    innerRadius: outerRadius * ratio,
                    height: toWorldScale(obj.h),
                    startAngle: startAngle,
                    sweepAngle: sweepAngle,
                    color: color,
                });
                break;
            }

            case "text": {
                scale = toWorldScale(obj.h);

                if (obj.h === 0) {
                    // flat for height = 0, upright for depth = 0
                    rotation = quat.fromEulerAngles(-Math.PI / 2, 0, 0);
                    scale = toWorldScale(obj.d);
                }

                script.textSpawner.spawnObject({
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
                scale = toWorldScale(new vec3(obj.w, obj.h, obj.d));
                if (obj.d === 0) {
                    // upright for depth = 0, flat for height = 0
                    // for flat images: swap d and h, because the plane in Lens Studio has extensions in width & height
                    scale = toWorldScale(new vec3(obj.w, obj.d, obj.h));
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
                scale = toWorldScale(new vec3(obj.w, obj.h, obj.d));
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
                position.y += 0.5 * toWorldScale(obj.h);

                // swap d and h, because the plane in Lens Studio has extensions in width & height
                scale = toWorldScale(new vec3(obj.w, obj.d, obj.h));
                script.planeSpawner.spawnPlaneOfType(type, {
                    position: position,
                    scale: scale,
                    textureName: obj.asset,
                });
                break;
            }

            default: {
                if (script.planeSpawner.flatLegendPattern.test(type)) {
                    scale = toWorldScale(new vec3(obj.w, obj.h, obj.d));
                    script.planeSpawner.spawnPlaneOfType(type, {
                        position: position,
                        scale: scale,
                        textureName: obj.asset,
                    });
                } else if (script.planeSpawner.uprightLegendPattern.test(type)) {
                    // TODO: document this in the repository
                    // plane origin is at the lower edge -> shift up by half the height
                    position.y += 0.5 * toWorldScale(obj.h);
                    // swap d and h, because the plane in Lens Studio has extensions in width & height
                    scale = toWorldScale(new vec3(obj.w, obj.d, obj.h));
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
