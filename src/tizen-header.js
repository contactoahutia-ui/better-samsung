/*
 * Cabecera ES5 del módulo de TizenBrew. Va FUERA del userscript para que se
 * ejecute aunque el resto falle, y muestra un recuadro de diagnóstico abajo a
 * la izquierda (solo en xbox.com, ventana principal) si BX_TIZEN_DEBUG = true.
 * También muestra el botón de ajustes de Better xCloud y lo abre con el botón
 * rojo del mando, con o sin diagnóstico.
 */
var BX_TIZEN_DEBUG = false;
(function () {
    if (window.location.hostname !== 'www.xbox.com' || window.top !== window) { window.__BX_TIZEN_LOG = function () {}; return; }
    var box = null, lines = [];
    function render() {
        if (!BX_TIZEN_DEBUG) return;
        var root = document.body || document.documentElement;
        if (!root) { setTimeout(render, 200); return; }
        if (!box) {
            box = document.createElement('div');
            box.style.cssText = 'position:fixed;left:16px;bottom:16px;z-index:2147483647;max-width:70vw;' +
                'background:rgba(0,0,0,.85);color:#fff;font:16px/1.4 sans-serif;padding:10px 14px;' +
                'border-radius:8px;border-left:6px solid #107c10;pointer-events:none;white-space:pre-wrap';
        }
        if (!box.parentNode) root.appendChild(box);
        box.textContent = lines.join('\n');
        box.style.display = '';
    }
    function log(msg) {
        var t = (window.performance && performance.now) ? (performance.now() / 1000).toFixed(1) + 's ' : '';
        lines.push(t + msg);
        if (lines.length > 14) lines.shift();
        render();
    }
    window.__BX_TIZEN_LOG = log;
    // React puede reemplazar el body; volvemos a colocar el recuadro.
    setInterval(function () { if (box && !box.parentNode) render(); }, 1000);
    log('[BX Tizen] Script recibido. Chromium ' +
        ((navigator.userAgent.match(/(?:Chrome|Chromium)\/(\d+)/) || navigator.userAgent.match(/Tizen [\d.]+/) || [])[1] || (navigator.userAgent.match(/Tizen [\d.]+/) || ['?'])[0]) + ', readyState ' + document.readyState);
    // Copia en pantalla los mensajes de consola de Better xCloud y los errores.
    ['log', 'info', 'warn', 'error'].forEach(function (level) {
        var orig = console[level];
        console[level] = function () {
            try {
                var parts = [];
                for (var i = 0; i < arguments.length; i++) {
                    var a = arguments[i];
                    parts.push(typeof a === 'string' ? a.replace(/%c/g, '') : (a && a.message) ? a.message : String(a));
                }
                var text = parts.join(' ');
                if (level === 'error' || level === 'warn' || /Better xCloud|\[Bx|Bx[A-Z]|BX_/.test(text)) {
                    log(level.toUpperCase() + ': ' + text.slice(0, 160));
                }
            } catch (e) {}
            return orig.apply(console, arguments);
        };
    });
    document.addEventListener('DOMContentLoaded', function () { log('Página: DOMContentLoaded'); });
    window.addEventListener('load', function () { log('Página: load completo'); });
    window.addEventListener('error', function (e) {
        log('Error: ' + (e.message || e) + (e.filename ? ' @' + String(e.filename).split('/').pop() + ':' + e.lineno : ''));
    });
    window.addEventListener('unhandledrejection', function (e) {
        var r = e.reason; log('Promesa rechazada: ' + (r && r.message ? r.message : r));
    });
    // Botón ROJO (A) del mando a distancia: abre los ajustes de Better xCloud.
    window.addEventListener('keydown', function (e) {
        if (e.keyCode === 403) {
            var b = document.querySelector('.bx-header-settings-button');
            if (b) { b.classList.remove('bx-gone'); b.click(); log('Abriendo ajustes de Better xCloud'); }
            else log('Aún no está el botón de Better xCloud');
        }
    }, true);
    var t0 = Date.now();
    (function check() {
        var btn = document.querySelector('.bx-header-settings-button');
        if (btn) {
            // Better xCloud lo deja oculto hasta que carga la lista de servidores,
            // que puede no llegar nunca (región no soportada). Lo mostramos ya.
            btn.classList.remove('bx-gone');
            log('Botón de Better xCloud detectado. Botón ROJO del mando = ajustes.');
            setTimeout(function () { if (box) box.style.display = 'none'; }, 30000);
        } else if (Date.now() - t0 < 40000) setTimeout(check, 1000);
        else log('No apareció el botón de Better xCloud en 40 s.');
    })();
})();
