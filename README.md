# Unidad Doctrinal

Este repositorio reúne todo el proyecto **Unidad Doctrinal** en una sola plataforma y es el punto de entrada a cada una de sus funcionalidades: los documentos, el árbol de posturas y creencias, la línea del tiempo, la Biblia y otros recursos.

También es la bóveda de conocimiento (**Vault**) del proyecto: aquí se guardan sus notas y documentos en Markdown, que se pueden abrir con herramientas como [Obsidian](https://obsidian.md/).

## Funcionalidades

| Funcionalidad | Para qué sirve | Carpeta | Dirección |
| --- | --- | --- | --- |
| Página de inicio | Presenta la plataforma y lleva a todo lo demás | raíz | `unidad.whiteweb.mx` |
| Documentos de Unidad Doctrinal | Leer y recorrer los estudios que se escriben en Google Docs | [unidad-doctrinal](unidad-doctrinal/) | `doctrinal.whiteweb.mx` |
| Árbol de posturas y creencias | Descubrir cómo se llama lo que cada quien cree, y explorar, comparar y estudiar las posturas | [arbol](arbol/) | `unidad.whiteweb.mx/tree` |
| Línea del tiempo de las Escrituras | Recorrer sus eventos, con guías y presentaciones | [linea-del-tiempo](linea-del-tiempo/) | `unidad.whiteweb.mx/timeline` |
| Biblia (Truth and Bible) | Leerla y estudiarla con notas, resaltados y marcadores | [en su propio repositorio](https://github.com/obed-vazquez/truth-and-bible) | `unidad.whiteweb.mx/bible` |
| Libros de la Biblia | Ver cómo cada tradición los cuenta, los nombra y los ordena | [libros-de-la-biblia](libros-de-la-biblia/) | `unidad.whiteweb.mx/bible-books` |
| Recursos | Reunir las herramientas pequeñas | [recursos](recursos/) | `unidad.whiteweb.mx/resources` |
| Tabla de inspiración | Comparar las posturas sobre la inspiración y el origen del texto bíblico | [recursos/tabla-inspiracion](recursos/tabla-inspiracion/) | `unidad.whiteweb.mx/inspiration` |
| Revisión, solo para el Product Owner | Decidir qué propuestas al árbol y a la línea del tiempo pasan a ser contenido oficial | raíz | `unidad.whiteweb.mx/review` |

Lo que debe hacer cada una está en la carpeta `specs/` dentro de la suya, y lo que comparten todas, en [`specs/`](specs/requerimientos-prd-narrative.md).

## Cómo abrirla en tu computadora

Hace falta [Node.js](https://nodejs.org/) 22 o más reciente. La primera vez se instala lo necesario:

```
npm install
```

Después, cada vez que se quiera abrir:

```
npm start
```

La plataforma completa queda en `http://localhost:4200`, con las mismas direcciones que en internet: `/tree`, `/timeline`, `/bible` y las demás. Los documentos se abren en `/doctrinal/`.

## Visión y propósito

**Unidad Doctrinal** (*Doctrinal Unity*) es una iniciativa liderada por un grupo de personas dedicadas a la investigación rigurosa, el estudio sistemático y la búsqueda constante de la verdad revelada por Dios.

El propósito de esta plataforma es:

1. **Unificar:** reunir en un solo lugar los recursos y herramientas que se desarrollaron por separado, con un mismo diseño y una misma forma de trabajar.
2. **Expandir y profundizar:** agregar nuevos estudios, investigaciones, diagramas y recursos doctrinales.
3. **Fomentar la interconexión:** relacionar doctrinas, textos bíblicos, antecedentes históricos y temas teológicos de manera fluida y coherente.
4. **Abrir la participación:** que cualquier persona que esté estudiando pueda proponer mejoras.

## Objetivos del repositorio

- **Preservación y accesibilidad:** que los estudios y documentos de investigación se conserven en Markdown, un formato de texto plano que no depende de plataformas propietarias.
- **Unificación del conocimiento:** construir una base documental sistemática que sirva como referencia clara para la enseñanza, el estudio individual y el debate teológico fraterno.
- **Dos idiomas:** el idioma principal de trabajo es el **español**, y la plataforma se puede usar en español y en inglés.

## Fuentes oficiales

- [Documento principal en Google Docs](https://docs.google.com/document/d/11AA-q7WJT9KE5S4CMfm4IpKPPTbegSrFdW3qx-4Z5E4/edit?usp=drive_web&ouid=111370028134665902682), con acceso público para lectura y comentarios.
- [Carpeta de recursos en Google Drive](https://drive.google.com/drive/folders/0B-9PnaxsQwDUOVE0ZDJQQk80SGs?resourcekey=0-nc0kG3WmircBx3CI-TW9Tg).

## Convenciones de las notas

- **Formato:** Markdown estándar (`.md`).
- **Idioma:** las descripciones, los metadatos y los índices principales van en español. Un texto en inglés lleva un encabezado que lo indica y, de ser posible, una síntesis en español.
- **Enlaces internos:** se usan enlaces entre notas (`[[Nombre de la Nota]]` o `[Texto](archivo.md)`) para conectar conceptos teológicos, pasajes y fuentes.
- **Documentos de Google Docs:** el original siempre es el de Google Docs. Su copia en Markdown no se corrige a mano, porque cada actualización la reemplaza.

Otras convenciones están en la carpeta oficial de Google Drive.

## Licencia y contacto

Este proyecto tiene fines educativos, teológicos y de difusión abierta de la Verdad Revelada. Para más información, comentarios o colaboración directa, visita el [sitio de Unidad Doctrinal](https://unidad.whiteweb.mx/).
