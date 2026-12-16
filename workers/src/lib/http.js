/** Réponses HTTP + CORS */

export function corsHeaders(env) {
  const origin = env.PUBLIC_APP_URL || "*";
  return {
    // * : Pages Cloudflare + GitHub Pages pendant la double diffusion
    "Access-Control-Allow-Origin": "*",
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
