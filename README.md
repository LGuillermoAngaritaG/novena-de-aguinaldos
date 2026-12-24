# Mi Novena

[Leer la novena](https://lguillermoangaritag.github.io/novena-de-aguinaldos/)

Guía de la Novena de Aguinaldos de Colombia para leer en familia del 16 al 24 de diciembre. El día inicial se calcula con la hora de Bogotá. El 25 sigue en el día 9, para quien termina después de medianoche. En otras fechas se muestra el día 1. Se puede compartir la dirección de cualquier paso.

## Colaborar

1. Haz un fork y clona tu copia.
2. En la carpeta del proyecto ejecuta `python3 -m http.server 8000` y visita http://localhost:8000.
3. Edita las lecturas en `lecturas.js`, los villancicos en `canciones.js` y sus fuentes en `FUENTES.md`, la navegación en `app.js`, la estructura en `index.html` o el diseño en `estilos.css`.
4. Si cambias recursos, incrementa la versión de caché en `sw.js`, pon el mismo número en cada `?v=` de `index.html`, `estilos.css` y `app.js`, y añade los archivos nuevos al listado.
5. Prueba los nueve días en móvil y escritorio, el cambio de letra y el modo oscuro. Envía un pull request con una descripción de los cambios.

GitHub Pages publica la raíz de main sin compilación. La página guarda las preferencias, el último paso, la canción y la posición de lectura en el navegador. Al abrir Villancicos se carga YouTube en modo de privacidad mejorada.

## Créditos

Textos adaptados de «Novena de Navidad 2026 con links», sin la publicidad ni las ilustraciones de la edición impresa. El código y la ilustración original del pueblo se distribuyen bajo MIT. El pesebre de la portada y las siete escenas de los pasos se crearon con Codex para este proyecto en diciembre de 2026. Los textos tradicionales y los videos de terceros quedan fuera de esa licencia. El origen de cada villancico está en [FUENTES.md](FUENTES.md). Las fuentes Lora y DM Sans y los iconos Lucide tienen sus respectivas licencias en assets.


## Lectura y música

Se sigue el orden de la familia: oración para todos los días, que empieza con la intención de cada persona en voz alta, consideración, san José, la Virgen María y el Niño Jesús. Después quedan los gozos y los villancicos opcionales. La oración a la Virgen María cierra con tres Avemarías; las demás, con un Padrenuestro, un Avemaría y un Gloria, que están una sola vez en `cierre` dentro de `lecturas.js`. Los enlaces numéricos antiguos se interpretan según el orden del PDF. Los nuevos usan el nombre de la sección.

Tras la primera carga completa mediante HTTPS o localhost, las lecturas y las letras locales funcionan sin conexión. La pantalla completa y el bloqueo del apagado dependen del navegador. Las versiones de lectura pueden diferir de los arreglos musicales. Karaoke reproduce videos de YouTube con letra en pantalla, algunos con voz. WhatsApp abre un mensaje para que el lector elija si quiere enviarlo.
