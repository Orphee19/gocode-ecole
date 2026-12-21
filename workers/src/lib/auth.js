/**
 * Auth JWT (HS256) sans dépendance externe — adapté Workers.
 * Le frontend ne stocke que le token (localStorage).
 */

function b64url(bytes) {
  let str = "";
  const arr = bytes instanceof ArrayBuffer ? new Uint8Array(bytes) : bytes;
  for (let i = 0; i < arr.length; i += 1) str += String.fromCharCode(arr[i]);
  return btoa(str).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

function b64urlJson(obj) {
  return b64url(new TextEncoder().encode(JSON.stringify(obj)));
}

async function hmacKey(secret) {
  return crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign", "verify"]
  );
}

export async function sha256Hex(text) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

function hexToBytes(hex) {
  const clean = String(hex || "");
  if (!/^[0-9a-f]+$/i.test(clean) || clean.length % 2) return null;
  const out = new Uint8Array(clean.length / 2);
  for (let i = 0; i < out.length; i += 1) out[i] = parseInt(clean.slice(i * 2, i * 2 + 2), 16);
  return out;
}

function timingSafeEqual(left, right) {
  const a = String(left || "");
  const b = String(right || "");
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

async function pbkdf2Hex(password, saltHex, iterations) {
  const salt = hexToBytes(saltHex);
  if (!salt) return "";
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(password),
    "PBKDF2",
    false,
    ["deriveBits"]
  );
  const bits = await crypto.subtle.deriveBits(
    { name: "PBKDF2", salt, iterations, hash: "SHA-256" },
    key,
    256
  );
  return [...new Uint8Array(bits)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

/** Vérifie PBKDF2, et encore SHA-256 pour les anciens comptes. */
export async function verifyPassword(password, passwordHash) {
  const stored = String(passwordHash || "");
  const parts = stored.split("$");
  if (parts[0] === "pbkdf2" && parts[1] === "sha256" && parts.length === 5) {
    const iterations = Number(parts[2]);
    if (!Number.isInteger(iterations) || iterations < 10000 || iterations > 200000) return false;
    const hex = await pbkdf2Hex(password, parts[3], iterations);
    return timingSafeEqual(hex, parts[4].toLowerCase());
  }
  const hex = await sha256Hex(password);
  return timingSafeEqual(hex, stored.toLowerCase());
}

export async function signToken(payload, secret) {
  if (!secret) {
    const err = new Error("JWT_SECRET manquant");
    err.status = 500;
    throw err;
  }
  const header = b64urlJson({ alg: "HS256", typ: "JWT" });
  const body = b64urlJson({
    ...payload,
    iat: Math.floor(Date.now() / 1000),
    exp: Math.floor(Date.now() / 1000) + 60 * 60 * 12
  });
  const data = `${header}.${body}`;
  const key = await hmacKey(secret);
  const sig = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(data));
  return `${data}.${b64url(sig)}`;
}

export async function verifyToken(token, secret) {
  if (!token || !secret) return null;
  const parts = token.split(".");
  if (parts.length !== 3) return null;
  const [header, body, signature] = parts;
  const data = `${header}.${body}`;
  const key = await hmacKey(secret);
  const expected = b64url(await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(data)));
  if (!timingSafeEqual(expected, signature)) return null;
  try {
    const json = JSON.parse(atob(body.replace(/-/g, "+").replace(/_/g, "/")));
    if (json.exp && json.exp < Math.floor(Date.now() / 1000)) return null;
    return json;
  } catch {
    return null;
  }
}

export async function authFromRequest(request, env) {
  const header = request.headers.get("Authorization") || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : "";
  const payload = await verifyToken(token, env.JWT_SECRET);
  if (!payload?.sub) return null;

  if (payload.kind === "learner") {
    const learner = await env.DB.prepare(
      "SELECT code, name, niveau, paid_month, access, badges_json, progress_json, paid_tracks_json, paid_months_json, calendar_starts_json, monthly_unlock_code FROM learners WHERE code = ?"
    ).bind(payload.sub).first();
    if (!learner) return null;
    return {
      id: learner.code,
      nom: learner.name,
      email: null,
      role: "eleve",
      classe: learner.niveau,
      kind: "learner",
      learner
    };
  }

  const user = await env.DB.prepare(
    "SELECT id, nom, email, role, classe, actif FROM users WHERE id = ?"
  ).bind(payload.sub).first();

  if (!user || !user.actif) return null;
  return { ...user, kind: "staff" };
}
