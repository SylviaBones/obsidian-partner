// Runs during `npm version patch` (or minor / major): copies the new version from
// package.json into manifest.json, so the Release workflow's tag check always passes.
import { readFileSync, writeFileSync } from "fs";

const version = process.env.npm_package_version;
const manifest = JSON.parse(readFileSync("manifest.json", "utf8"));
manifest.version = version;
writeFileSync("manifest.json", JSON.stringify(manifest, null, 2) + "\n");
console.log(`manifest.json is now ${version}`);
