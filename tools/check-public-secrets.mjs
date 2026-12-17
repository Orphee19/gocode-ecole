import fs from "node:fs";
import path from "node:path";

const root = process.argv[2] || ".";
const banned = [
  "GocodE-Admin-2026!",
  "MOIS-GOCODE",
  "adminPasswordHash",
  "monthlyUnlockCode"
];

const publicRoots = ["js", "cours", "admin.html", "index.html", "inscription.html", "README.md"];
const hits = [];

function walk(target) {
  const full = path.join(root, target);
  if (!fs.existsSync(full)) return;
  const stat = fs.statSync(full);
  if (stat.isDirectory()) {
    for (const name of fs.readdirSync(full)) walk(path.join(target, name));
    return;
  }
  if (!/\.(js|html|md)$/.test(target)) return;
  const text = fs.readFileSync(full, "utf8");
  for (const needle of banned) {
    if (text.includes(needle)) hits.push(target + " contient " + needle);
  }
  if (target.replace(/\\/g, "/").startsWith("js/") && /(?:^|[^\w])answer\s*:/.test(text)) {
    hits.push(target + " contient un corrigé de QCM");
  }
}

for (const item of publicRoots) walk(item);

if (hits.length) {
  console.error(hits.join("\n"));
  process.exit(1);
}
console.log("Contrôle public OK");
