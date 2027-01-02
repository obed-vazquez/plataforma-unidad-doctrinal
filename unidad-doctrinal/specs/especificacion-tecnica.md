# Documentos de Unidad Doctrinal: especificación técnica

Este documento dice cómo se construye lo que [el análisis de los documentos](analisis-req-func.md) pide. Lo que comparten todas las herramientas está en [la especificación técnica compartida](../../specs/especificacion-tecnica.md) y aquí no se repite.

**No se pasa a la siguiente etapa sin el visto bueno del Product Owner.** Lo que falte se busca primero en el análisis y en [unidad-doctrinal](https://github.com/obed-vazquez/unidad-doctrinal), y si no se resuelve, se pregunta.

## 1. Cómo se arma

Cada documento es una página HTML ya terminada, así que se lee sin el servidor local y los buscadores la leen completa. Se hace en dos pasos separados:

```mermaid
flowchart LR
  G[Google Docs] -->|1. traer| O[originales/: HTML tal como llega]
  O -->|2. preparar| P[Páginas de doctrinal.whiteweb.mx]
  D[documentos.json] --> P
  T[Títulos, descripciones, preguntas y traducciones] --> P
```

Guardar el original sin tocar permite cambiar cómo se ve todo sin volver a pedirlo a Google.

| Carpeta o archivo | Qué es | Estado |
|---|---|---|
| `scripts/prepara-documentos.mjs` | Arma las páginas | Existe y se amplía |
| `scripts/colores.mjs` | Ajusta los colores a los dos temas | Existe |
| `complementos/buscador.js`, `documento.css` | Buscador y estilo | Existen |
| `datos/originales.json` | De qué Google Doc sale cada página | Existe. Su contenido pasa a `documentos.json` |
| `scripts/traer.py` | Trae el HTML de Google Docs | Nuevo |
| `originales/<id>/` | HTML e imágenes, sin cambios | Nuevo |
| `datos/fichas/<id>.json` | Título, descripción y preguntas en los dos idiomas, y si se revisaron | Nuevo |
| `traducciones/<id>.json` | Fragmentos traducidos, con su huella y estado | Nuevo |

`datos/fichas` recibe lo que hoy está en `preguntas.json`, `titulos-por-nombre.txt`, `sin-preguntas.txt` y `excluidos.txt` del repositorio anterior (RF-C13).

## 2. Traer

*Cumple: RF-A1 a RF-A16.*

Es el trabajo de HTML de `documentos.yml`, separado del de Markdown, con el mismo programa para recorrer Drive:

1. Revisa qué documentos de la carpeta cambiaron desde la última vez.
2. Descarga cada uno como página web comprimida, con sus imágenes.
3. Lo revisa: que tenga título o texto, que no haya perdido más de la mitad del contenido y que todas sus imágenes estén.
4. Si pasa, reemplaza el original guardado. Si no, conserva el anterior y anota el motivo.
5. Prepara las páginas, corre las comprobaciones y publica. Una página que falla al prepararse conserva su versión anterior.

**Pestañas.** Google exporta el documento entero, así que se usa la lista de pestañas del documento para reconocer las ocultas y quitarlas al preparar. Si no se puede reconocer con seguridad dónde empieza y termina una, el documento no se actualiza y se avisa, para no publicar algo que se pidió ocultar.

**El repositorio es público.** Un documento en espera, excluido u oculto no se guarda: solo queda su identificador. Lo mismo para las pestañas ocultas, que se quitan **antes** de guardar el original.

**Decisiones**, en `documentos.json`, por documento o por carpeta:

| Decisión | Página | Buscadores y buscador | 
|---|---|---|
| `publicar` | Sí | Sí |
| `sin_buscadores` | Sí | `noindex`, y fuera de la lista para buscadores |
| `excluir` | No | No |
| `pendiente` | No, hasta decidir | No |

Manda la del documento. Si no tiene, la de la carpeta más cercana. Una que ya no está en Google se marca como `sin_original` y sigue publicada hasta que se decida.

**Reporte.** Cada actualización escribe qué es nuevo, cambió, se movió, ya no está, falló o necesita atención, con qué hacer. La página de revisión lo muestra.

## 3. Preparar las páginas

*Cumple: RF-B1 a RF-B15, RNF-B1.*

1. **Limpiar:** quita programas y todo lo que no esté en la lista permitida.
2. **Estilos:** junta los repetidos de Google en clases, para que la página pese menos y se vea igual.
3. **Colores:** `colores.mjs` cambia cada uno por una variable con su tono para el tema oscuro y el claro. Conserva la diferencia entre ellos y alcanza el contraste mínimo.
4. **Enlaces:** un Google Doc publicado lleva a su página, con un enlace pequeño al original. Uno sin publicar lleva al original. Se quita el paso intermedio de Google. Los enlaces internos que ya no llevan a nada se muestran como texto.
5. **Tablas anchas:** se desplazan dentro de su propio espacio.
6. **Imágenes:** en un formato ligero y con su tamaño escrito, para que la página no salte al cargar.
7. **Partes de la página:** menú, botón para subir, preguntas, contenido y enlace al original.

**Subir.** El destino sale de las carpetas: el índice de la suya y, si no tiene, el de la superior. El botón dice su nombre. El índice principal no lo lleva.

**Índices.** Si una carpeta no tiene el suyo, se arma uno. Cada índice termina con los documentos de su carpeta que su texto no menciona. Una prueba sale del índice principal y falla si no llega a todos los publicados.

## 4. Direcciones

*Cumple: RF-B21 a RF-B24.*

Cada documento tiene una dirección corta sacada de su título, guardada en `documentos.json` la primera vez. No cambia al renombrarlo o moverlo. Si dos coinciden, la segunda agrega una palabra que la distinga. Las actuales se conservan.

Las dos versiones son archivos distintos, así que los buscadores leen cada una completa. La versión en inglés está en `/en/` seguido de la misma dirección. Un enlace con `?lang=en` lleva a ella, para que funcione igual que en las demás herramientas.

Las direcciones del sitio anterior están en la lista compartida, y cada una tiene su página que lleva a la nueva.

## 5. Traducción

*Cumple: RF-B16 a RF-B18.*

Cada documento se divide en párrafos, celdas y elementos de lista. La huella de cada uno se calcula sin los estilos, así que un cambio de color no lo vuelve a traducir. El formato, los enlaces y las citas se protegen con marcas, como dice la parte compartida.

Las traducciones se guardan en el repositorio porque la página se arma ahí. Si el servidor está apagado, la página se publica con los fragmentos nuevos en su idioma original, y se completan en la siguiente actualización.

## 6. Buscador

*Cumple: RF-B19, RF-B20, RF-B25, RF-B26.*

- **Entre documentos:** usa `buscador.json`, con título, preguntas y sección en los dos idiomas, sin acentos ni mayúsculas. Se descarga al abrir el buscador.
- **Dentro del documento:** recorre el texto de la página, también cuando una palabra está partida por el formato. Muestra dónde aparece, va al lugar y lo resalta.
- **Se abre** con su botón, `Ctrl`+`F`, `Ctrl`+`K` o `/`.
- **Antes de escribir** muestra algunas preguntas de ejemplo, tomadas de `buscador.json`.
- **Un resultado en el otro idioma** lo dice. Si la lista no se pudo cargar, también, y sigue buscando dentro del documento.

## 7. Títulos, descripciones y preguntas

*Cumple: parte C.*

- **Proponer.** Cuando un documento es nuevo o cambió, se prepara una propuesta de título, descripción y preguntas a partir del texto completo, con las instrucciones de `REGENERAR-PREGUNTAS.md`. Usa el mismo servicio que la traducción definitiva, o un archivo para hacerlo aparte.
- **Revisar.** Queda en `por_revisar`. La página sigue con las revisadas antes o, si no había, sin preguntas. Nunca se publica una que nadie leyó.
- **Comprobar.** Se avisa si una pregunta está en dos documentos, si falta la del versículo que analiza y si el título solo salió del nombre del archivo.
- **No llevan** los índices, las plantillas, los procesos internos y los muy cortos, marcados con `sin_preguntas`.
- **En la página** van al inicio, y también como datos para buscadores, junto con el título, la descripción y los idiomas.
- **Visitas.** Se conservan las dos herramientas actuales con sus identificadores, para no perder el historial. Solo se cargan en el sitio publicado.

## 8. Pruebas

- Cada página nueva contra la actual: el mismo texto, las mismas imágenes y los mismos enlaces.
- Contraste de todos los colores en los dos temas.
- Una actualización con un documento vacío, uno movido, uno renombrado, uno borrado y uno que falla.
- Una pestaña oculta con una palabra única, que no debe aparecer en el repositorio ni en el sitio.
- Todos los documentos publicados son alcanzables, y todas las direcciones anteriores llegan.
- Lectura en teléfono sin desplazamiento lateral de la página.

## 9. Dónde se cumple cada requisito

| Requisitos | Sección |
|---|---|
| RF-A1, RF-A2 | 1, 2 y 3 |
| RF-A3 a RF-A16 | 2, y sección 12 de la compartida |
| RF-B1 a RF-B15, RNF-B1 | 3 |
| RF-B16 a RF-B18 | 5 |
| RF-B19, RF-B20, RF-B25, RF-B26 | 6 |
| RF-B21 a RF-B24 | 4, y sección 2 de la compartida |
| RF-C1 a RF-C13 | 7 |
