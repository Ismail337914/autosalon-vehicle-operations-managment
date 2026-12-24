// Writes app/geometry.css from lib/geometry.mjs.
// With --check it only verifies the rules and that the committed file is current (used by prebuild).
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { geometryCss, geometryErrors } from "../lib/geometry.mjs";

const target = fileURLToPath(new URL("../app/geometry.css", import.meta.url));
const errors = geometryErrors();
if (errors.length) {
  console.error(`✖ geometry:\n  ${errors.join("\n  ")}`);
  process.exit(1);
}
const css = geometryCss();
if (process.argv.includes("--check")) {
  let current = "";
  try {
    current = readFileSync(target, "utf8");
  } catch {}
  if (current !== css) {
    console.error("✖ app/geometry.css is out of date. Run `npm run geometry`.");
    process.exit(1);
  }
  console.log("✔ geometry OK");
} else {
  writeFileSync(target, css);
  console.log("✔ wrote app/geometry.css");
}
