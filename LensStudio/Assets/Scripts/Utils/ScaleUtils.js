// Reusable scale helpers, exposed as `global.scaleUtils`
// Place this on a SceneObject near the top of the scene hierarchy so it initializes before any script that calls it

const WORLD_SCALE = 100; // converts from units of the json (m) to units in Lens Studio (cm)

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

global.scaleUtils = {
    toWorldScale: toWorldScale,
};
