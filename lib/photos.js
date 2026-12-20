import { mkdtempSync, readdirSync, rmSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { tmpdir } from "node:os";
import { join } from "node:path";
import sharp from "sharp";

/** Saves a resized JPEG with no hidden details (sharp drops them unless asked to keep them). */
export async function preparePhoto(input, output) {
  const tmp = mkdtempSync(join(tmpdir(), "photo-"));
  try {
    let file = input;
    if (/\.hei[cf]$/i.test(input)) { // iPhone photos: macOS can read them, sharp can't
      file = join(tmp, "photo.jpg");
      execFileSync("sips", ["-s", "format", "jpeg", input, "--out", file], { stdio: "ignore" });
    }
    await sharp(file).rotate().resize({ width: 1600, height: 1600, fit: "inside", withoutEnlargement: true })
      .flatten({ background: "#fff" }).jpeg({ quality: 78, mozjpeg: true }).toFile(output);
  } finally { rmSync(tmp, { recursive: true }); }
}

/** Sizes of every photo. Throws if one still has hidden details, such as its location. */
export async function checkPhotos(dir) {
  const sizes = {};
  for (const file of readdirSync(dir).filter(f => !f.startsWith("."))) {
    let m;
    try { m = await sharp(join(dir, file)).metadata(); } catch { throw new Error(`photos/${file} can't be read as a photo. Add photos with: npm run photo`); }
    if (m.exif || m.xmp || m.iptc) throw new Error(`photos/${file} still has hidden details, which can include where it was taken. Remove it and add it with: npm run photo`);
    sizes[file] = { width: m.width, height: m.height };
  }
  return sizes;
}
