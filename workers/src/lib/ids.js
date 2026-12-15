/** Identifiants simples (pas de dépendance npm) */

export function createId(prefix) {
  const rand = crypto.randomUUID().replace(/-/g, "").slice(0, 16);
  return `${prefix}_${rand}`;
}
