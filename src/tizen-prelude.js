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

    // Better xCloud solo debe correr en xbox.com/.../play
    if (window.location.hostname !== 'www.xbox.com' || !window.location.pathname.includes('/play')) {
        throw new Error('[Better xCloud] Ignore');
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
