// Builds a colored mesh read from a .ply file
// Textures come from planeTextures or, with global.config.useUrl, from a URL

// @input Component.ScriptComponent remoteMediaLoader
// @input Asset.Material material
// @input Component.ScriptComponent sphereSpawner

// Splits the multi-line text into an array of strings, each containing one line
function getLines(text) {
    return text.split(/\r?\n/); // matches \r\n and \n
}

// returns true if the string contains the expression, e.g. str = "vertex", expression = "rt" -> returns true
function contains(str, expression) {
    return str.indexOf(expression) !== -1;
}

// returns the last number on the line
function getNumber(line) {
    const words = line.split(" ");
    return Number(words[words.length - 1]);
}

/**
 * calls RemoteMediaLoader to load a .ply file passed in asset.fileName, then spawn the surface through a callback
 * @param   {Object}      options
 * @param   {string}      [options.fileName] name of the .ply file
 */
function spawnSurface(options) {
    script.remoteMediaLoader.loadTextFile(spawnSurfaceFromFile, options);
}

/**
 * Spawns the surface, used as a callback for RemoteMediaLoader
 * @param   {Object}      options
 * @param   {string}      options.fileString string containing the content of the .ply file
 * @returns {SceneObject}                    the spawned instance
 */
function spawnSurfaceFromFile(options) {
    const lines = getLines(options.fileString);
    const idx_v = options.fileString.indexOf("element vertex");

    if (idx_v == -1) {
        print("Warning: surface does not contain any vertices, skipping surface");
        return;
    }

    let vertex_num;
    let face_num = 0;
    let vertex_start_idx;
    let color_counter = 0;

    // process header information
    for (let i = 0; i < lines.length; ++i) {
        const line = lines[i];
        if (contains(line, "element vertex")) {
            vertex_num = getNumber(line);
            continue;
        }
        if (contains(line, "element face")) {
            face_num = getNumber(line);
            continue;
        }

        if (contains(line, "red") || contains(line, "green") || contains(line, "blue")) {
            color_counter++;
        }

        if (contains(line, "end_header")) {
            vertex_start_idx = i + 1;
            break;
        }
    }

    const builder = new MeshBuilder([
        { name: "position", components: 3 },
        { name: "color", components: 4 },
    ]);

    builder.topology = MeshTopology.Triangles;
    builder.indexType = MeshIndexType.UInt16;

    const vertices = [];

    for (let i = vertex_start_idx; i < vertex_num + vertex_start_idx; ++i) {
        const line = lines[i];
        const numbers = line.split(" ");
        const x = global.scaleUtils.toWorldScale(Number(numbers[0]));
        const y = global.scaleUtils.toWorldScale(Number(numbers[1]));
        const z = global.scaleUtils.toWorldScale(Number(numbers[2]));

        let r = 1;
        let g = 1;
        let b = 1;

        if (color_counter == 3) {
            r = Number(numbers[3]) / 255;
            g = Number(numbers[4]) / 255;
            b = Number(numbers[5]) / 255;
        }

        if (face_num !== 0) {
            // mesh
            vertices.push(x, y, z);
            vertices.push(r, g, b, 1);
        } else {
            // point cloud
            script.sphereSpawner.spawnObject({
                position: new vec3(x, y, z),
                scale: 0.5,
                color: new vec4(r, g, b, 1),
            });
        }
    }

    builder.appendVerticesInterleaved(vertices);

    const face_start_idx = vertex_start_idx + vertex_num;

    if (face_num !== 0) {
        // mesh
        for (let i = face_start_idx; i < face_num + face_start_idx; ++i) {
            const line = lines[i];
            const numbers = line.split(" ");
            const n = Number(numbers[0]);

            if (n == 3) {
                const i = Number(numbers[1]);
                const j = Number(numbers[2]);
                const k = Number(numbers[3]);

                builder.appendIndices([i, j, k]);
            }
        }
        builder.updateMesh();

        const obj = global.scene.createSceneObject("Surface");
        const rmv = obj.createComponent("Component.RenderMeshVisual");
        rmv.mesh = builder.getMesh();

        // the material must have a surface color node connected to the base color node, see https://docs.lensstudio.com/develop/foundation/lens-studio-workflow/scene-set-up/procedural-mesh
        rmv.mainMaterial = script.material;
        return obj;
    }
}

script.spawnSurface = spawnSurface;

script.createEvent("OnStartEvent").bind(function () {
    global.inputUtils.warnIfMissing(script, ["remoteMediaLoader", "material", "sphereSpawner"]);
});
