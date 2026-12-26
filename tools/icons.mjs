// Geometric envelope & slot-gauge icon for uk-royalmail-size.
import { deflateSync, crc32 } from 'node:zlib';
import { mkdirSync, writeFileSync } from 'node:fs';

function number(n) {
  const b = Buffer.alloc(4);
  b.writeUInt32BE(n);
  return b;
}

function chunk(type, data) {
  const input = Buffer.concat([Buffer.from(type), data]);
  return Buffer.concat([number(data.length), input, number(crc32(input))]);
}

mkdirSync('icons', { recursive: true });

for (const n of [180, 192, 512]) {
  const data = Buffer.alloc((n * 3 + 1) * n);
  const stroke = Math.max(2, n * 0.055);
  const left = n * 0.20, right = n * 0.80;
  const top = n * 0.27, bottom = n * 0.73;
  const r = n * 0.06;

  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const px = x + 0.5;
      const py = y + 0.5;
      const inBox = px >= left && px <= right && py >= top && py <= bottom;
      const inInner = px >= left + stroke && px <= right - stroke && py >= top + stroke && py <= bottom - stroke;

      // Envelope flap V-line from top corners to center-ish point
      const midX = n * 0.5;
      const apexY = n * 0.53;
      const halfW = (right - left) / 2;
      const flapY = top + (apexY - top) * (1 - Math.abs(px - midX) / halfW);
      const onFlap = px >= left + stroke * 0.5 && px <= right - stroke * 0.5 && Math.abs(py - flapY) < stroke * 0.65;

      // Subtle slot gauge ticks along top edge
      const onTick = py >= n * 0.14 && py <= n * 0.21 && (
        Math.abs(px - n * 0.35) < stroke * 0.45 ||
        Math.abs(px - n * 0.50) < stroke * 0.45 ||
        Math.abs(px - n * 0.65) < stroke * 0.45
      );

      // Rounded corner trim on outer box
      let cornerTrim = false;
      const cx = px < left + r ? left + r : px > right - r ? right - r : px;
      const cy = py < top + r ? top + r : py > bottom - r ? bottom - r : py;
      if (Math.hypot(px - cx, py - cy) > r && (px < left + r || px > right - r) && (py < top + r || py > bottom - r)) {
        cornerTrim = true;
      }

      const ink = ((inBox && !inInner && !cornerTrim) || onFlap || onTick);
      data.writeUIntBE(ink ? 0xf5f3ec : 0x9e2a2b, y * (n * 3 + 1) + 1 + x * 3, 3);
    }
  }

  const png = Buffer.concat([
    Buffer.from('89504e470d0a1a0a', 'hex'),
    chunk('IHDR', Buffer.concat([number(n), number(n), Buffer.from([8, 2, 0, 0, 0])])),
    chunk('IDAT', deflateSync(data)),
    chunk('IEND', Buffer.alloc(0))
  ]);
  writeFileSync('icons/app-' + n + '.png', png);
}
