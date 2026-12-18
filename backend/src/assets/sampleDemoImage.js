import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { env } from '../config/env.js';

function crc32(buf) {
  let c = -1;
  for (let i = 0; i < buf.length; i++) {
    c = (c >>> 8) ^ crcTable[(c ^ buf[i]) & 0xff];
  }
  return (c ^ -1) >>> 0;
}

const crcTable = new Uint32Array(256);
for (let n = 0; n < 256; n++) {
  let c = n;
  for (let k = 0; k < 8; k++) {
    c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  }
  crcTable[n] = c;
}

function makeChunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const typeBuf = Buffer.from(type, 'ascii');
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0);
  return Buffer.concat([len, typeBuf, data, crcBuf]);
}

export function ensureDemoTomatoLeafImage() {
  fs.mkdirSync(env.uploadsDir, { recursive: true });
  const filePath = path.join(env.uploadsDir, 'demo-tomato-leaf.png');
  if (fs.existsSync(filePath)) return filePath;

  const width = 128;
  const height = 128;
  const raw = Buffer.alloc(height * (1 + width * 3));

  const spots = [
    { cx: 48, cy: 52, r: 9 },
    { cx: 76, cy: 68, r: 11 },
    { cx: 60, cy: 84, r: 7 },
    { cx: 82, cy: 42, r: 6 },
  ];

  for (let y = 0; y < height; y++) {
    const rowStart = y * (1 + width * 3);
    raw[rowStart] = 0;
    for (let x = 0; x < width; x++) {
      const px = rowStart + 1 + x * 3;
      const dx = (x - 64) / 42;
      const dy = (y - 64) / 50;
      const insideLeaf = dx * dx + dy * dy <= 1;

      if (!insideLeaf) {
        // Soft natural off-white background
        raw[px] = 242;
        raw[px + 1] = 247;
        raw[px + 2] = 240;
      } else {
        let r = 48;
        let g = 142;
        let b = 62;

        // Midrib vein
        if (Math.abs(x - 64) <= 1 && y > 18 && y < 110) {
          r = 110;
          g = 178;
          b = 95;
        }

        // Leaf spots with yellow halo and dark brown centre
        for (const s of spots) {
          const dist = Math.hypot(x - s.cx, y - s.cy);
          if (dist <= s.r * 0.65) {
            r = 82;
            g = 46;
            b = 26;
          } else if (dist <= s.r) {
            r = 198;
            g = 175;
            b = 58;
          }
        }

        raw[px] = r;
        raw[px + 1] = g;
        raw[px + 2] = b;
      }
    }
  }

  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 2; // RGB
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const idat = zlib.deflateSync(raw);
  const png = Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    makeChunk('IHDR', ihdr),
    makeChunk('IDAT', idat),
    makeChunk('IEND', Buffer.alloc(0)),
  ]);

  fs.writeFileSync(filePath, png);
  return filePath;
}
