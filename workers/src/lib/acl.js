/** Contrôle d'accès par rôle */

export function requireRole(user, roles) {
  if (!user || !roles.includes(user.role)) {
    const err = new Error("Accès refusé");
    err.status = 403;
    err.expose = true;
    throw err;
  }
}

export function assertEleveOwnResult(user, eleveId) {
  if (user.role === "admin") return;
  if (user.role === "eleve" && user.id !== eleveId) {
    const err = new Error("Vous ne pouvez voir que vos propres notes");
    err.status = 403;
    err.expose = true;
    throw err;
  }
}

export function assertProfClasse(user, classe) {
  if (user.role === "admin") return;
  if (user.role === "prof" && user.classe !== classe) {
    const err = new Error("Hors de votre classe");
    err.status = 403;
    err.expose = true;
    throw err;
  }
}
