# Better xCloud en un TV Samsung (Tizen)

Este paquete lleva [Better xCloud](https://github.com/redphx/better-xcloud) (de redphx) a los televisores Samsung, como **módulo de [TizenBrew](https://github.com/reisxd/TizenBrew)**.

## Por qué un módulo de TizenBrew y no un .wgt suelto

Better xCloud no es una app: es un *userscript* que modifica la web `xbox.com/play` desde el primer instante de carga (`@run-at document-start`).

- En LG webOS, el sistema trae una función para inyectar userscripts y por eso redphx publica un .ipk.
- **Tizen no tiene nada equivalente.** Una app .wgt normal puede abrir xbox.com, pero no puede meter código dentro de esa página (otro origen; además xbox.com no se deja cargar en un iframe y el inicio de sesión de Microsoft no funcionaría desde el origen de la app).
- **TizenBrew** sí lo resuelve: es un .wgt que se instala una vez en modo desarrollador y que inyecta scripts en webs mediante el depurador del propio navegador del TV, en cuanto se crea la página. Es lo que usa, por ejemplo, TizenTube.

Así que el `.wgt` que instalas en el TV es TizenBrew, y Better xCloud entra como módulo.

## Qué hay en esta carpeta

| Archivo | Qué es |
|---|---|
| `package.json` | Manifiesto del módulo de TizenBrew (`packageType: mods`, abre `https://www.xbox.com/play`). `moduleRevision` se suma a la versión (p. ej. 6.7.13-r2) |
| `dist/userScript.js` | El script que se inyecta: Better xCloud 6.7.13 + el bloque para Tizen |
| `src/better-xcloud.user.js` | Userscript original, sin tocar (release v6.7.13) |
| `src/tizen-prelude.js` | Bloque para Tizen: solo actúa en xbox.com/play, cambia el login de Microsoft por el login con código (desde el móvil), activa la interfaz para mando añade dos polyfills para motores Chromium antiguos y recarga la página una vez si el script llegó tarde |
| `build.mjs` | Regenera `dist/userScript.js`. `node build.mjs --download` baja antes la última versión estable |
| `LICENSE-better-xcloud.txt` | Licencia MIT original de Better xCloud (hay que conservarla) |

## Requisitos

- **TV Samsung de 2022 o posterior** (Tizen 6.5+, Chromium 85+). Better xCloud usa funciones de JavaScript que no existen en los modelos 2021 (Chromium 76) o anteriores.
- Suscripción a Xbox Game Pass Ultimate (o la que dé acceso a Cloud Gaming en tu país).
- Mando Xbox conectado al TV por Bluetooth o USB (Samsung admite la Gamepad API desde 2016).
- Un PC en la misma red que el TV.
- Una cuenta de GitHub (gratis) para publicar el módulo.

## Pasos que tienes que hacer tú

### 1. Publicar el módulo en GitHub

TizenBrew descarga los módulos desde jsDelivr, que lee repositorios **públicos** de GitHub (o paquetes de npm). Este repositorio (`zavanet1/better-samsung`) ya es público y tiene `package.json` en la raíz, así que solo hace falta que estos archivos estén en la rama `main`.

Comprueba que abre: `https://cdn.jsdelivr.net/gh/zavanet1/better-samsung/package.json`

### 2. Activar el modo desarrollador en el TV

1. En el TV abre **Apps** y teclea `1 2 3 4 5` con el mando a distancia.
2. Pon **Developer mode** en **On** y escribe la IP de tu PC como *Host PC IP*.
3. Apaga y enciende el TV (reinicio completo).

### 3. Instalar TizenBrew (el .wgt)

La forma más sencilla es **TizenBrew Installer** para PC (ver la [guía oficial](https://github.com/reisxd/TizenBrew/blob/main/docs/README.md)):

1. Descarga y abre *TizenBrew Installer Desktop* en el PC.
2. Pulsa *Install TizenBrew*.
3. En TV con Tizen 7 o superior (2023+) te pedirá iniciar sesión con tu **cuenta Samsung** para crear el certificado de autor y de distribuidor; el instalador firma el .wgt por ti.

Alternativa manual con Tizen Studio: crea un perfil de certificado Samsung (Certificate Manager → *Samsung* → TV, con el DUID del TV), conecta con `sdb connect IP_DEL_TV`, firma con `tizen package -t wgt -s TU_PERFIL -- TizenBrewStandalone.wgt` e instala con `tizen install -n TizenBrewStandalone.wgt -t NOMBRE_DEL_TV`.

### 4. Añadir Better xCloud en TizenBrew

1. Abre TizenBrew en el TV.
2. Entra en el **Module Manager** → *Añadir módulo GitHub* y escribe `zavanet1/better-samsung` (sin `gh/`).
   Antes, cambia la *Host PC IP* del modo desarrollador a `127.0.0.1` y reinicia la TV manteniendo pulsado el botón de encendido; si no, TizenBrew no puede inyectar el script.
3. Vuelve al inicio (icono de la casa), espera a que arriba ponga "Servicio conectado" y abre **Better xCloud**. La primera vez puede recargarse sola una vez.
   Ábrelo justo después de abrir TizenBrew: si antes has entrado en otro módulo (por ejemplo TizenTube), cierra TizenBrew del todo y vuelve a abrirlo.
   Si algo falla, pon `BX_TIZEN_DEBUG = true` en `src/tizen-header.js` y reconstruye: aparece una consola abajo a la izquierda con tiempos y errores. El error `SecurityError: Blocked a frame…` viene de la propia web de Xbox y no afecta.
   Si inicias sesión desde la app, después cierra TizenBrew y vuelve a abrirlo: el salto a la web de Microsoft desconecta la inyección.
4. Para abrir los ajustes de Better xCloud pulsa el botón **rojo (A)** del mando a distancia, o el botón "Better xCloud" arriba a la derecha.
5. Inicia sesión: el script te lleva al login con código; abre en el móvil la dirección que aparece en pantalla e introduce el código.

## Actualizar Better xCloud

```bash
npm i esbuild              # una vez: transpila para TV antiguas
node build.mjs --download   # baja la última versión y regenera dist/userScript.js
```

Si cambias el bloque para Tizen, sube también `moduleRevision` en `package.json`. Sube los archivos cambiados al repositorio. jsDelivr guarda caché; para forzar la actualización abre
`https://purge.jsdelivr.net/gh/zavanet1/better-samsung/dist/userScript.js` y `.../package.json`, y reinicia TizenBrew.

## Limitaciones conocidas

- **No se ha probado en un TV real.** El script se ha comprobado (sintaxis y que solo se activa en xbox.com/play), pero el rendimiento del streaming depende del motor web del TV.
- Si xbox.com no carga bien o no detecta el mando, prueba en la configuración de Better xCloud a cambiar el *User-Agent* (perfil "Samsung Smart TV") o los ajustes de vídeo.
- En TV 2022+ Samsung ya incluye la app oficial de Xbox en Gaming Hub; esta opción solo tiene sentido si quieres las funciones extra de Better xCloud.

## Licencias

- **Better xCloud**: MIT © redphx y otros. Permite copiar, modificar y redistribuir siempre que se mantenga el aviso de copyright y la licencia (`LICENSE-better-xcloud.txt`). El bloque para Tizen se basa en el código de la versión webOS de redphx ([better-xcloud-tv](https://github.com/redphx/better-xcloud-tv), también MIT).
- **TizenBrew**: GPL-3.0. Este paquete no incluye ni modifica TizenBrew; solo es un módulo que TizenBrew descarga, así que no hay conflicto.
- Uso personal. Xbox y xCloud son marcas de Microsoft; este proyecto no está afiliado ni a Microsoft ni a Samsung.
