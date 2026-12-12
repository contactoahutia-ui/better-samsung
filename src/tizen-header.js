/*
 * Cabecera ES5 del módulo de TizenBrew. Va FUERA del userscript para que se
 * ejecute aunque el resto falle, y muestra un recuadro de diagnóstico abajo a
 * la izquierda (solo en xbox.com, ventana principal). Para quitarlo, pon
 * BX_TIZEN_DEBUG = false.
 */
var BX_TIZEN_DEBUG = true;
// Aviso inequívoco (temporal) para saber si TizenBrew entrega el script.
if (BX_TIZEN_DEBUG && window.top === window && !window.__BX_TIZEN_ALERTED) {
    window.__BX_TIZEN_ALERTED = true;
    try { alert('[BX Tizen r' + 6 + '] Script recibido en ' + window.location.href); } catch (e) {}
}
(function () {
    if (!BX_TIZEN_DEBUG) { window.__BX_TIZEN_LOG = function () {}; return; }
    if (window.location.hostname !== 'www.xbox.com' || window.top !== window) { window.__BX_TIZEN_LOG = function () {}; return; }
    var box = null, lines = [];
    function render() {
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
        lines.push(msg);
        if (lines.length > 8) lines.shift();
        render();
    }
    window.__BX_TIZEN_LOG = log;
    // React puede reemplazar el body; volvemos a colocar el recuadro.
    setInterval(function () { if (box && !box.parentNode) render(); }, 1000);
    log('[BX Tizen] Script recibido. Chromium ' +
        ((navigator.userAgent.match(/Chrome\/(\d+)/) || [])[1] || '?') + ', readyState ' + document.readyState);
    window.addEventListener('error', function (e) {
        log('Error: ' + (e.message || e) + (e.filename ? ' @' + String(e.filename).split('/').pop() + ':' + e.lineno : ''));
    });
    window.addEventListener('unhandledrejection', function (e) {
        var r = e.reason; log('Promesa rechazada: ' + (r && r.message ? r.message : r));
    });
    var t0 = Date.now();
    (function check() {
        if (document.querySelector('.bx-header-settings-button')) {
            log('Botón de Better xCloud detectado. Todo bien.');
            setTimeout(function () { if (box) box.style.display = 'none'; }, 10000);
        } else if (Date.now() - t0 < 40000) setTimeout(check, 1000);
        else log('No apareció el botón de Better xCloud en 40 s.');
    })();
})();
