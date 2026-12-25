# Mi Novena

[Leer la novena](https://lguillermoangaritag.github.io/novena-de-aguinaldos/)

Guía de la Novena de Aguinaldos de Colombia para leer en familia del 16 al 24 de diciembre. El día inicial se calcula con la hora de Bogotá. El 25 sigue en el día 9, para quien termina después de medianoche. En otras fechas se muestra el día 1. Se puede compartir la dirección de cualquier paso.

## Colaborar

1. Haz un fork y clona tu copia.
2. En la carpeta del proyecto ejecuta `python3 -m http.server 8000` y visita http://localhost:8000.
3. Ejecuta `npm install`. Desde entonces cada commit se revisa solo. Las reglas están en `guardas`.
4. Edita las lecturas en `lecturas.js`, los villancicos en `canciones.js` y sus fuentes en `FUENTES.md`, la navegación en `app.js`, las funciones del navegador en `base.js`, la estructura en `index.html` o el diseño en `estilos.css`.
5. Para probar en tu computador, ejecuta `npx playwright install` una vez y luego `npm test`. Con `NAVEGADOR=webkit` o `NAVEGADOR=firefox` se prueba en otro navegador.
6. Envía un pull request con una descripción de los cambios.

Al llegar un cambio a main, GitHub lo revisa y lo prueba en Chrome, Firefox y el motor de Safari, y solo lo publica si todo pasa. El sitio no se compila. `npm run publicado` comprueba la página ya publicada y guarda imágenes. La página guarda las preferencias, el último paso, la canción y la posición de lectura en el navegador. Cada villancico trae su letra y un enlace a un video. No se pide nada a YouTube hasta que alguien toca el enlace.

## Créditos

Textos adaptados de «Novena de Navidad 2026 con links», sin la publicidad ni las ilustraciones de la edición impresa. El código y la ilustración original del pueblo se distribuyen bajo MIT. El pesebre de la portada y las siete escenas de los pasos se crearon con Codex para este proyecto en diciembre de 2026. Los textos tradicionales y los videos de terceros quedan fuera de esa licencia. El origen de cada villancico está en [FUENTES.md](FUENTES.md). Las fuentes Lora y DM Sans y los iconos Lucide tienen sus respectivas licencias en assets.


## Lectura y música

Se sigue el orden de la familia: oración para todos los días, que empieza con la intención de cada persona en voz alta, consideración, la Virgen María, san José y el Niño Jesús. Después quedan los gozos y los villancicos opcionales. La oración a la Virgen María cierra con tres Avemarías; las demás, con un Padrenuestro, un Avemaría y un Gloria, que están una sola vez en `cierre` dentro de `lecturas.js`. Los enlaces numéricos antiguos se interpretan según el orden del PDF. Los nuevos usan el nombre de la sección.

Tras la primera carga completa mediante HTTPS o localhost, las lecturas y las letras locales funcionan sin conexión. La pantalla completa y el bloqueo del apagado dependen del navegador. Las versiones de lectura pueden diferir de los arreglos musicales. WhatsApp abre un mensaje para que el lector elija si quiere enviarlo.
