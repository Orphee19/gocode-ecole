import fs from "node:fs";

const b64 = fs.readFileSync(new URL("../assets/logo-mark.png", import.meta.url)).toString("base64");
fs.writeFileSync(
  new URL("../workers/src/data/logo-png.js", import.meta.url),
  "/** Logo GocodE PNG, embarqué dans le ticket PDF. */\nexport const LOGO_PNG_B64 = \"" + b64 + "\";\n"
);
console.log("logo", b64.length);
