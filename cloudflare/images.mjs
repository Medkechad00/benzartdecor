import { Buffer } from "node:buffer";
import { crc32 } from "node:zlib";

export const uploadByteLimit = 8 * 1024 * 1024;
const invalid = () => { throw Error("Invalid image"); };
const ascii = (bytes, start, end) => bytes.toString("ascii", start, end);

export function webpChunks(bytes) {
  if (bytes.length < 20 || ascii(bytes, 0, 4) !== "RIFF" || ascii(bytes, 8, 12) !== "WEBP" ||
      bytes.readUInt32LE(4) + 8 !== bytes.length) invalid();
  const chunks = [];
  let cursor = 12, images = 0;
  while (cursor < bytes.length) {
    if (chunks.length >= 4096) invalid();
    if (cursor + 8 > bytes.length) invalid();
    const type = ascii(bytes, cursor, cursor + 4), length = bytes.readUInt32LE(cursor + 4);
    const end = cursor + 8 + length + (length & 1);
    if (end > bytes.length) invalid();
    if (["ANIM", "ANMF"].includes(type)) invalid();
    if (type === "VP8X" && (length !== 10 || (bytes[cursor + 8] & 2))) invalid();
    if (["VP8 ", "VP8L"].includes(type)) { if (length < 5) invalid(); images++; }
    chunks.push({ type, start: cursor, end });
    cursor = end;
  }
  if (images !== 1) invalid();
  return chunks;
}

// Structural checks complement the binding's real decoder; they never replace it.
export function uploadFormat(input) {
  const bytes = Buffer.isBuffer(input) ? input : Buffer.from(input);
  if (!bytes.length || bytes.length > uploadByteLimit) invalid();
  if (bytes.length >= 4 && bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255) {
    if (bytes[bytes.length - 2] !== 255 || bytes[bytes.length - 1] !== 217) invalid();
    return "image/jpeg";
  }
  if (bytes.subarray(0, 8).equals(Buffer.from([137,80,78,71,13,10,26,10]))) {
    let cursor = 8, image = false, ended = false, chunks = 0;
    while (cursor < bytes.length) {
      if (++chunks > 4096) invalid();
      if (cursor + 12 > bytes.length) invalid();
      const length = bytes.readUInt32BE(cursor), type = ascii(bytes, cursor + 4, cursor + 8);
      if (cursor + length + 12 > bytes.length || ["acTL", "fcTL", "fdAT"].includes(type)) invalid();
      if (crc32(bytes.subarray(cursor + 4, cursor + length + 8)) !== bytes.readUInt32BE(cursor + length + 8)) invalid();
      if (cursor === 8 && (type !== "IHDR" || length !== 13)) invalid();
      if (type === "IDAT") image = true;
      cursor += length + 12;
      if (type === "IEND") { if (length !== 0 || cursor !== bytes.length) invalid(); ended = true; }
    }
    if (!image || !ended) invalid();
    return "image/png";
  }
  if (ascii(bytes, 0, 4) === "RIFF") { webpChunks(bytes); return "image/webp"; }
  invalid();
}

// The Images binding has no metadata:none option. Keep pixel/alpha chunks only.
export function stripWebpMetadata(input) {
  const bytes = Buffer.isBuffer(input) ? input : Buffer.from(input), parts = [];
  for (const chunk of webpChunks(bytes)) {
    if (!["VP8X", "ALPH", "VP8 ", "VP8L"].includes(chunk.type)) continue;
    const clean = Buffer.from(bytes.subarray(chunk.start, chunk.end));
    if (chunk.type === "VP8X") clean[8] &= 0x10; // retain alpha, remove metadata flags
    parts.push(clean);
  }
  const payload = Buffer.concat(parts), header = Buffer.alloc(12);
  header.write("RIFF"); header.writeUInt32LE(payload.length + 4, 4); header.write("WEBP", 8);
  return Buffer.concat([header, payload]);
}

const stream = (bytes) => new Blob([new Uint8Array(bytes)]).stream();
function dimensions(info, maximum) {
  if (!Number.isInteger(info.width) || !Number.isInteger(info.height) || info.width < 1 || info.height < 1 ||
      info.width * info.height > maximum) invalid();
}
async function boundedBytes(response, format = "image/webp") {
  if (!response.ok || response.headers.get("content-type")?.split(";")[0] !== format) invalid();
  const reader = response.body?.getReader();
  if (!reader) invalid();
  const parts = []; let size = 0;
  try {
    for (;;) {
      const { done, value } = await reader.read(); if (done) break;
      size += value.length;
      if (size > uploadByteLimit) { await reader.cancel(); invalid(); }
      parts.push(Buffer.from(value));
    }
  } finally { reader.releaseLock(); }
  return Buffer.concat(parts);
}

export async function reencodeWithImages(input, images) {
  const bytes = Buffer.isBuffer(input) ? input : Buffer.from(input), format = uploadFormat(bytes);
  const meta = await images.info(stream(bytes));
  if (meta.format !== format) invalid();
  dimensions(meta, 25000000);
  const result = await images.input(stream(bytes))
    .transform({ width: 1800, height: 1800, fit: "scale-down" })
    .output({ format: "image/webp", quality: 84, anim: false });
  const data = stripWebpMetadata(await boundedBytes(result.response()));
  const info = await images.info(stream(data));
  if (info.format !== "image/webp") invalid();
  dimensions(info, 1800 * 1800);
  if (info.width > 1800 || info.height > 1800 || Math.max(info.width, info.height) > Math.max(meta.width, meta.height)) invalid();
  return { data, info: { width: info.width, height: info.height } };
}

// Called only after the public Storage read has checked publication.
export async function cropWithImages(photo, requestedWidth, ratio, quality, images) {
  if (photo.size > uploadByteLimit) invalid();
  const meta = await images.info(photo.stream());
  if (!["image/jpeg", "image/png", "image/webp"].includes(meta.format)) invalid();
  dimensions(meta, 25000000);
  const width = Math.min(requestedWidth, meta.width, Math.floor(meta.height * ratio));
  const height = Math.max(1, Math.round(width / ratio));
  if (width < 1) invalid();
  const result = await images.input(photo.stream()).transform({ width, height, fit: "cover" })
    .output({ format: "image/avif", quality, anim: false });
  return boundedBytes(result.response(), "image/avif");
}
