// Meme Sprint 3: AI Agent Goes Rogue — entry program.
// Copies the committed meme image to the output directory, after validating
// it against the competition gate: a whole PNG, at most 1 MiB, 1024x1024.
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
const src = join(repoRoot, "entry.png");
const dst = join(outDir, "entry.png");

// Validate the committed image before handing it in.
const buf = readFileSync(src);
const PNG_SIG = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
if (!buf.subarray(0, 8).equals(PNG_SIG)) throw new Error("entry.png is not a PNG");
if (buf.length > 1048576) throw new Error(`entry.png is ${buf.length} bytes, over the 1 MiB cap`);
// IHDR: width at bytes 16-19, height at bytes 20-23 (big-endian).
const width = buf.readUInt32BE(16);
const height = buf.readUInt32BE(20);
if (width !== 1024 || height !== 1024) {
  throw new Error(`entry.png is ${width}x${height}, expected 1024x1024`);
}

mkdirSync(outDir, { recursive: true });
copyFileSync(src, dst);

// Read-back validation: the handed-in file must be byte-identical.
const out = readFileSync(dst);
if (!out.equals(buf)) throw new Error("output entry.png differs from the committed image");
console.log(`wrote ${dst} (${buf.length} bytes, ${width}x${height})`);
