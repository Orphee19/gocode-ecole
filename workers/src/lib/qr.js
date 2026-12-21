/** QR Code modèle 2, mode octet, correction M. Suffisant pour l'URL de vérification. */

const EXP = new Uint8Array(512);
const LOG = new Uint8Array(256);
(function initTables() {
  let value = 1;
  for (let i = 0; i < 255; i += 1) {
    EXP[i] = value;
    LOG[value] = i;
    value <<= 1;
    if (value & 0x100) value ^= 0x11d;
  }
  for (let i = 255; i < 512; i += 1) EXP[i] = EXP[i - 255];
})();

function gfMul(a, b) {
  if (!a || !b) return 0;
  return EXP[LOG[a] + LOG[b]];
}

function rsGenerator(degree) {
  let poly = [1];
  for (let i = 0; i < degree; i += 1) {
    const next = new Array(poly.length + 1).fill(0);
    for (let j = 0; j < poly.length; j += 1) {
      next[j] ^= poly[j];
      next[j + 1] ^= gfMul(poly[j], EXP[i]);
    }
    poly = next;
  }
  return poly;
}

function rsEncode(data, degree) {
  const gen = rsGenerator(degree);
  const ecc = new Array(degree).fill(0);
  for (const byte of data) {
    const factor = byte ^ ecc[0];
    ecc.shift();
    ecc.push(0);
    if (!factor) continue;
    for (let i = 0; i < degree; i += 1) ecc[i] ^= gfMul(gen[i + 1], factor);
  }
  return ecc;
}

// version, total codewords, ecc per block, group1 blocks, group1 data, group2 blocks, group2 data
const VERSIONS_M = [
  null,
  [1, 26, 10, 1, 16, 0, 0],
  [2, 44, 16, 1, 28, 0, 0],
  [3, 70, 26, 1, 44, 0, 0],
  [4, 100, 18, 2, 32, 0, 0],
  [5, 134, 24, 2, 43, 0, 0],
  [6, 172, 16, 4, 27, 0, 0],
  [7, 196, 18, 4, 31, 0, 0],
  [8, 242, 22, 2, 38, 2, 39],
  [9, 292, 22, 3, 36, 2, 37],
  [10, 346, 26, 4, 43, 1, 44]
];

const ALIGN = {
  2: [6, 18],
  3: [6, 22],
  4: [6, 26],
  5: [6, 30],
  6: [6, 34],
  7: [6, 22, 38],
  8: [6, 24, 42],
  9: [6, 26, 46],
  10: [6, 28, 50]
};

function chooseVersion(byteLength) {
  for (let version = 1; version <= 10; version += 1) {
    const spec = VERSIONS_M[version];
    const dataCodewords = spec[3] * spec[4] + spec[5] * spec[6];
    const countBits = version < 10 ? 8 : 16;
    const needed = 4 + countBits + byteLength * 8 + 4;
    if (needed <= dataCodewords * 8) return version;
  }
  throw new Error("Texte trop long pour le QR");
}

function encodeData(text, version) {
  const bytes = Array.from(new TextEncoder().encode(text));
  const spec = VERSIONS_M[version];
  const dataCodewords = spec[3] * spec[4] + spec[5] * spec[6];
  const bits = [];
  const push = (value, length) => {
    for (let i = length - 1; i >= 0; i -= 1) bits.push((value >>> i) & 1);
  };
  push(0b0100, 4);
  push(bytes.length, version < 10 ? 8 : 16);
  bytes.forEach((byte) => push(byte, 8));
  const capacity = dataCodewords * 8;
  const terminator = Math.min(4, capacity - bits.length);
  for (let i = 0; i < terminator; i += 1) bits.push(0);
  while (bits.length % 8) bits.push(0);
  const data = [];
  for (let i = 0; i < bits.length; i += 8) {
    let byte = 0;
    for (let j = 0; j < 8; j += 1) byte = (byte << 1) | bits[i + j];
    data.push(byte);
  }
  const pads = [0xec, 0x11];
  let padIndex = 0;
  while (data.length < dataCodewords) {
    data.push(pads[padIndex % 2]);
    padIndex += 1;
  }
  return data;
}

function interleave(data, version) {
  const spec = VERSIONS_M[version];
  const eccLen = spec[2];
  const blocks = [];
  let offset = 0;
  for (let i = 0; i < spec[3]; i += 1) {
    const block = data.slice(offset, offset + spec[4]);
    offset += spec[4];
    blocks.push({ data: block, ecc: rsEncode(block, eccLen) });
  }
  for (let i = 0; i < spec[5]; i += 1) {
    const block = data.slice(offset, offset + spec[6]);
    offset += spec[6];
    blocks.push({ data: block, ecc: rsEncode(block, eccLen) });
  }
  const out = [];
  const maxData = Math.max(...blocks.map((block) => block.data.length));
  for (let i = 0; i < maxData; i += 1) {
    blocks.forEach((block) => {
      if (i < block.data.length) out.push(block.data[i]);
    });
  }
  for (let i = 0; i < eccLen; i += 1) blocks.forEach((block) => out.push(block.ecc[i]));
  return out;
}

function sizeOf(version) {
  return 21 + (version - 1) * 4;
}

function blank(size) {
  return {
    modules: Array.from({ length: size }, () => Array(size).fill(false)),
    reserved: Array.from({ length: size }, () => Array(size).fill(false))
  };
}

function setModule(grid, x, y, dark, reserve = true) {
  if (x < 0 || y < 0 || y >= grid.modules.length || x >= grid.modules.length) return;
  grid.modules[y][x] = dark;
  if (reserve) grid.reserved[y][x] = true;
}

function drawFinder(grid, x, y) {
  for (let dy = -1; dy <= 7; dy += 1) {
    for (let dx = -1; dx <= 7; dx += 1) {
      const xx = x + dx;
      const yy = y + dy;
      const dark = dx >= 0 && dx <= 6 && dy >= 0 && dy <= 6 && (dx === 0 || dx === 6 || dy === 0 || dy === 6 || (dx >= 2 && dx <= 4 && dy >= 2 && dy <= 4));
      setModule(grid, xx, yy, dark);
    }
  }
}

function drawAlignment(grid, version) {
  const centers = ALIGN[version];
  if (!centers) return;
  const size = grid.modules.length;
  centers.forEach((cy) => {
    centers.forEach((cx) => {
      if ((cx === 6 && cy === 6) || (cx === 6 && cy === size - 7) || (cx === size - 7 && cy === 6)) return;
      for (let dy = -2; dy <= 2; dy += 1) {
        for (let dx = -2; dx <= 2; dx += 1) {
          const dark = Math.max(Math.abs(dx), Math.abs(dy)) !== 1;
          setModule(grid, cx + dx, cy + dy, dark);
        }
      }
    });
  });
}

function drawTiming(grid) {
  const size = grid.modules.length;
  for (let i = 8; i < size - 8; i += 1) {
    setModule(grid, i, 6, i % 2 === 0);
    setModule(grid, 6, i, i % 2 === 0);
  }
}

function reserveFormat(grid) {
  const size = grid.modules.length;
  for (let i = 0; i < 9; i += 1) {
    if (i !== 6) {
      grid.reserved[8][i] = true;
      grid.reserved[i][8] = true;
    }
  }
  for (let i = 0; i < 8; i += 1) {
    grid.reserved[8][size - 1 - i] = true;
    grid.reserved[size - 1 - i][8] = true;
  }
  setModule(grid, 8, size - 8, true);
}

function maskBit(mask, x, y) {
  switch (mask) {
    case 0: return (x + y) % 2 === 0;
    case 1: return y % 2 === 0;
    case 2: return x % 3 === 0;
    case 3: return (x + y) % 3 === 0;
    case 4: return (Math.floor(y / 2) + Math.floor(x / 3)) % 2 === 0;
    case 5: return ((x * y) % 2) + ((x * y) % 3) === 0;
    case 6: return (((x * y) % 2) + ((x * y) % 3)) % 2 === 0;
    default: return (((x + y) % 2) + ((x * y) % 3)) % 2 === 0;
  }
}

function placeData(grid, codewords, mask) {
  const size = grid.modules.length;
  const bits = [];
  codewords.forEach((byte) => {
    for (let i = 7; i >= 0; i -= 1) bits.push((byte >>> i) & 1);
  });
  let index = 0;
  let upward = true;
  for (let x = size - 1; x > 0; x -= 2) {
    if (x === 6) x -= 1;
    for (let step = 0; step < size; step += 1) {
      const y = upward ? size - 1 - step : step;
      for (let dx = 0; dx < 2; dx += 1) {
        const xx = x - dx;
        if (grid.reserved[y][xx]) continue;
        const bit = index < bits.length ? bits[index] : 0;
        index += 1;
        const dark = Boolean(bit) !== maskBit(mask, xx, y);
        grid.modules[y][xx] = dark;
      }
    }
    upward = !upward;
  }
}

function formatBits(mask) {
  // Error correction M = 00, then mask, BCH, XOR 0x5412
  let data = (0b00 << 3) | mask;
  let bits = data << 10;
  const generator = 0b10100110111;
  for (let i = 14; i >= 10; i -= 1) {
    if ((bits >>> i) & 1) bits ^= generator << (i - 10);
  }
  return ((data << 10) | bits) ^ 0b101010000010010;
}

function drawFormat(grid, mask) {
  const size = grid.modules.length;
  const bits = formatBits(mask);
  const positionsA = [];
  for (let i = 0; i <= 5; i += 1) positionsA.push([8, i]);
  positionsA.push([8, 7], [8, 8], [7, 8]);
  for (let i = 5; i >= 0; i -= 1) positionsA.push([i, 8]);
  const positionsB = [];
  for (let i = 0; i < 8; i += 1) positionsB.push([size - 1 - i, 8]);
  for (let i = 7; i >= 0; i -= 1) positionsB.push([8, size - 1 - i]);
  for (let i = 0; i < 15; i += 1) {
    const dark = ((bits >>> i) & 1) === 1;
    setModule(grid, positionsA[i][0], positionsA[i][1], dark);
    setModule(grid, positionsB[i][0], positionsB[i][1], dark);
  }
}

function penalty(modules) {
  const size = modules.length;
  let score = 0;
  const lineScore = (get) => {
    let run = 1;
    let last = get(0);
    for (let i = 1; i < size; i += 1) {
      const value = get(i);
      if (value === last) run += 1;
      else {
        if (run >= 5) score += run - 2;
        run = 1;
        last = value;
      }
    }
    if (run >= 5) score += run - 2;
  };
  for (let y = 0; y < size; y += 1) lineScore((x) => modules[y][x]);
  for (let x = 0; x < size; x += 1) lineScore((y) => modules[y][x]);
  for (let y = 0; y < size - 1; y += 1) {
    for (let x = 0; x < size - 1; x += 1) {
      const value = modules[y][x];
      if (value === modules[y][x + 1] && value === modules[y + 1][x] && value === modules[y + 1][x + 1]) score += 3;
    }
  }
  const pattern = [true, false, true, true, true, false, true, false, false, false, false];
  const match = (get, start) => pattern.every((bit, i) => get(start + i) === bit);
  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x <= size - 11; x += 1) if (match((i) => modules[y][i], x)) score += 40;
  }
  for (let x = 0; x < size; x += 1) {
    for (let y = 0; y <= size - 11; y += 1) if (match((i) => modules[i][x], y)) score += 40;
  }
  let dark = 0;
  modules.forEach((row) => row.forEach((cell) => { if (cell) dark += 1; }));
  const percent = (dark * 100) / (size * size);
  score += Math.floor(Math.abs(percent - 50) / 5) * 10;
  return score;
}

function build(text, mask) {
  const version = chooseVersion(new TextEncoder().encode(text).length);
  if (version >= 7) throw new Error("QR trop grand");
  const size = sizeOf(version);
  const grid = blank(size);
  drawFinder(grid, 0, 0);
  drawFinder(grid, size - 7, 0);
  drawFinder(grid, 0, size - 7);
  drawAlignment(grid, version);
  drawTiming(grid);
  reserveFormat(grid);
  if (version >= 7) {
    // Version information is unused: payloads stay within version 6.
  }
  const codewords = interleave(encodeData(text, version), version);
  placeData(grid, codewords, mask);
  drawFormat(grid, mask);
  return grid.modules;
}

export function qrMatrix(text) {
  let best = null;
  let bestScore = Infinity;
  for (let mask = 0; mask < 8; mask += 1) {
    const modules = build(text, mask);
    const score = penalty(modules);
    if (score < bestScore) {
      bestScore = score;
      best = modules;
    }
  }
  return best;
}
