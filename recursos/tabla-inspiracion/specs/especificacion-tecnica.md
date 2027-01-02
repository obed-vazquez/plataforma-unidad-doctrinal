# Tabla comparativa sobre la inspiración y el origen del texto bíblico: especificación técnica

Este documento dice cómo se construye lo que [el análisis de la tabla](analisis-req-func.md) pide. Lo que comparten todas las herramientas está en [la especificación técnica compartida](../../../specs/especificacion-tecnica.md) y aquí no se repite.

**No se pasa a la siguiente etapa sin el visto bueno del Product Owner.**

## 1. Cómo está hecha

Sigue siendo una página de JavaScript sin framework. No usa la base de datos ni el servidor local: el contenido está en `datos/`, lo corrige quien implementa y se publica con el sitio. Por eso funciona siempre (RF-C8).

La tabla y la ficha leen el mismo archivo, y ninguna tiene textos propios (RF-A3).

## 2. Contenido

*Cumple: parte A.*

Cada postura tiene un identificador, sus valores en los ejes (alcance, objeto y método), si está dentro de la teopneustia, y un texto por criterio en los dos idiomas. Los criterios tienen identificador, título y grupo.

El orden es el de la lista. El nombre corto sale de los ejes.

Al publicar se comprueba que haya 10 posturas y 19 criterios, que ninguna celda esté vacía en ningún idioma y que las dos posturas fuera de la teopneustia estén al final. Para saber si el inglés sigue al día, cada texto guarda la huella del español del que salió.

## 3. Elegir y comparar

*Cumple: parte B.*

Todo lo que la persona ajusta está en un solo objeto: posturas, criterios, lo fijado y los anchos de cada orientación, orientación, densidad y «Solo diferencias». Dibujar es una función de ese objeto y del contenido.

- **Elegir por ejes** reemplaza la lista de posturas. Los ejes no se guardan como filtro.
- **Voltear** cambia la orientación. Cada una tiene sus propios fijados y anchos.
- **Fijar** usa columnas pegadas a la orilla. Antes de fijar se mide lo que quedaría libre y, si no alcanza, se avisa.
- **Ancho automático:** el más angosto en que todos los textos de la columna caben en tres líneas. Se busca midiendo con la letra real y se guarda hasta que cambie el idioma o la densidad.
- **Coincidir** es tener el mismo texto en el idioma que se ve, sin interpretar. El resultado se marca con color y con un símbolo.

Sigue siendo una tabla de HTML, con sus encabezados marcados, para que un lector de pantalla diga a qué postura y criterio corresponde cada celda.

## 4. Leer y compartir

*Cumple: parte C.*

- **Ficha:** una ventana con los 19 criterios. Se abre en el que se pulsó, regresa el foco a su celda al cerrarse y se puede recorrer con teclado.
- **Guía:** la ventana «Cómo leer esta tabla» explica los ejes. Sus textos están en `js/i18n.js`.
- **Teléfono:** la misma información se dibuja como fichas apiladas, con el mismo objeto de ajustes.
- **Enlace:** lleva los ajustes, con una versión. Los enlaces actuales se siguen leyendo.
- **Última vista:** en el navegador. Si hay un enlace, manda el enlace.
- **Desde el árbol:** se llega con un enlace que trae las posturas ya elegidas.

## 5. Pruebas

El contenido contra el de la tabla actual, celda por celda; las combinaciones de ejes; «Solo diferencias» con cero, una, dos y diez posturas; voltear y regresar sin perder ajustes; las diez posturas a la vista en 1920 de ancho; y los enlaces actuales.

## 6. Dónde se cumple cada requisito

| Requisitos | Sección |
|---|---|
| RF-A1 a RF-A6 | 2 |
| RF-B1 a RF-B20 | 3 |
| RF-C1 a RF-C10 | 4, y 1 (RF-C8) |
