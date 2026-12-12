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
const header = readFileSync(join(here, 'src', 'tizen-header.js'), 'utf8');
// El userscript va dentro de una función: así no choca con declaraciones
// globales si TizenBrew lo evalúa más de una vez, y sus errores se muestran
// en el recuadro de diagnóstico de la cabecera.
const body = script.replace(MARK, prelude).replace(/^\s*\/\/ ==UserScript==[\s\S]*?\/\/ ==\/UserScript==\s*/, '');
let out = header + '\ntry {\n(function () {\n' + body + '\n})();\nwindow.__BX_TIZEN_LOG("[BX Tizen] Better xCloud arrancó sin errores.");\n} catch (e) {\n' +
    '  var m = String(e && e.message);\n  if (m.indexOf("[Better xCloud]") === 0) window.__BX_TIZEN_LOG("[BX Tizen] " + m);\n' +
    '  else window.__BX_TIZEN_LOG("[BX Tizen] Fallo al arrancar: " + m + (e && e.stack ? "\\n" + String(e.stack).split("\\n").slice(0, 3).join("\\n") : ""));\n}\n';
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
