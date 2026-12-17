/** Réponses HTTP + CORS */

const STATIC_ORIGINS = new Set([
  "https://gocode-ecole.pages.dev",
  "https://orphee19.github.io"
]);

export function scopeEnv(env, request) {
  const scoped = Object.create(env);
  Object.defineProperty(scoped, "__request", { value: request });
  return scoped;
}

function allowedOrigin(env, request) {
  const requested = request?.headers?.get("Origin") || "";
  const publicUrl = String(env.PUBLIC_APP_URL || "https://gocode-ecole.pages.dev").replace(/\/$/, "");
  if (
    requested === publicUrl
    || STATIC_ORIGINS.has(requested)
    || /^https:\/\/[a-z0-9-]+\.gocode-ecole\.pages\.dev$/.test(requested)
    || /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(requested)
  ) {
    return requested;
  }
  return publicUrl;
}

export function corsHeaders(env, request) {
  return {
    "Access-Control-Allow-Origin": allowedOrigin(env, request || env.__request),
    "Vary": "Origin",
    "Access-Control-Allow-Methods": "GET,POST,PUT,PATCH,DELETE,OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Authorization",
    "Access-Control-Max-Age": "86400"
  };
}

export function json(data, env, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      ...corsHeaders(env)
    }
  });
}

export function error(message, status, env) {
  return json({ error: message }, env, status);
}

export async function readJson(request) {
  try {
    return await request.json();
  } catch {
    const err = new Error("JSON invalide");
    err.status = 400;
    err.expose = true;
    throw err;
  }
}
