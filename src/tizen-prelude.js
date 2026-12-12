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
    // (y en /auth/msa: tras iniciar sesión Better xCloud fuerza ahí una recarga
    // completa al volver a /play; si no corre en esa página, /play se abre sin él)
    var BX_PATH = window.location.pathname;
    var BX_IS_AUTH = BX_PATH.indexOf('/auth/msa') !== -1;
    if (window.location.hostname !== 'www.xbox.com' || (BX_PATH.indexOf('/play') === -1 && !BX_IS_AUTH) || window.top !== window) {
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
        var lastReload = parseInt(window.sessionStorage.getItem(BX_RELOAD_KEY) || '0', 10);
        if (!BX_IS_AUTH && document.readyState !== 'loading') {
            // Como mucho una recarga cada 15 s, para no entrar en bucle
            if (Date.now() - lastReload > 15000) {
                window.sessionStorage.setItem(BX_RELOAD_KEY, String(Date.now()));
                window.location.reload();
                throw new Error('[Better xCloud] Reloading to inject earlier');
            }
        } else if (!BX_IS_AUTH) {
            window.sessionStorage.removeItem(BX_RELOAD_KEY);
        }
    } catch (e) {
        if (String(e && e.message).indexOf('[Better xCloud]') === 0) throw e;
    }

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
