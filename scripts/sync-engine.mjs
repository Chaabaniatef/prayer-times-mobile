// Copie le moteur TypeScript depuis le clone local du repo moteur.
// Usage : npm run sync-engine            (cherche ../islamic-prayer-times-engine)
//         npm run sync-engine -- D:\islamic-prayer-times-engine
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { copyFileSync, existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const engineRepo = resolve(process.argv[2] ?? join(root, '..', 'islamic-prayer-times-engine'));
const src = join(engineRepo, 'typescript', 'src', 'prayerEngine.ts');
const dest = join(root, 'src', 'engine', 'prayerEngine.ts');

if (!existsSync(src)) {
  console.error(`Moteur introuvable : ${src}\nIndique le chemin du repo moteur en argument.`);
  process.exit(1);
}

let commit = 'inconnu';
let dirty = false;
try {
  commit = execFileSync('git', ['-C', engineRepo, 'rev-parse', '--short', 'HEAD'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
  dirty = execFileSync('git', ['-C', engineRepo, 'status', '--porcelain', '--', 'typescript/src/prayerEngine.ts'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim() !== '';
} catch {
  // pas de git : on garde « inconnu »
}

copyFileSync(src, dest);
const sha = createHash('sha256').update(readFileSync(dest)).digest('hex').slice(0, 16);
const today = new Date().toISOString().slice(0, 10);

writeFileSync(
  join(root, 'src', 'engine', 'ENGINE_VERSION.md'),
  `# Version du moteur embarqué

Ce dossier contient une **copie** de \`typescript/src/prayerEngine.ts\` du repo
[islamic-prayer-times-engine](https://github.com/Chaabaniatef/islamic-prayer-times-engine).
Ne le modifie pas ici : corrige le moteur dans son repo, puis lance \`npm run sync-engine\`.

- Copie du ${today}
- Commit d'origine : ${commit}${dirty ? ' (avec modifications non committées)' : ''}
- SHA-256 (16 premiers caractères) : ${sha}
`,
);
console.log(`Moteur copié (commit ${commit}${dirty ? ', modifié' : ''}, sha ${sha}).`);
