// L'export statique écrit les charges RSC de préchargement par segment dans des sous-dossiers
// (`sira/__next.sira/__PAGE__.txt`), alors que le routeur client les demande sous un nom aplati
// (`sira/__next.sira.__PAGE__.txt`). On ajoute ces copies aplaties pour que le préchargement
// fonctionne sur n'importe quel hébergement statique.
import { readdirSync, statSync, copyFileSync, existsSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";

const out = join(fileURLToPath(new URL("..", import.meta.url)), "out");
let copied = 0;

function filesUnder(dir) {
  const res = [];
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) res.push(...filesUnder(p));
    else res.push(p);
  }
  return res;
}

function walk(dir) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (!statSync(p).isDirectory()) continue;
    if (name.startsWith("__next.")) {
      for (const f of filesUnder(p)) {
        const flat = join(dir, relative(dir, f).split(sep).join("."));
        if (!existsSync(flat)) {
          copyFileSync(f, flat);
          copied++;
        }
      }
    } else {
      walk(p);
    }
  }
}

if (existsSync(out)) {
  walk(out);
  console.log(`segments: ${copied} fichiers de préchargement aplatis`);
}
