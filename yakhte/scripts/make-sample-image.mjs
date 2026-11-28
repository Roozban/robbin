/**
 * Generates a large synthetic "blood smear" PNG for testing.
 *
 *   node scripts/make-sample-image.mjs [width] [height] [outputPath]
 *   node scripts/make-sample-image.mjs 4000 3000 sample-4000x3000.png
 *
 * Nothing is downloaded - the PNG is encoded here with zlib, which Node has
 * built in. The point is to have a genuinely big image to check that panning
 * and zooming stay smooth.
 */

import { createWriteStream } from "node:fs";
import { deflateSync } from "node:zlib";

const width = Number(process.argv[2] ?? 4000);
const height = Number(process.argv[3] ?? 3000);
const outputPath = process.argv[4] ?? `sample-${width}x${height}.png`;

/** Deterministic pseudo-random, so the same arguments give the same image. */
function makeRandom(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

const random = makeRandom(20251127);

// Scatter red cells, then a few larger stained white cells on top.
const redCells = [];
const redCellCount = Math.round((width * height) / 9000);
for (let i = 0; i < redCellCount; i += 1) {
  redCells.push({
    x: random() * width,
    y: random() * height,
    r: 18 + random() * 10,
  });
}

const whiteCells = [];
const whiteCellCount = Math.round((width * height) / 260000);
for (let i = 0; i < whiteCellCount; i += 1) {
  whiteCells.push({
    x: random() * width,
    y: random() * height,
    r: 34 + random() * 22,
  });
}

/** Simple spatial buckets, so we only test nearby cells per pixel. */
const CELL_SIZE = 64;
const columns = Math.ceil(width / CELL_SIZE);
const rows = Math.ceil(height / CELL_SIZE);
const buckets = Array.from({ length: columns * rows }, () => []);

function addToBuckets(list, kind) {
  for (const cell of list) {
    const minX = Math.max(0, Math.floor((cell.x - cell.r) / CELL_SIZE));
    const maxX = Math.min(columns - 1, Math.floor((cell.x + cell.r) / CELL_SIZE));
    const minY = Math.max(0, Math.floor((cell.y - cell.r) / CELL_SIZE));
    const maxY = Math.min(rows - 1, Math.floor((cell.y + cell.r) / CELL_SIZE));
    for (let gy = minY; gy <= maxY; gy += 1) {
      for (let gx = minX; gx <= maxX; gx += 1) {
        buckets[gy * columns + gx].push({ ...cell, kind });
      }
    }
  }
}
addToBuckets(redCells, "red");
addToBuckets(whiteCells, "white");

// One row of RGB pixels plus the PNG filter byte at the front.
const stride = width * 3 + 1;
const raw = Buffer.alloc(stride * height);

for (let y = 0; y < height; y += 1) {
  const rowStart = y * stride;
  raw[rowStart] = 0; // filter type: none
  const bucketRow = Math.floor(y / CELL_SIZE) * columns;

  for (let x = 0; x < width; x += 1) {
    // Pale lilac background with a little noise, like a stained slide.
    let r = 243 + random() * 6;
    let g = 236 + random() * 6;
    let b = 246 + random() * 6;

    for (const cell of buckets[bucketRow + Math.floor(x / CELL_SIZE)]) {
      const dx = x - cell.x;
      const dy = y - cell.y;
      const d = Math.sqrt(dx * dx + dy * dy);
      if (d > cell.r) continue;

      if (cell.kind === "red") {
        // Red cells are pale in the middle, like a doughnut.
        const edge = 1 - Math.abs(d / cell.r - 0.72) * 2.6;
        const strength = Math.max(0, Math.min(1, edge));
        r = r * (1 - strength) + 216 * strength;
        g = g * (1 - strength) + 168 * strength;
        b = b * (1 - strength) + 196 * strength;
      } else {
        const strength = Math.max(0, Math.min(1, (cell.r - d) / 6));
        const nucleus = d < cell.r * 0.62 ? 1 : 0;
        const target = nucleus ? [96, 64, 160] : [182, 150, 210];
        r = r * (1 - strength) + target[0] * strength;
        g = g * (1 - strength) + target[1] * strength;
        b = b * (1 - strength) + target[2] * strength;
      }
    }

    const offset = rowStart + 1 + x * 3;
    raw[offset] = r;
    raw[offset + 1] = g;
    raw[offset + 2] = b;
  }
}

/* --- minimal PNG writer -------------------------------------------- */

function chunk(type, data) {
  const length = Buffer.alloc(4);
  length.writeUInt32BE(data.length);
  const body = Buffer.concat([Buffer.from(type, "ascii"), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(body) >>> 0);
  return Buffer.concat([length, body, crc]);
}

const crcTable = (() => {
  const table = new Int32Array(256);
  for (let n = 0; n < 256; n += 1) {
    let c = n;
    for (let k = 0; k < 8; k += 1) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[n] = c;
  }
  return table;
})();

function crc32(buffer) {
  let c = -1;
  for (let i = 0; i < buffer.length; i += 1) {
    c = crcTable[(c ^ buffer[i]) & 0xff] ^ (c >>> 8);
  }
  return c ^ -1;
}

const ihdr = Buffer.alloc(13);
ihdr.writeUInt32BE(width, 0);
ihdr.writeUInt32BE(height, 4);
ihdr[8] = 8; // bit depth
ihdr[9] = 2; // colour type: truecolour
ihdr[10] = 0;
ihdr[11] = 0;
ihdr[12] = 0;

const png = Buffer.concat([
  Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
  chunk("IHDR", ihdr),
  chunk("IDAT", deflateSync(raw, { level: 6 })),
  chunk("IEND", Buffer.alloc(0)),
]);

const stream = createWriteStream(outputPath);
stream.write(png);
stream.end();
stream.on("close", () => {
  const mb = (png.length / 1024 / 1024).toFixed(1);
  console.log(`Wrote ${outputPath} (${width}x${height}, ${mb} MB)`);
});
