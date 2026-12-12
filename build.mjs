// Construye dist/userScript.js a partir del userscript de Better xCloud.
// Uso:  node build.mjs            (usa src/better-xcloud.user.js)
//       node build.mjs --download (descarga antes la última versión estable)
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const srcPath = join(here, 'src', 'better-xcloud.user.js');
const URL = 'https://github.com/redphx/better-xcloud/releases/latest/download/better-xcloud.user.js';

if (process.argv.includes('--download')) {
    const res = await fetch(URL);
    if (!res.ok) throw new Error('Descarga fallida: ' + res.status);
    writeFileSync(srcPath, await res.text());
    console.log('Userscript descargado.');
}

const script = readFileSync(srcPath, 'utf8');
const prelude = readFileSync(join(here, 'src', 'tizen-prelude.js'), 'utf8');
const MARK = '/* ADDITIONAL CODE */';
if (!script.includes(MARK)) throw new Error('No se encontró el marcador ' + MARK + ' en el userscript.');

const version = (script.match(/@version\s+(\S+)/) || [])[1];
if (!version) throw new Error('No se encontró la versión del userscript.');

mkdirSync(join(here, 'dist'), { recursive: true });
let out = script.replace(MARK, prelude);
// Los TV Samsung antiguos usan Chromium viejo (2020 = M69, 2021 = M76).
// Si el navegador no entiende la sintaxis, descarta el script entero, así que
// lo transpilamos con esbuild (npm i esbuild) a una sintaxis compatible.
try {
    const esbuild = await import('esbuild');
    out = (await esbuild.transform(out, { target: 'chrome69', loader: 'js', charset: 'utf8', legalComments: 'inline' })).code;
    console.log('Transpilado a chrome69 con esbuild.');
} catch (e) {
    if (e && e.code === 'ERR_MODULE_NOT_FOUND') console.warn('AVISO: esbuild no está instalado; el script no se transpila (npm i esbuild).');
    else throw e;
}
writeFileSync(join(here, 'dist', 'userScript.js'), out);

const pkgPath = join(here, 'package.json');
const pkg = JSON.parse(readFileSync(pkgPath, 'utf8'));
pkg.version = version.replace(/-beta.*$/, '') + (pkg.moduleRevision ? '-r' + pkg.moduleRevision : '');
writeFileSync(pkgPath, JSON.stringify(pkg, null, 2) + '\n');
console.log('Listo: dist/userScript.js (Better xCloud ' + version + ')');
