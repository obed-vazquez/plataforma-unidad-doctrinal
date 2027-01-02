# Libros de la Biblia: especificación técnica

Este documento dice cómo se construye lo que [el análisis de los libros](analisis-req-func.md) pide. Lo que comparten todas las herramientas está en [la especificación técnica compartida](../../specs/especificacion-tecnica.md) y aquí no se repite.

**No se pasa a la siguiente etapa sin el visto bueno del Product Owner.**

## 1. Cómo está hecha

Sigue siendo una página de JavaScript sin framework, con su gráfica en SVG. No usa la base de datos ni el servidor local: sus datos cambian poco, los corrige quien implementa y se publican con el sitio.

| Archivo | Qué es | Qué le pasa |
|---|---|---|
| `js/datos-libros.js` | Los escritos y sus datos | Se conserva. Cada dato completado agrega su fuente |
| `js/datos-ordenes.js` | Los órdenes, sus cajas y los grupos que los usan | Se conserva. Se agregan los que faltan |
| `js/app.js` | Acomodo, dibujo, controles, enlace e imagen | Se conserva y se divide en esas cinco partes, sin cambiar lo que hace |
| `js/i18n.js` | Textos en los dos idiomas | Se conserva |
| `js/qrcode.js` | Código QR | Pasa a `compartido/`, para usar uno solo en la plataforma |
| `pruebas/` | Comprobaciones de los datos | Nuevo |

## 2. Datos

*Cumple: partes B y C.*

**Un escrito** es la unidad más pequeña, con un identificador que no cambia. **Un orden** es una lista de cajas, y cada caja nombra los escritos que junta, el nombre que les da y su agrupación mayor. Ningún orden depende de otro, así que cualquiera puede ir junto a cualquiera.

- **Fechas:** lista de rangos, cada extremo con su año y si es estimado. Con eso se escriben los años, los rangos, las fechas alternativas, las décadas y los siglos. «Desconocido» y «no aplica» son valores distintos de un dato vacío.
- **Fuentes:** cada dato que no viene de la hoja del Product Owner lleva la suya.
- **Número, total y partes de una caja** no se escriben: se calculan.

**Comprobaciones**, que impiden publicar si fallan:

- 39 + 27 en el orden de 66 libros, 24 en el hebreo y 22 (5, 13 y 4) en el de Josefo;
- números únicos y continuos, y cada escrito una vez por orden como máximo;
- toda caja nombra escritos que existen, y no hay dos órdenes idénticos;
- los 275 escritos y los 28 órdenes actuales siguen ahí;
- los 66 libros coinciden con una copia guardada de la hoja del Product Owner;
- todo texto está en los dos idiomas, salvo los nombres hebreos.

## 3. Acomodar y dibujar

*Cumple: partes A y D, RF-E1 a RF-E9.*

Una función recibe los datos y la vista, y devuelve los renglones y las cajas. No dibuja nada, así que se puede probar sola:

1. Reúne los escritos que se ven.
2. Los ordena por las columnas elegidas, una tras otra. Los que no tienen el dato van al final.
3. Junta los que alguna tradición visible agrupa. Manda el orden elegido y después las tradiciones de izquierda a derecha.
4. Coloca los que el orden elegido no tiene, y parte una caja solo si no hay otra forma.
5. Calcula huecos, líneas punteadas, agrupaciones mayores y espacios.

El dibujo usa esa lista. Al cambiar de orden o de columnas, las cajas se mueven a su lugar nuevo.

Los colores salen de la familia de cada columna, definidos para los dos temas, y una misma caja conserva su tono aunque se parta.

## 4. Usar y compartir

*Cumple: RF-E10 a RF-E32.*

- **Vista inicial:** está en un solo lugar del código, y el botón de volver al inicio la usa.
- **Mover columnas:** arrastrando, con pulsación larga en el teléfono, o con el menú de la columna, que también sirve con teclado.
- **Detalle:** se abre al señalar o al enfocar con teclado, y queda fijo con un clic.
- **Leyenda y notas:** van en un pie que se pliega. Ahí está también el resultado de las comprobaciones de los datos, que se hacen otra vez al abrir la página.
- **Enlace:** guarda la vista completa con una versión. Los enlaces actuales se siguen leyendo. Un escrito u orden que ya no existe se ignora.
- **Imagen:** se dibuja la gráfica completa en un SVG aparte, sin controles, con las letras incluidas y una franja con título, dirección y QR. El PNG sale de ahí. Si la gráfica es más grande de lo que admite el navegador, se reduce y se avisa. El QR siempre va oscuro sobre claro.

## 5. Pruebas

Además de las comprobaciones de los datos: el acomodo con combinaciones escritas a mano y con todas las parejas de tradiciones, que ninguna caja se encime, los enlaces actuales, la lectura del QR en los dos temas y el uso en teléfono.

## 6. Dónde se cumple cada requisito

| Requisitos | Sección |
|---|---|
| RNF-A1 a RNF-A3 | 3. El aspecto actual se conserva |
| RF-B1 a RF-B12 | 2 |
| RF-C1 a RF-C13 | 2 |
| RF-D1 a RF-D18 | 3 |
| RF-E1 a RF-E9 | 3 |
| RF-E10 a RF-E32 | 4 |
