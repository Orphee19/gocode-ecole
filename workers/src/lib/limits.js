/** Limite de tentatives — stockée dans D1, par adresse IP. */

const WINDOW_MS = 15 * 60 * 1000;

export function clientIp(request) {
  const raw = request.headers.get("CF-Connecting-IP")
    || (request.headers.get("X-Forwarded-For") || "").split(",")[0]
    || "unknown";
  return String(raw).trim().slice(0, 64) || "unknown";
}

function nowIso(date = new Date()) {
  return date.toISOString();
}

export async function assertNotLocked(env, key) {
  const row = await env.DB.prepare(
    "SELECT locked_until FROM auth_limits WHERE key = ?"
  ).bind(key).first();
  if (row?.locked_until && row.locked_until > nowIso()) {
    const err = new Error("Trop de tentatives. Réessayez dans 15 minutes.");
    err.status = 429;
    err.expose = true;
    throw err;
  }
}

export async function recordFailure(env, key, maxFailures) {
  const now = new Date();
  const row = await env.DB.prepare(
    "SELECT failures, window_start, locked_until FROM auth_limits WHERE key = ?"
  ).bind(key).first();

  let failures = 1;
  let windowStart = nowIso(now);
  if (row && row.window_start && (now.getTime() - Date.parse(row.window_start)) < WINDOW_MS) {
    failures = Number(row.failures || 0) + 1;
    windowStart = row.window_start;
  }

  const lockedUntil = failures >= maxFailures
    ? nowIso(new Date(now.getTime() + WINDOW_MS))
    : null;

  await env.DB.prepare(
    `INSERT INTO auth_limits (key, failures, window_start, locked_until)
     VALUES (?, ?, ?, ?)
     ON CONFLICT(key) DO UPDATE SET
       failures = excluded.failures,
       window_start = excluded.window_start,
       locked_until = excluded.locked_until`
  ).bind(key, failures, windowStart, lockedUntil).run();
}

export async function clearFailures(env, key) {
  await env.DB.prepare("DELETE FROM auth_limits WHERE key = ?").bind(key).run();
}
