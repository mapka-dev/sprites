import node from "@chyzwar/oxlint-config/node";
import { defineConfig } from "oxlint";

export default defineConfig({
  extends: [node],
  ignorePatterns: [
    ".yarn/**",
    // Ported third-party algorithms
    "packages/shelf-pack/src/index.js",
    "packages/sprites-generate/src/metadata.js",
  ],
});
