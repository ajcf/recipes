import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import sharp from "sharp";
import { preparePhoto, checkPhotos } from "../lib/photos.js";
test("shrinks, and removes location", async () => {
  const d = mkdtempSync(join(tmpdir(), "p-")), out = mkdtempSync(join(tmpdir(), "q-"));
  const raw = join(d, "raw.jpg");
  await sharp({ create: { width: 3000, height: 2000, channels: 3, background: "red" } })
    .withExif({ IFD3: { GPSLatitudeRef: "N", GPSLatitude: "51/1 30/1 0/1" } }).jpeg().toFile(raw);
  assert.ok((await sharp(raw).metadata()).exif);
  await assert.rejects(checkPhotos(d), /raw\.jpg/);
  await preparePhoto(raw, join(out, "x.jpg"));
  const m = await sharp(join(out, "x.jpg")).metadata();
  assert.equal(m.width, 1600); assert.equal(m.exif, undefined);
  assert.deepEqual(await checkPhotos(out), { "x.jpg": { width: 1600, height: 1067 } });
});
