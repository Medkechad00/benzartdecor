import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import ts from "typescript";
import sharp from "sharp";

const require = createRequire(import.meta.url), module = { exports: {} };
new Function("require", "module", "exports", ts.transpileModule(readFileSync("lib/image-reencode.ts", "utf8"), {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true },
}).outputText)(require, module, module.exports);

test("Node/Netlify: upload stays WebP without metadata; public crops stay AVIF", async () => {
  const bytes = await sharp({ create: { width: 2400, height: 1600, channels: 3, background: "#b19b75" } })
    .withMetadata().jpeg().toBuffer();
  const upload = await module.exports.reencodeUpload(bytes);
  const meta = await sharp(upload.data).metadata();
  assert.equal(meta.format, "webp"); assert.equal(meta.width, 1800); assert.equal(meta.height, 1200);
  assert.equal(meta.exif, undefined); assert.equal(meta.icc, undefined);
  const cropped = await module.exports.cropPublicPhoto(new Blob([upload.data]), 400, 4 / 3, 40);
  const crop = await sharp(cropped).metadata();
  assert.equal(crop.format, "heif"); assert.equal(crop.compression, "av1");
  assert.equal(crop.width, 400); assert.equal(crop.height, 300);
  await assert.rejects(module.exports.reencodeUpload(Buffer.from("invalid")));
});
