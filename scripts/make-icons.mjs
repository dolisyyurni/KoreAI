import { mkdirSync, writeFileSync } from "node:fs";
import { deflateSync } from "node:zlib";

const crcTable = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});
function crc32(data) {
  let c = 0xffffffff;
  for (const byte of data) c = crcTable[(c ^ byte) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
function chunk(type, data) {
  const body = Buffer.concat([Buffer.from(type), data]);
  const out = Buffer.alloc(body.length + 8);
  out.writeUInt32BE(data.length, 0);
  body.copy(out, 4);
  out.writeUInt32BE(crc32(body), body.length + 4);
  return out;
}

function png(size) {
  const scale = 4;
  const high = size * scale;
  const pixels = Buffer.alloc(high * high * 4);
  const cx = high / 2;
  const cy = high / 2;
  const eyeWidth = high * 0.39;
  const eyeHeight = high * 0.23;
  const stroke = high * 0.055;
  const pupilRadius = high * 0.115;
  const irisRadius = high * 0.075;

  const purple = [139, 92, 246, 255]; 
  const darkPurple = [91, 33, 182, 255]; 
  const white = [255, 255, 255, 255]; 

  for (let y = 0; y < high; y++) {
    for (let x = 0; x < high; x++) {
      const dx = (x + 0.5 - cx) / eyeWidth;
      const dy = (y + 0.5 - cy) / eyeHeight;
      if (Math.abs(dx) > 1) continue;

      const edge = 1 - dx * dx;
      const inside = Math.abs(dy) <= edge;
      const nearEdge = Math.abs(Math.abs(dy) - edge) <= stroke / eyeHeight;
      const dist = Math.hypot(x + 0.5 - cx, y + 0.5 - cy);
      let color = null;

      if (inside) color = white;
      if (nearEdge) color = purple;
      if (dist <= pupilRadius) color = darkPurple;
      if (dist <= irisRadius) color = purple;

      if (color) {
        const i = (y * high + x) * 4;
        pixels.set(color, i);
      }
    }
  }

  const rows = [];
  for (let y = 0; y < size; y++) {
    const row = Buffer.alloc(1 + size * 4);
    for (let x = 0; x < size; x++) {
      const sum = [0, 0, 0, 0];
      for (let sy = 0; sy < scale; sy++) {
        for (let sx = 0; sx < scale; sx++) {
          const i = (((y * scale + sy) * high) + (x * scale + sx)) * 4;
          for (let c = 0; c < 4; c++) sum[c] += pixels[i + c];
        }
      }
      const out = 1 + x * 4;
      for (let c = 0; c < 4; c++) row[out + c] = Math.round(sum[c] / (scale * scale));
    }
    rows.push(row);
  }

  const header = Buffer.alloc(13);
  header.writeUInt32BE(size, 0);
  header.writeUInt32BE(size, 4);
  header.set([8, 6], 8); 
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk("IHDR", header),
    chunk("IDAT", deflateSync(Buffer.concat(rows))),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

mkdirSync("public/icons", { recursive: true });
for (const size of [16, 32, 48, 128]) {
  writeFileSync(`public/icons/icon${size}.png`, png(size));
}

