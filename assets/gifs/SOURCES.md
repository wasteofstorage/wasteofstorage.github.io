# GIFs de la portada

Los tres archivos de la raíz fueron proporcionados por el usuario. Sus originales permanecen intactos.

Recursos adicionales descargados el 22 de diciembre de 2026:

- `web/flying-saucer-animated.gif`: [Free Animations — Clipart — Animated Gifs, FG-A](https://www.fg-a.com/aliens4.htm), platillo volador animado con transparencia. Crédito: FG-A. Se usa únicamente en cruces ocasionales de la portada; la descarga original permanece intacta.
- `web/explosion-pixel.gif`: [Explosion Gif Transparent, StickStorage / Tenor](https://tenor.com/en-CA/view/explosion-gif-transparent-gif-26964282). Se usa como explosión normal; no incluye misil ni personajes.
- `web/six-seven.gif`: [67 67 Meme, 5or3 / Tenor](https://tenor.com/view/67-67-meme-six-seven-six-seven-gif-1218587358828402467). Conservado como archivo histórico; ya no se carga ni aparece en la web.
- `web/dancing-banana.gif`: [Dancing Banana, Trym Stene](https://trymstene.com/dancing-banana-gif-meme/), versión transparente del sitio del autor. Conservado como archivo histórico; ya no se carga ni aparece en la web.

`prepared/` contiene las versiones con transparencia y las hojas de frames. El manifiesto activo incluye scuba, T-rex, happy cat, el ovni y las dos explosiones. `tools/prepare-memes.py` las prepara de forma reproducible a partir de los originales, retirando los fondos sólidos conectados a los bordes. Del GIF `happy_happy_misil.gif` se extraen por separado los primeros 47 frames del gato saltarín (sin misil ni pequeño rótulo verde) y el tramo final de explosión. Las tres figuras de misil de entrada están dibujadas aparte y nunca se repiten en los estallidos. Los frames del plátano y 67 preparados en la versión anterior no forman parte del manifiesto activo.

La escena conserva los tiempos de cada GIF. Canvas permite pausar de verdad las animaciones, detener el trabajo fuera de pantalla y evitar solicitudes a Tenor o a otros sitios al visitar la web. Las fuentes se registran aquí para conservar la procedencia de los recursos; no implican una licencia exclusiva de la marca.
