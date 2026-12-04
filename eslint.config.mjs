import js from "@eslint/js";
import globals from "globals";
import tseslint from "typescript-eslint";
import { defineConfig } from "eslint/config";

export default defineConfig([
    // Generated or third-party files
    {
        ignores: [
            "**/node_modules/**",
            "**/dist/**",
            "LensStudio/Cache/**",
            "LensStudio/Workspaces/**",
            "LensStudio/Support/**",
        ],
    },

    // CameraKit folder
    {
        files: ["CameraKit/**/*.{ts,js}"],
        extends: [js.configs.recommended, tseslint.configs.recommended],
        languageOptions: {
            globals: globals.browser,
            parserOptions: { tsconfigRootDir: import.meta.dirname + "/CameraKit" },
        },
    },

    // Lens Studio folder: only lint files inside the LensStudio/Assets/Scripts/ folder
    {
        files: ["LensStudio/Assets/Scripts/**/*.js"],
        extends: [js.configs.recommended],
        languageOptions: {
            sourceType: "script",
            globals: {
                // add global variables here if ESLint shows a no-undef error for variables defined inside the Lens Studio environment
                script: "readonly",
                global: "writable",
                print: "readonly",
                require: "readonly",
                vec3: "readonly",
                vec4: "readonly",
                quat: "readonly",
                MeshBuilder: "readonly",
                MeshTopology: "readonly",
                MeshIndexType: "readonly",
                isNull: "readonly",
                requireAsset: "readonly",
            },
        },
    },

    // Variable declarations:
    // use const when the variable is never reassigned, otherwise use let, don't use var
    {
        files: ["**/*.{ts,js}"],
        rules: {
            "prefer-const": "error",
            "no-var": "error",
        },
    },
]);
