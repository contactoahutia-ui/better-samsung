/*
 * Better xCloud para Samsung Tizen (módulo TizenBrew)
 * Este bloque se inserta en el marcador ADDITIONAL CODE del userscript
 * original (igual que hace la versión oficial de LG webOS). Si la página no es
 * xbox.com/play, lanza un error para que el resto del script no se ejecute.
 * Basado en el código adicional que redphx usa para la versión de LG webOS
 * (https://github.com/redphx/better-xcloud-tv, licencia MIT).
 */
{
    // TizenBrew inyecta el script en cada documento nuevo (también en la página
    // de inicio de sesión de Microsoft). Con el mando de la TV es más cómodo
    // iniciar sesión con un código desde el móvil.
    if (window.location.hostname.endsWith('login.live.com') &&
        window.location.pathname.startsWith('/oauth20_authorize.srf')) {
        window.location = 'https://www.xbox.com/play/login/deviceCode';
        throw new Error('[Better xCloud] Ignore');
    }

    // Better xCloud solo debe correr en xbox.com/.../play, en la ventana principal
    if (window.location.hostname !== 'www.xbox.com' || !window.location.pathname.includes('/play') || window.top !== window) {
        throw new Error('[Better xCloud] Ignore');
    }

    // TizenBrew puede evaluar el módulo más de una vez en el mismo documento
    if (window.__BX_TIZEN_LOADED) {
        throw new Error('[Better xCloud] Already loaded');
    }
    window.__BX_TIZEN_LOADED = true;

    // TizenBrew inyecta el script cuando se crea la página (Runtime.evaluate).
    // La primera vez tiene que descargarlo, y puede llegar tarde, cuando
    // xbox.com ya ha cargado su código. En ese caso recargamos una sola vez:
    // en la recarga el script ya está en caché y entra a tiempo.
    try {
        var BX_RELOAD_KEY = 'bx-tizen-late-reload';
        if (document.readyState !== 'loading') {
            if (!window.sessionStorage.getItem(BX_RELOAD_KEY)) {
                window.sessionStorage.setItem(BX_RELOAD_KEY, '1');
                window.location.reload();
                throw new Error('[Better xCloud] Reloading to inject earlier');
            }
        } else {
            window.sessionStorage.removeItem(BX_RELOAD_KEY);
        }
    } catch (e) {
        if (String(e && e.message).indexOf('[Better xCloud]') === 0) throw e;
    }

    // Diagnóstico en pantalla: confirma que el script entró y muestra errores.
    // Para quitarlo, pon DEBUG = false.
    (function () {
        var DEBUG = false; // BX_TIZEN_DEBUG
        if (!DEBUG) return;
        var box = null, lines = [];
        function show(msg, color) {
            lines.push(msg);
            if (lines.length > 6) lines.shift();
            function render() {
                var root = document.body || document.documentElement;
                if (!root) return setTimeout(render, 200);
                if (!box) {
                    box = document.createElement('div');
                    box.style.cssText = 'position:fixed;left:16px;bottom:16px;z-index:2147483647;max-width:70vw;' +
                        'background:rgba(0,0,0,.85);color:#fff;font:16px/1.4 sans-serif;padding:10px 14px;' +
                        'border-radius:8px;border-left:6px solid ' + (color || '#107c10') + ';pointer-events:none;white-space:pre-wrap';
                }
                if (!box.isConnected) root.appendChild(box);
                box.textContent = lines.join('\n');
            }
            render();
        }
        window.__BX_TIZEN_LOG = show;
        show('Better xCloud (Tizen): script inyectado. Chromium ' +
            ((navigator.userAgent.match(/Chrome\/(\d+)/) || [])[1] || '?') + ', readyState ' + document.readyState);
        window.addEventListener('error', function (e) {
            show('Error: ' + (e.message || e) + (e.filename ? ' @' + String(e.filename).split('/').pop() + ':' + e.lineno : ''), '#e81123');
        });
        window.addEventListener('unhandledrejection', function (e) {
            var r = e.reason; show('Promesa rechazada: ' + (r && r.message ? r.message : r), '#e81123');
        });
        var t0 = Date.now();
        (function check() {
            if (document.querySelector('.bx-header-settings-button, [class*="bx-header"], #bx-header')) {
                show('Botón de Better xCloud detectado. Todo bien.');
                setTimeout(function () { if (box) box.style.display = 'none'; }, 8000);
            } else if (Date.now() - t0 < 30000) setTimeout(check, 1000);
            else show('No apareció el botón de Better xCloud en 30 s.', '#ffb900');
        })();
    })();

    // Polyfills para motores Chromium antiguos de Tizen (2022 = M85, 2023 = M94)
    if (typeof window.structuredClone !== 'function') {
        window.structuredClone = function (obj) { return JSON.parse(JSON.stringify(obj)); };
    }
    if (!String.prototype.replaceAll) {
        String.prototype.replaceAll = function (search, replacement) {
            if (search instanceof RegExp) return this.replace(search, replacement);
            return this.split(search).join(replacement);
        };
    }

    window.BX_FLAGS = {
        CheckForUpdate: false,   // las actualizaciones llegan al reconstruir el módulo
        SafariWorkaround: false,
        DeviceInfo: {
            deviceType: 'tizen', // activa la interfaz pensada para mando por defecto
        },
    };
}
