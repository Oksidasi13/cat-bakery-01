// SPDX-License-Identifier: MIT
// Caught at the Counter: a tabby chef, paw raised in a "shh", runs the
// Christmas bakery alone at night — CLOSED sign up, oven glowing with
// mince pies, flour paw prints everywhere, gingerbread on the counter.
// The picture ships as entry.png beside this file; this program checks
// it really is a 1024x1024 PNG within the size limit, then copies it out.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const png = readFileSync(join(here, "entry.png"));

const signature = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
if (png.length < 33 || signature.some((byte, i) => png[i] !== byte)) {
  throw new Error("entry.png is not a PNG file");
}
if (png.toString("ascii", 12, 16) !== "IHDR") {
  throw new Error("entry.png has no IHDR chunk");
}
const width = png.readUInt32BE(16);
const height = png.readUInt32BE(20);
if (width !== 1024 || height !== 1024) {
  throw new Error(`entry.png must be 1024x1024, got ${width}x${height}`);
}
if (png.length > 1024 * 1024) {
  throw new Error(`entry.png must be at most 1 MiB, got ${png.length} bytes`);
}
if (png.toString("ascii", png.length - 8, png.length - 4) !== "IEND") {
  throw new Error("entry.png is truncated: no IEND chunk at the end");
}

const outputDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
mkdirSync(outputDir, { recursive: true });
writeFileSync(join(outputDir, "entry.png"), png);
