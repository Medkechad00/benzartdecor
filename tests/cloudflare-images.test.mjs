import { test } from "node:test";
import assert from "node:assert/strict";
import sharp from "sharp";
import { reencodeWithImages, uploadFormat, stripWebpMetadata, webpChunks, uploadByteLimit } from "../cloudflare/images.mjs";

const source = (width = 64, height = 32) => sharp({ create: { width, height, channels: 3, background: "#b19b75" } });
// An injected decoder verifies the contract in Node; this is not the hosted Images binding.
const binding = {
  async info(stream) {
    const bytes = Buffer.from(await new Response(stream).arrayBuffer());
    const m = await sharp(bytes, { failOn: "warning" }).metadata();
    return { format: "image/" + m.format, width: m.width, height: m.height, fileSize: bytes.length };
  },
  input(stream) {
    const bytes = new Response(stream).arrayBuffer();
    let transform;
    return {
      transform(value) { transform = value; return this; },
      async output(options) {
        assert.deepEqual(transform, { width: 1800, height: 1800, fit: "scale-down" });
        assert.deepEqual(options, { format: "image/webp", quality: 84, anim: false });
        const data = await sharp(await bytes, { failOn: "warning" }).rotate()
          .resize({ width: 1800, height: 1800, fit: "inside", withoutEnlargement: true })
          .withMetadata().webp({ quality: 84 }).toBuffer();
        return { response: () => new Response(data, { headers: { "Content-Type": "image/webp" } }) };
      },
    };
  },
};

test("Images candidate: real Node decoding, WebP encoding, scale down and metadata stripping", async () => {
  for (const type of ["jpeg", "png", "webp"]) {
    const input = await source(2400, 1200)[type]().toBuffer();
    const result = await reencodeWithImages(input, binding);
    const meta = await sharp(result.data).metadata();
    assert.equal(meta.format, "webp"); assert.equal(meta.width, 1800); assert.equal(meta.height, 900);
    assert.equal(meta.exif, undefined); assert.equal(meta.icc, undefined); assert.equal(meta.xmp, undefined);
    assert.deepEqual(result.info, { width: 1800, height: 900 });
  }
  const small = await reencodeWithImages(await source().png().toBuffer(), binding);
  assert.deepEqual(small.info, { width: 64, height: 32 });
  const alpha = await sharp({ create: { width: 32, height: 16, channels: 4,
    background: { r: 80, g: 50, b: 20, alpha: 0.2 } } }).png().toBuffer();
  const transparent = await reencodeWithImages(alpha, binding);
  assert.equal((await sharp(transparent.data).metadata()).hasAlpha, true);
});

test("Images candidate: reject disguised, empty, oversized and truncated inputs", async () => {
  const png = await source().png().toBuffer(), webp = await source().webp().toBuffer();
  for (const bytes of [Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"/>'), Buffer.alloc(0),
    Buffer.alloc(uploadByteLimit + 1), png.subarray(0, png.length - 1), webp.subarray(0, webp.length - 1)]) {
    await assert.rejects(reencodeWithImages(bytes, binding));
  }
  const corrupt = Buffer.from(png); corrupt[45] ^= 255;
  await assert.rejects(reencodeWithImages(corrupt, binding));
});

test("Images candidate: reject PNG/WebP animation before invoking decoder", async () => {
  const png = await source().png().toBuffer();
  const chunk = Buffer.alloc(20); chunk.writeUInt32BE(8); chunk.write("acTL", 4);
  const animated = Buffer.concat([png.subarray(0, 33), chunk, png.subarray(33)]);
  assert.throws(() => uploadFormat(animated));
  const webp = await source().withMetadata().webp().toBuffer();
  const vp8x = webpChunks(webp).find((c) => c.type === "VP8X");
  assert.ok(vp8x); webp[vp8x.start + 8] |= 2;
  assert.throws(() => uploadFormat(webp));
});

test("Images candidate: decoded format and pixel budget cannot be bypassed by a valid signature", async () => {
  const png = await source().png().toBuffer();
  for (const info of [{ format: "image/svg+xml" }, { format: "image/png", width: 5001, height: 5000 }]) {
    await assert.rejects(reencodeWithImages(png, { info: async () => info, input: () => assert.fail("Must not encode") }));
  }
});

test("Images candidate: binding errors do not fall back to original bytes", async () => {
  const png = await source().png().toBuffer();
  await assert.rejects(reencodeWithImages(png, { info: async () => { throw Error("Decode unavailable"); } }));
  assert.throws(() => stripWebpMetadata(png));
});
