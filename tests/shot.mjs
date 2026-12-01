// Planche d'images d'une ou plusieurs animations, en PNG, sans ouvrir de navigateur à l'écran (Edge sans fenêtre).
// node tests/shot.mjs id1,id2 [vue=profil|trois|face|dessus] [n=10] [sortie.png]
// Puis ouvrir l'image PNG pour la regarder.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const [ids = '', view = 'profil', n = '10', outArg] = process.argv.slice(2);
if (!ids) { console.log('Usage : node tests/shot.mjs id1,id2 [profil|trois|face|dessus] [n] [sortie.png]'); process.exit(1); }
const EDGE = ['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Microsoft/Edge/Application/msedge.exe'].find(existsSync);
const dir = join(root, 'tests', 'shots');
mkdirSync(dir, { recursive: true });
const out = outArg || join(dir, ids.replace(/[^a-z0-9,-]/gi, '').split(',').join('_').slice(0, 80) + '-' + view + '.png');
const list = ids.split(',');
const H = 170, W = 1300, rows = list.length;
const url = pathToFileURL(join(root, 'dev.html')).href + `?q=${ids}&n=${n}&c=${n}&h=${H}&w=${W}&v=${view}`;
execFileSync(EDGE, ['--headless=new', '--disable-gpu', '--allow-file-access-from-files', '--hide-scrollbars', `--window-size=${W + 20},${rows * (H + 26) + 20}`, '--virtual-time-budget=4000', `--screenshot=${out}`, url], { stdio: 'ignore' });
console.log(out);
