/** E-mail de confirmation + ticket PDF. La clé Brevo reste un secret Worker. */

import { COURSE_PRICES, COURSE_TITLES, formatDual } from "../data/prices.js";
import { COURSE_FACTS } from "../data/course-facts.js";
import { LOGO_PNG_B64 } from "../data/logo-png.js";
import { CERTIFICATE_JPG_B64, CERTIFICATE_JPG_WIDTH, CERTIFICATE_JPG_HEIGHT } from "../data/certificate-bg.js";
import { badgeForCourse, storedCertificateCode, parseCalendarStarts, safeNiveau } from "./lms.js";
import { qrMatrix } from "./qr.js";

function pdfEscape(value) {
  let out = "";
  for (const ch of String(value || "")) {
    const code = ch.charCodeAt(0);
    if (ch === "\\" || ch === "(" || ch === ")") out += "\\" + ch;
    else if (code === 9 || code === 10 || code === 13) out += " ";
    else if (code >= 32 && code <= 126) out += ch;
    else if (code >= 160 && code <= 255) out += ch;
    else if (ch === "’" || ch === "‘") out += "'";
    else if (ch === "–" || ch === "—") out += "-";
    else out += "?";
  }
  return out;
}

function htmlEscape(value) {
  return String(value || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function b64ToBytes(b64) {
  const bin = atob(b64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i += 1) out[i] = bin.charCodeAt(i);
  return out;
}

function bytesToB64(bytes) {
  let bin = "";
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    bin += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return btoa(bin);
}

function paeth(a, b, c) {
  const p = a + b - c;
  const pa = Math.abs(p - a);
  const pb = Math.abs(p - b);
  const pc = Math.abs(p - c);
  if (pa <= pb && pa <= pc) return a;
  if (pb <= pc) return b;
  return c;
}

async function inflate(bytes) {
  const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream("deflate"));
  return new Uint8Array(await new Response(stream).arrayBuffer());
}

async function decodeLogoRgb(png, backdrop = [255, 255, 255]) {
  const width = (png[16] << 24) | (png[17] << 16) | (png[18] << 8) | png[19];
  const height = (png[20] << 24) | (png[21] << 16) | (png[22] << 8) | png[23];
  if (png[24] !== 8 || png[25] !== 6) throw new Error("Logo PNG non supporté");
  const idat = [];
  let offset = 8;
  while (offset < png.length) {
    const len = (png[offset] << 24) | (png[offset + 1] << 16) | (png[offset + 2] << 8) | png[offset + 3];
    const type = String.fromCharCode(png[offset + 4], png[offset + 5], png[offset + 6], png[offset + 7]);
    if (type === "IDAT") idat.push(png.subarray(offset + 8, offset + 8 + len));
    offset += 12 + len;
    if (type === "IEND") break;
  }
  const packed = new Uint8Array(idat.reduce((n, part) => n + part.length, 0));
  let cursor = 0;
  idat.forEach((part) => { packed.set(part, cursor); cursor += part.length; });
  const raw = await inflate(packed);
  const bpp = 4;
  const stride = width * bpp;
  const rgba = new Uint8Array(height * stride);
  let src = 0;
  for (let y = 0; y < height; y += 1) {
    const filter = raw[src];
    src += 1;
    for (let x = 0; x < stride; x += 1) {
      const left = x >= bpp ? rgba[y * stride + x - bpp] : 0;
      const up = y > 0 ? rgba[(y - 1) * stride + x] : 0;
      const upLeft = y > 0 && x >= bpp ? rgba[(y - 1) * stride + x - bpp] : 0;
      const value = raw[src + x];
      let recon = value;
      if (filter === 1) recon = (value + left) & 255;
      else if (filter === 2) recon = (value + up) & 255;
      else if (filter === 3) recon = (value + Math.floor((left + up) / 2)) & 255;
      else if (filter === 4) recon = (value + paeth(left, up, upLeft)) & 255;
      rgba[y * stride + x] = recon;
    }
    src += stride;
  }
  const rgb = new Uint8Array(width * height * 3);
  for (let i = 0, j = 0; i < rgba.length; i += 4, j += 3) {
    const alpha = rgba[i + 3] / 255;
    rgb[j] = Math.round(rgba[i] * alpha + backdrop[0] * (1 - alpha));
    rgb[j + 1] = Math.round(rgba[i + 1] * alpha + backdrop[1] * (1 - alpha));
    rgb[j + 2] = Math.round(rgba[i + 2] * alpha + backdrop[2] * (1 - alpha));
  }
  return { width, height, rgb };
}

function encodeLatin1(text) {
  const out = new Uint8Array(text.length);
  for (let i = 0; i < text.length; i += 1) out[i] = text.charCodeAt(i) & 255;
  return out;
}

function concat(parts) {
  const size = parts.reduce((n, part) => n + part.length, 0);
  const out = new Uint8Array(size);
  let offset = 0;
  parts.forEach((part) => { out.set(part, offset); offset += part.length; });
  return out;
}

export async function buildTicketPdf(lines) {
  const logo = await decodeLogoRgb(b64ToBytes(LOGO_PNG_B64));
  const drawW = 150;
  const drawH = Math.round((logo.height / logo.width) * drawW);
  const text = [
    "BT",
    "/F1 16 Tf",
    "50 680 Td",
    "(Ticket d'inscription GocodE) Tj",
    "/F1 11 Tf",
    "0 -20 Td",
    `(${pdfEscape("Devise imprimée : FCFA et EUR")}) Tj`
  ];
  lines.forEach((line) => text.push("0 -16 Td", `(${pdfEscape(line)}) Tj`));
  text.push("ET");
  const stream = `q\n${drawW} 0 0 ${drawH} 50 740 cm\n/Im1 Do\nQ\n${text.join("\n")}`;
  const streamBytes = encodeLatin1(stream);

  const objects = [
    encodeLatin1("1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj\n"),
    encodeLatin1("2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj\n"),
    encodeLatin1("3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> /XObject << /Im1 6 0 R >> >> >> endobj\n"),
    concat([
      encodeLatin1(`4 0 obj << /Length ${streamBytes.length} >> stream\n`),
      streamBytes,
      encodeLatin1("\nendstream endobj\n")
    ]),
    encodeLatin1("5 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >> endobj\n"),
    concat([
      encodeLatin1(`6 0 obj << /Type /XObject /Subtype /Image /Width ${logo.width} /Height ${logo.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Length ${logo.rgb.length} >> stream\n`),
      logo.rgb,
      encodeLatin1("\nendstream endobj\n")
    ])
  ];

  const header = encodeLatin1("%PDF-1.4\n");
  const offsets = [0];
  let position = header.length;
  objects.forEach((obj) => {
    offsets.push(position);
    position += obj.length;
  });
  let xref = `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (let i = 1; i < offsets.length; i += 1) xref += String(offsets[i]).padStart(10, "0") + " 00000 n \n";
  xref += `trailer << /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${position}\n%%EOF`;
  return concat([header, ...objects, encodeLatin1(xref)]);
}

// Largeurs Helvetica (1/1000 em) des caractères ASCII 32 à 126, pour centrer le texte du PDF.
const HELVETICA_WIDTHS = [
  278, 278, 355, 556, 556, 889, 667, 191, 333, 333, 389, 584, 278, 333, 278, 278,
  556, 556, 556, 556, 556, 556, 556, 556, 556, 556, 278, 278, 584, 584, 584, 556,
  1015, 667, 667, 722, 722, 667, 611, 778, 722, 278, 500, 667, 556, 833, 722, 778,
  667, 778, 722, 667, 611, 722, 667, 944, 667, 667, 611, 278, 278, 278, 469, 556,
  333, 556, 556, 500, 556, 556, 278, 556, 556, 222, 222, 500, 222, 833, 556, 556,
  556, 556, 333, 500, 278, 556, 500, 722, 500, 500, 500, 334, 260, 334, 584
];


// Largeurs Times, latin-1, pour centrer le texte de l'attestation.
const TIMES_BOLD_WIDTHS = [
  250, 333, 555, 500, 500, 1000, 833, 278, 333, 333, 500, 570, 250, 333, 250, 278,
  500, 500, 500, 500, 500, 500, 500, 500, 500, 500, 333, 333, 570, 570, 570, 500,
  930, 722, 667, 722, 722, 667, 611, 778, 778, 389, 500, 778, 667, 944, 722, 778,
  611, 778, 722, 556, 667, 722, 722, 1000, 722, 722, 667, 333, 278, 333, 581, 500,
  333, 500, 556, 444, 556, 444, 333, 500, 556, 278, 333, 556, 278, 833, 556, 500,
  556, 556, 444, 389, 333, 556, 500, 722, 500, 500, 444, 394, 220, 394, 520, 778,
  778, 778, 778, 778, 778, 778, 778, 778, 778, 778, 778, 778, 778, 778, 778, 778,
  778, 778, 778, 778, 778, 778, 778, 778, 778, 778, 778, 778, 778, 778, 778, 778,
  250, 333, 500, 500, 500, 500, 220, 500, 333, 747, 300, 500, 570, 333, 747, 500,
  400, 549, 300, 300, 333, 576, 540, 334, 333, 300, 330, 500, 750, 750, 750, 500,
  722, 722, 722, 722, 722, 722, 1000, 722, 667, 667, 667, 667, 389, 389, 389, 389,
  722, 722, 778, 778, 778, 778, 778, 570, 778, 722, 722, 722, 722, 722, 611, 556,
  500, 500, 500, 500, 500, 500, 722, 444, 444, 444, 444, 444, 278, 278, 278, 278,
  500, 556, 500, 500, 500, 500, 500, 549, 500, 556, 556, 556, 556, 500, 556, 500
];

const TIMES_ROMAN_WIDTHS = [
  250, 333, 408, 500, 500, 833, 778, 180, 333, 333, 500, 564, 250, 333, 250, 278,
  500, 500, 500, 500, 500, 500, 500, 500, 500, 500, 278, 278, 564, 564, 564, 444,
  921, 722, 667, 667, 722, 611, 556, 722, 722, 333, 389, 722, 611, 889, 722, 722,
  556, 722, 667, 556, 611, 722, 722, 944, 722, 722, 611, 333, 278, 333, 469, 500,
  333, 444, 500, 444, 500, 444, 333, 500, 500, 278, 278, 500, 278, 778, 500, 500,
  500, 500, 333, 389, 278, 500, 500, 722, 500, 500, 444, 480, 200, 480, 541, 778,
  778, 778, 778, 778, 778, 778, 778, 778, 778, 778, 778, 778, 778, 778, 778, 778,
  778, 778, 778, 778, 778, 778, 778, 778, 778, 778, 778, 778, 778, 778, 778, 778,
  250, 333, 500, 500, 500, 500, 200, 500, 333, 760, 276, 500, 564, 333, 760, 500,
  400, 549, 300, 300, 333, 576, 453, 333, 333, 300, 310, 500, 750, 750, 750, 444,
  722, 722, 722, 722, 722, 722, 889, 667, 611, 611, 611, 611, 333, 333, 333, 333,
  722, 722, 722, 722, 722, 722, 722, 564, 722, 722, 722, 722, 722, 722, 556, 500,
  444, 444, 444, 444, 444, 444, 667, 444, 444, 444, 444, 444, 278, 278, 278, 278,
  500, 500, 500, 500, 500, 500, 500, 549, 500, 500, 500, 500, 500, 500, 500, 500
];

function fontWidth(text, size, table) {
  let units = 0;
  for (const ch of String(text || "")) {
    let code = ch.charCodeAt(0);
    if (code < 32 || code > 255) code = 63;
    units += table[code - 32] || 500;
  }
  return (units * size) / 1000;
}

function helveticaWidth(text, size) {
  let units = 0;
  for (const ch of String(text || "")) {
    const code = ch.charCodeAt(0);
    units += code >= 32 && code <= 126 ? HELVETICA_WIDTHS[code - 32] : 556;
  }
  return (units * size) / 1000;
}

function formatIssuedDate(value) {
  const date = new Date(value || Date.now());
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric", timeZone: "Africa/Libreville" });
}

function drawQr(matrix, x, y, size) {
  const count = matrix.length;
  const cell = size / count;
  const parts = [
    "q",
    "1 1 1 rg",
    `${(x - 6).toFixed(2)} ${(y - 6).toFixed(2)} ${(size + 12).toFixed(2)} ${(size + 12).toFixed(2)} re f`,
    "0.12 0.10 0.08 rg"
  ];
  for (let row = 0; row < count; row += 1) {
    for (let col = 0; col < count; col += 1) {
      if (!matrix[row][col]) continue;
      const px = x + col * cell;
      const py = y + (count - 1 - row) * cell;
      parts.push(`${px.toFixed(2)} ${py.toFixed(2)} ${cell.toFixed(2)} ${cell.toFixed(2)} re f`);
    }
  }
  parts.push("Q");
  return parts.join("\n");
}

/** Certificat de réussite : modèle géométrique A4 paysage, cachet informatique et QR. */
function gabonFlag(x, y, w, h) {
  const band = h / 3;
  return [
    "q",
    `0.000 0.620 0.376 rg ${x.toFixed(2)} ${(y + band * 2).toFixed(2)} ${w.toFixed(2)} ${band.toFixed(2)} re f`,
    `0.988 0.820 0.086 rg ${x.toFixed(2)} ${(y + band).toFixed(2)} ${w.toFixed(2)} ${band.toFixed(2)} re f`,
    `0.227 0.459 0.769 rg ${x.toFixed(2)} ${y.toFixed(2)} ${w.toFixed(2)} ${band.toFixed(2)} re f`,
    `0.15 0.15 0.15 RG 0.6 w ${x.toFixed(2)} ${y.toFixed(2)} ${w.toFixed(2)} ${h.toFixed(2)} re S`,
    "Q"
  ].join("\n");
}

export async function buildAttestationPdf({ name, course, date, code, verifyUrl, city, level, duration, school, project, period }) {
  const PAGE_W = 842;
  const PAGE_H = 595;
  const logo = await decodeLogoRgb(b64ToBytes(LOGO_PNG_B64), [255, 255, 255]);
  const background = b64ToBytes(CERTIFICATE_JPG_B64);
  const drawW = 118;
  const drawH = Math.round((logo.height / logo.width) * drawW);
  const logoX = Math.round((PAGE_W - drawW) / 2);
  const logoY = PAGE_H - 42 - drawH;
  const matrix = qrMatrix(String(verifyUrl || ""));
  const qrSize = 68;
  const qrX = PAGE_W - 118 - qrSize;
  const qrY = 46;

  const widthOf = (text, size, font) => {
    if (font === "F2") return fontWidth(text, size, TIMES_BOLD_WIDTHS);
    if (font === "F3") return fontWidth(text, size, TIMES_ROMAN_WIDTHS);
    if (font === "F4") return helveticaWidth(text, size) * 1.06;
    return helveticaWidth(text, size);
  };
  const fitSize = (text, font, start, maxWidth) => {
    let size = start;
    while (size > 12 && widthOf(text, size, font) > maxWidth) size -= 1;
    return size;
  };
  const centered = (text, size, y, font, color = "0.16 0.12 0.08") => {
    const x = Math.round((PAGE_W - widthOf(text, size, font)) / 2);
    return `BT /${font} ${size} Tf ${color} rg ${x} ${y} Td (${pdfEscape(text)}) Tj ET`;
  };
  const place = (text, size, x, y, font, color = "0.16 0.12 0.08") => (
    `BT /${font} ${size} Tf ${color} rg ${x} ${y} Td (${pdfEscape(text)}) Tj ET`
  );

  const holder = String(name || "Apprenant");
  const title = String(course || "Formation GocodE");
  const nameSize = fitSize(holder, "F4", 28, 560);
  const courseSize = fitSize(title, "F4", 18, 560);

  const content = [
    `q\n${PAGE_W} 0 0 ${PAGE_H} 0 0 cm\n/Im2 Do\nQ`,
    `q\n${drawW} 0 0 ${drawH} ${logoX} ${logoY} cm\n/Im1 Do\nQ`,
    centered("CERTIFICAT", 34, logoY - 36, "F4", "0.07 0.07 0.07"),
    centered("DE RÉUSSITE", 16, logoY - 58, "F4", "0.89 0.02 0.07"),
    centered("DÉCERNÉ À", 10, logoY - 86, "F1", "0.25 0.25 0.25"),
    centered(holder, nameSize, logoY - 122, "F4", "0.07 0.07 0.07"),
    "0.89 0.02 0.07 RG 1.4 w 250 " + (logoY - 136) + " m 592 " + (logoY - 136) + " l S",
    centered("a réussi les évaluations de la formation", 12, logoY - 162, "F1", "0.22 0.22 0.22"),
    centered(title, courseSize, logoY - 190, "F4", "0.12 0.29 0.60"),
    centered([level, duration, school].filter(Boolean).join("  ·  "), 10, logoY - 210, "F1", "0.25 0.25 0.25"),
    centered(String(project || "").slice(0, 92), 9, logoY - 226, "F1", "0.35 0.35 0.35"),
    centered(String(period || ""), 9, logoY - 242, "F1", "0.25 0.25 0.25"),
    gabonFlag(168, logoY + 8, 46, 30),
    place("Gabon", 8, 176, logoY - 4, "F1", "0.20 0.20 0.20")
  ];

  const placeLine = "Fait à " + String(city || "Libreville") + ", le " + String(date || "");
  content.push(place(placeLine, 9, 128, 112, "F1", "0.12 0.12 0.12"));
  content.push("0.89 0.02 0.07 RG 1 w 128 102 m 300 102 l S");
  content.push(place("VILLE ET DATE", 8, 168, 88, "F1", "0.35 0.35 0.35"));

  content.push("0.89 0.02 0.07 RG 1 w 478 102 m 612 102 l S");
  content.push(place("Signature du formateur", 8, 492, 88, "F1", "0.35 0.35 0.35"));

  content.push(place("Code : " + String(code || ""), 8, 132, 72, "F1", "0.25 0.25 0.25"));
  content.push(drawQr(matrix, qrX, qrY, qrSize));
  const caption = "Vérifier";
  const capX = Math.round(qrX + (qrSize - helveticaWidth(caption, 7)) / 2);
  content.push(place(caption, 7, capX, 34, "F1", "0.20 0.20 0.20"));
  const streamBytes = encodeLatin1(content.join("\n"));

  const objects = [
    encodeLatin1("1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj\n"),
    encodeLatin1("2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj\n"),
    encodeLatin1(`3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PAGE_W} ${PAGE_H}] /Contents 4 0 R /Resources << /Font << /F1 5 0 R /F2 6 0 R /F3 7 0 R /F4 10 0 R >> /XObject << /Im1 8 0 R /Im2 9 0 R >> >> >> endobj\n`),
    concat([
      encodeLatin1(`4 0 obj << /Length ${streamBytes.length} >> stream\n`),
      streamBytes,
      encodeLatin1("\nendstream endobj\n")
    ]),
    encodeLatin1("5 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >> endobj\n"),
    encodeLatin1("6 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Times-Bold /Encoding /WinAnsiEncoding >> endobj\n"),
    encodeLatin1("7 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Times-Roman /Encoding /WinAnsiEncoding >> endobj\n"),
    concat([
      encodeLatin1(`8 0 obj << /Type /XObject /Subtype /Image /Width ${logo.width} /Height ${logo.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Length ${logo.rgb.length} >> stream\n`),
      logo.rgb,
      encodeLatin1("\nendstream endobj\n")
    ]),
    concat([
      encodeLatin1(`9 0 obj << /Type /XObject /Subtype /Image /Width ${CERTIFICATE_JPG_WIDTH} /Height ${CERTIFICATE_JPG_HEIGHT} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${background.length} >> stream\n`),
      background,
      encodeLatin1("\nendstream endobj\n")
    ]),
    encodeLatin1("10 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >> endobj\n")
  ];

  const header = encodeLatin1("%PDF-1.4\n");
  const offsets = [0];
  let position = header.length;
  objects.forEach((obj) => {
    offsets.push(position);
    position += obj.length;
  });
  let xref = `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (let i = 1; i < offsets.length; i += 1) xref += String(offsets[i]).padStart(10, "0") + " 00000 n \n";
  xref += `trailer << /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${position}\n%%EOF`;
  return concat([header, ...objects, encodeLatin1(xref)]);
}

export function attestationFields(learner, env, inscription) {
  const badge = badgeForCourse(learner);
  const code = storedCertificateCode(learner);
  const niveau = safeNiveau(learner?.niveau);
  const facts = COURSE_FACTS[niveau] || {};
  const starts = parseCalendarStarts(learner);
  const started = starts[niveau] || inscription?.created_at || "";
  const ended = badge?.earnedAt || "";
  const base = String(env?.PUBLIC_APP_URL || "https://gocode-ecole.pages.dev").replace(/\/$/, "");
  const startLabel = started ? formatIssuedDate(started) : "";
  const endLabel = ended ? formatIssuedDate(ended) : formatIssuedDate();
  return {
    name: learner.name || "Apprenant",
    course: facts.title || COURSE_TITLES[niveau] || learner.niveau || "Formation GocodE",
    date: endLabel,
    city: String(inscription?.ville || "").trim() || "Libreville",
    level: facts.level || "",
    duration: facts.duration || "",
    school: facts.school || "GocodE",
    project: facts.project || "",
    period: startLabel && endLabel ? "Formation du " + startLabel + " au " + endLabel : "",
    startedAt: started,
    code,
    verifyUrl: base + "/attestation.html?c=" + encodeURIComponent(code)
  };
}

export async function sendAttestationMail(env, learner, inscription) {
  const key = String(env.BREVO_API_KEY || "").trim();
  if (!key) return { sent: false, reason: "brevo-missing" };
  const to = String(inscription?.email || "").trim();
  if (!to) return { sent: false, reason: "no-email" };

  const fields = attestationFields(learner, env, inscription);
  const pdf = await buildAttestationPdf(fields);
  const subject = "Votre certificat de réussite GocodE — " + fields.course;
  const html = `
    <h1>Félicitations ${htmlEscape(inscription.prenom || learner.name)}</h1>
    <p>Vous avez validé la formation <strong>${htmlEscape(fields.course)}</strong>.</p>
    <p>Votre certificat de réussite est joint (code : <strong>${htmlEscape(fields.code)}</strong>). Vous pouvez aussi le télécharger à tout moment depuis votre espace de cours.</p>
  `;
  const payload = {
    sender: { name: "GocodE", email: senderEmail(env) },
    to: [{ email: to, name: ((inscription.prenom || "") + " " + (inscription.nom || "")).trim() || learner.name }],
    replyTo: { email: replyMailbox(env, inscription.id), name: "GocodE" },
    subject,
    htmlContent: html,
    attachment: [{ name: "certificat-reussite-gocode.pdf", content: bytesToB64(pdf) }]
  };
  const school = schoolEmail(env);
  if (to.toLowerCase() !== school) payload.cc = [{ email: school, name: "GocodE" }];

  const response = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers: { "content-type": "application/json", "api-key": key, accept: "application/json" },
    body: JSON.stringify(payload)
  });
  if (!response.ok) {
    const body = await response.text();
    return { sent: false, reason: body.slice(0, 180) };
  }
  await recordMail(env, {
    direction: "out",
    fromEmail: senderEmail(env),
    fromName: "GocodE",
    toEmail: to,
    subject,
    body: "Attestation " + fields.code + " — " + fields.course,
    inscriptionId: inscription.id,
    learnerCode: learner.code
  });
  return { sent: true };
}

export async function sendInscriptionMail(env, inscription, accessCode) {
  const key = String(env.BREVO_API_KEY || "").trim();
  if (!key) return { sent: false, reason: "brevo-missing" };

  const logoUrl = (env.PUBLIC_APP_URL || "https://gocode-ecole.pages.dev") + "/assets/logo-mark.png";
  const title = COURSE_TITLES[inscription.niveau] || inscription.niveau || "-";
  const price = COURSE_PRICES[inscription.niveau] || null;
  const feeLine = "Frais d'inscription : " + formatDual(10000);
  const courseLine = price ? "Formation (comptant) : " + formatDual(price.comptant) : "Formation : tarif communiqué par l'école";
  const monthLine = price ? "Mensualité : " + formatDual(price.monthly) : "";
  const lines = [
    "Nom : " + inscription.prenom + " " + inscription.nom,
    "E-mail : " + inscription.email,
    "Téléphone : " + (inscription.telephone || "-"),
    "Formation : " + title,
    "Code d'accès : " + accessCode,
    "Date : " + (inscription.created_at || new Date().toISOString()),
    feeLine,
    courseLine,
    monthLine,
    "Taux : 1 EUR = 655,957 FCFA",
    "Les 3 premières leçons sont ouvertes."
  ].filter(Boolean);

  const pdf = await buildTicketPdf(lines);
  const html = `
    <img src="${htmlEscape(logoUrl)}" alt="GocodE" width="160">
    <h1>Inscription confirmée</h1>
    <p>Devise imprimée : montants en FCFA et en EUR.</p>
    <p>Bonjour ${htmlEscape(inscription.prenom)}, votre inscription GocodE est enregistrée.</p>
    <p>Formation : <strong>${htmlEscape(title)}</strong><br>
    Téléphone : ${htmlEscape(inscription.telephone || "-")}<br>
    Code d'accès : <strong>${htmlEscape(accessCode)}</strong></p>
    <p>${htmlEscape(feeLine)}<br>${htmlEscape(courseLine)}${monthLine ? "<br>" + htmlEscape(monthLine) : ""}</p>
    <p>Le ticket PDF est joint, avec le logo GocodE. Les 3 premières leçons sont ouvertes. Pour le règlement du mois et le suivi des cours, utilisez le WhatsApp école indiqué sur la page Contact du site (paiements FCFA &amp; suivi — pas de paiement automatisé en ligne).</p>
  `;

  const school = schoolEmail(env);
  const student = String(inscription.email || "").trim().toLowerCase();
  const payload = {
    sender: { name: "GocodE", email: senderEmail(env) },
    to: [{ email: inscription.email, name: inscription.prenom + " " + inscription.nom }],
    replyTo: { email: replyMailbox(env, inscription.id), name: "GocodE" },
    subject: "Confirmation d'inscription GocodE",
    htmlContent: html,
    attachment: [{ name: "ticket-inscription-gocode.pdf", content: bytesToB64(pdf) }]
  };
  if (student && student !== school) payload.cc = [{ email: school, name: "GocodE" }];

  const response = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers: { "content-type": "application/json", "api-key": key, accept: "application/json" },
    body: JSON.stringify(payload)
  });
  if (!response.ok) {
    const body = await response.text();
    return { sent: false, reason: body.slice(0, 180) };
  }
  await recordMail(env, {
    direction: "out",
    fromEmail: senderEmail(env),
    fromName: "GocodE",
    toEmail: inscription.email,
    subject: "Confirmation d'inscription GocodE",
    body: lines.join("\n"),
    inscriptionId: inscription.id
  });
  return { sent: true };
}

export function schoolEmail(env) {
  return String(env.ADMIN_EMAIL || "gocode21@gmail.com").trim().toLowerCase();
}

export function senderEmail(env) {
  return String(env.MAIL_FROM || env.ADMIN_EMAIL || "gocode21@gmail.com").trim().toLowerCase();
}

export function replyMailbox(env, inscriptionId) {
  const domain = String(env.MAIL_REPLY_DOMAIN || "").trim().toLowerCase();
  const token = String(inscriptionId || "").replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 40);
  if (domain && token) return "dossier-" + token + "@" + domain;
  return schoolEmail(env);
}

export function mailStatus(env) {
  const replyDomain = String(env.MAIL_REPLY_DOMAIN || "").trim().toLowerCase() || null;
  const inboundReady = !!String(env.BREVO_INBOUND_SECRET || "").trim();
  return {
    sendReady: !!String(env.BREVO_API_KEY || "").trim(),
    receiveReady: inboundReady,
    receiveMode: replyDomain ? "domain" : (inboundReady ? "gmail" : null),
    schoolEmail: schoolEmail(env),
    senderEmail: senderEmail(env),
    replyDomain
  };
}

function safeEqual(left, right) {
  const a = String(left || "");
  const b = String(right || "");
  if (!a || a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

function mailboxAddress(value) {
  if (!value) return "";
  if (typeof value === "string") return value.trim().toLowerCase();
  return String(value.Address || value.address || value.email || "").trim().toLowerCase();
}

function mailboxName(value) {
  if (!value || typeof value === "string") return "";
  return String(value.Name || value.name || "").trim().slice(0, 120);
}

function clip(value, max) {
  return String(value || "").replace(/\u0000/g, "").trim().slice(0, max);
}

async function recordMail(env, row) {
  if (!env.DB) return;
  try {
    await env.DB.prepare(
      `INSERT INTO mail_messages
       (id, direction, from_email, from_name, to_email, subject, body, message_id, inscription_id, learner_code)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).bind(
      "mail_" + crypto.randomUUID().replace(/-/g, "").slice(0, 16),
      row.direction,
      clip(row.fromEmail, 160),
      clip(row.fromName, 120),
      clip(row.toEmail, 160),
      clip(row.subject, 200),
      clip(row.body, 20000),
      clip(row.messageId, 240) || null,
      row.inscriptionId || null,
      row.learnerCode || null
    ).run();
  } catch (_) {
    // Le journal ne doit pas bloquer l'envoi ni la réception.
  }
}

async function mailAlreadyStored(env, row) {
  if (!env.DB) return false;
  if (row.messageId) {
    const byId = await env.DB.prepare(
      "SELECT id FROM mail_messages WHERE message_id = ?"
    ).bind(row.messageId).first();
    if (byId) return true;
  }
  if (!row.learnerCode || !row.body) return false;
  const same = await env.DB.prepare(
    `SELECT id FROM mail_messages
     WHERE direction = ? AND learner_code = ? AND body = ?
       AND created_at >= datetime('now', '-2 days')
     LIMIT 1`
  ).bind(row.direction, row.learnerCode, row.body).first();
  return !!same;
}

function inboundItems(payload) {
  if (Array.isArray(payload?.items)) return payload.items;
  if (Array.isArray(payload)) return payload;
  if (payload && (payload.From || payload.from || payload.Subject || payload.subject)) return [payload];
  return [];
}

function dossierIdFromRecipients(item) {
  const boxes = []
    .concat(item.To || item.to || [])
    .concat(item.Recipients || item.recipients || []);
  for (const box of boxes) {
    const address = mailboxAddress(box);
    const match = address.match(/^dossier-([a-z0-9_-]+)@/i);
    if (match) return match[1];
  }
  return "";
}

export async function receiveInboundMail(request, env) {
  const expected = String(env.BREVO_INBOUND_SECRET || "").trim();
  const url = new URL(request.url);
  const given = url.searchParams.get("secret") || request.headers.get("x-gocode-inbound") || "";
  if (!expected || !safeEqual(given, expected)) {
    const err = new Error("Réception refusée");
    err.status = 401;
    err.expose = true;
    throw err;
  }

  const length = Number(request.headers.get("content-length") || 0);
  if (length > 1000000) {
    const err = new Error("Message trop volumineux");
    err.status = 413;
    err.expose = true;
    throw err;
  }

  const payload = await request.json();
  const items = inboundItems(payload);
  const school = schoolEmail(env);
  const gmailSync = !String(env.MAIL_REPLY_DOMAIN || "").trim();
  let stored = 0;
  let skipped = 0;

  for (const item of items) {
    const fromEmail = mailboxAddress(item.From || item.from);
    const subject = clip(item.Subject || item.subject, 200) || "(sans objet)";
    const body = clip(
      item.ExtractedMarkdownMessage || item.RawTextBody || item.text || item.RawHtmlBody || "",
      20000
    );
    const messageId = clip(item.MessageId || item.messageId, 240);
    let inscriptionId = dossierIdFromRecipients(item);
    if (!inscriptionId && fromEmail && env.DB) {
      const found = await env.DB.prepare(
        "SELECT id FROM inscriptions WHERE email = ? ORDER BY created_at DESC"
      ).bind(fromEmail).first();
      inscriptionId = found?.id || "";
    }
    const toList = []
      .concat(item.To || item.to || [])
      .concat(item.Cc || item.cc || [])
      .map(mailboxAddress)
      .filter(Boolean);
    const fromSchool = fromEmail === school || fromEmail === senderEmail(env);
    let learnerCode = "";
    let direction = "in";
    let toEmail = toList.join(", ") || school;

    if (fromSchool) {
      const studentEmail = toList.find((address) => address && address !== school && address !== senderEmail(env));
      if (studentEmail && env.DB) {
        const linked = await env.DB.prepare(
          "SELECT id, access_code FROM inscriptions WHERE email = ? ORDER BY created_at DESC"
        ).bind(studentEmail).first();
        inscriptionId = linked?.id || "";
        learnerCode = linked?.access_code || "";
      }
      if (!inscriptionId || !learnerCode) {
        skipped += 1;
        continue;
      }
      direction = "out";
      toEmail = studentEmail;
    } else {
      if (!fromEmail || (gmailSync && !inscriptionId)) {
        skipped += 1;
        continue;
      }
      if (inscriptionId && env.DB) {
        const linked = await env.DB.prepare(
          "SELECT access_code FROM inscriptions WHERE id = ?"
        ).bind(inscriptionId).first();
        learnerCode = linked?.access_code || "";
      }
    }

    if (await mailAlreadyStored(env, { messageId, direction, learnerCode, body })) {
      skipped += 1;
      continue;
    }
    await recordMail(env, {
      direction,
      fromEmail,
      fromName: fromSchool ? "GocodE" : mailboxName(item.From || item.from),
      toEmail,
      subject,
      body,
      messageId,
      inscriptionId,
      learnerCode
    });
    stored += 1;
  }

  return { ok: true, stored, skipped };
}

export async function listMailMessages(env) {
  const { results } = await env.DB.prepare(
    `SELECT id, direction, from_email, from_name, to_email, subject, body, inscription_id, learner_code, created_at
     FROM mail_messages ORDER BY created_at DESC LIMIT 100`
  ).all();
  return results || [];
}

export async function listLearnerMessages(env, learner, inscription) {
  const school = schoolEmail(env);
  const { results } = await env.DB.prepare(
    `SELECT id, direction, from_name, subject, body, created_at
     FROM mail_messages
     WHERE (learner_code = ? OR (? != '' AND inscription_id = ?))
       AND NOT (lower(ifnull(from_email, '')) = ? AND lower(ifnull(to_email, '')) = ?)
     ORDER BY created_at ASC LIMIT 100`
  ).bind(learner.code, inscription?.id || "", inscription?.id || "", school, school).all();
  return results || [];
}

async function sendBrevo(env, payload) {
  const key = String(env.BREVO_API_KEY || "").trim();
  if (!key) return { sent: false, reason: "brevo-missing" };
  const response = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers: { "content-type": "application/json", "api-key": key, accept: "application/json" },
    body: JSON.stringify(payload)
  });
  if (!response.ok) {
    const detail = await response.text();
    return { sent: false, reason: detail.slice(0, 180) };
  }
  return { sent: true };
}

export async function sendLearnerMessage(env, learner, inscription, text, meta = {}) {
  const question = clip(text, 8000);
  if (!question) {
    const err = new Error("Message requis");
    err.status = 400;
    err.expose = true;
    throw err;
  }

  const email = String(inscription?.email || "").trim().toLowerCase();
  const school = schoolEmail(env);
  const lessonTitle = clip(meta.lessonTitle, 120);
  const moduleTitle = clip(meta.moduleTitle, 120);
  const courseTitle = clip(meta.courseTitle, 120);
  const contextLines = [];
  if (courseTitle || moduleTitle || lessonTitle) {
    contextLines.push(
      "Contexte cours : " +
        [courseTitle, moduleTitle, lessonTitle].filter(Boolean).join(" › ")
    );
  }
  const body = contextLines.length ? contextLines.join("\n") + "\n\n" + question : question;
  const subject = lessonTitle
    ? "Question leçon — " + lessonTitle + " — " + (learner.name || "apprenant")
    : "Message de " + (learner.name || "un apprenant");

  await recordMail(env, {
    direction: "in",
    fromEmail: email || "apprenant@gocode.local",
    fromName: learner.name || "",
    toEmail: school,
    subject,
    body,
    inscriptionId: inscription?.id || "",
    learnerCode: learner.code
  });

  let emailSent = false;
  if (email) {
    const mail = await sendBrevo(env, {
      sender: { name: "GocodE", email: senderEmail(env) },
      to: [{ email: school, name: "GocodE" }],
      replyTo: { email, name: learner.name || email },
      subject,
      htmlContent: "<p>" + htmlEscape(body).replace(/\n/g, "<br>") + "</p>"
    });
    emailSent = !!mail.sent;
  }

  const instantReply = clip(
    meta.instantReply ||
      (lessonTitle
        ? "Question reçue sur « " +
          lessonTitle +
          " ». Relisez l’exemple et l’exercice guidé, puis repartez de l’étape qui bloque. L’équipe GocodE pourra préciser si besoin."
        : "Message reçu. L’équipe GocodE vous répondra bientôt."),
    4000
  );

  await recordMail(env, {
    direction: "out",
    fromEmail: school,
    fromName: "GocodE",
    toEmail: email || "apprenant@gocode.local",
    subject: "Re: " + subject,
    body: instantReply,
    inscriptionId: inscription?.id || "",
    learnerCode: learner.code
  });

  return { ok: true, emailSent, reply: instantReply };
}

export async function notifyPaymentDue(env, inscription, learner) {
  if (!inscription?.id || inscription.payment_alert_at) return { sent: false, skipped: true };
  const title = COURSE_TITLES[inscription.niveau] || inscription.niveau || "formation";
  const name = ((inscription.prenom || "") + " " + (inscription.nom || "")).trim() || learner.name;
  const unlock = learner?.monthly_unlock_code
    ? "Code personnel de déblocage (cette formation seulement) : " + learner.monthly_unlock_code
    : "Ouvrir l'accès via Admin → Paiement → accès (formation inscrite seulement).";
  const body = [
    name + " a terminé les 3 leçons gratuites.",
    "Formation : " + title,
    "E-mail : " + (inscription.email || "-"),
    "Téléphone : " + (inscription.telephone || "-"),
    unlock,
    "Après paiement : bouton Admin « Paiement → accès » OU envoyer le code MU-… à l'élève.",
    "Le paiement n'ouvre pas les autres formations du catalogue."
  ].join("\n");

  await env.DB.prepare(
    "UPDATE inscriptions SET payment_alert_at = datetime('now'), updated_at = datetime('now') WHERE id = ?"
  ).bind(inscription.id).run();

  await recordMail(env, {
    direction: "out",
    fromEmail: senderEmail(env),
    fromName: "GocodE",
    toEmail: schoolEmail(env),
    subject: "Paiement du mois à confirmer",
    body
  });

  const mail = await sendBrevo(env, {
    sender: { name: "GocodE", email: senderEmail(env) },
    to: [{ email: schoolEmail(env), name: "GocodE" }],
    subject: "Paiement du mois à confirmer — " + name,
    htmlContent: "<p>" + htmlEscape(body).replace(/\n/g, "<br>") + "</p>"
  });
  return { sent: !!mail.sent };
}

export async function sendSchoolReply(env, input) {
  const key = String(env.BREVO_API_KEY || "").trim();
  const to = clip(input.to, 160).toLowerCase();
  const subject = clip(input.subject, 200) || "Message GocodE";
  const body = clip(input.body, 8000);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(to) || !body) {
    const err = new Error("Destinataire et message requis");
    err.status = 400;
    err.expose = true;
    throw err;
  }

  let inscriptionId = clip(input.inscriptionId, 40);
  let learnerCode = "";
  let studentEmail = "";
  if (inscriptionId && env.DB) {
    const linked = await env.DB.prepare(
      "SELECT id, email, access_code FROM inscriptions WHERE id = ?"
    ).bind(inscriptionId).first();
    if (linked) {
      studentEmail = String(linked.email || "").trim().toLowerCase();
      learnerCode = linked.access_code || "";
    }
  }
  if (!learnerCode && env.DB) {
    const linked = await env.DB.prepare(
      "SELECT id, email, access_code FROM inscriptions WHERE email = ? ORDER BY created_at DESC"
    ).bind(to).first();
    if (linked) {
      inscriptionId = linked.id;
      studentEmail = String(linked.email || "").trim().toLowerCase();
      learnerCode = linked.access_code || "";
    }
  }
  if (!learnerCode) {
    const err = new Error("Cette réponse doit partir vers la fiche d'un élève, pour apparaître dans son espace cours.");
    err.status = 400;
    err.expose = true;
    throw err;
  }
  const recipient = studentEmail || to;

  await env.DB.prepare(
    `INSERT INTO mail_messages
     (id, direction, from_email, from_name, to_email, subject, body, inscription_id, learner_code)
     VALUES (?, 'out', ?, 'GocodE', ?, ?, ?, ?, ?)`
  ).bind(
    "mail_" + crypto.randomUUID().replace(/-/g, "").slice(0, 16),
    senderEmail(env),
    recipient,
    subject,
    body,
    inscriptionId || null,
    learnerCode
  ).run();

  if (!key) return { ok: true, emailed: false };
  const html = "<p>" + htmlEscape(body).replace(/\n/g, "<br>") + "</p>";
  try {
    const response = await fetch("https://api.brevo.com/v3/smtp/email", {
      method: "POST",
      headers: { "content-type": "application/json", "api-key": key, accept: "application/json" },
      body: JSON.stringify({
        sender: { name: "GocodE", email: senderEmail(env) },
        to: [{ email: recipient }],
        replyTo: { email: replyMailbox(env, inscriptionId), name: "GocodE" },
        subject,
        htmlContent: html
      })
    });
    return { ok: true, emailed: response.ok };
  } catch (_) {
    return { ok: true, emailed: false };
  }
}
