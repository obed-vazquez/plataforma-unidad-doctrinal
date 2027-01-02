# Lo que comparte toda la plataforma: especificación técnica

Este documento dice cómo se construye lo que [el análisis compartido](analisis-req-func.md) pide. Cada parte indica qué requisitos cumple, y la sección 17 los recorre todos.

- **No se pasa a la siguiente etapa sin el visto bueno del Product Owner.** La construcción empieza cuando lo tenga este documento. La regla aplica a cualquier tema que se esté tratando, y también a los LLM que apoyen en el proyecto.
- **No es un documento cerrado.** Lo que falte se busca primero en el análisis y en los repositorios anteriores. Si ahí tampoco se resuelve, se le pregunta al Product Owner.
- **Las decisiones que le tocan al Product Owner o al maintainer están en la sección 18.** El resto del documento sigue la opción recomendada en cada una.

Lo propio de cada funcionalidad está en su especificación técnica:

- [Árbol de posturas y creencias](../arbol/specs/especificacion-tecnica.md)
- [Línea del tiempo de las Escrituras](../linea-del-tiempo/specs/especificacion-tecnica.md), con sus líneas internas
- [Documentos de Unidad Doctrinal](../unidad-doctrinal/specs/especificacion-tecnica.md)
- [Libros de la Biblia](../libros-de-la-biblia/specs/especificacion-tecnica.md)
- [Tabla de inspiración](../recursos/tabla-inspiracion/specs/especificacion-tecnica.md)
- La Biblia (Truth and Bible), en [su repositorio](https://github.com/obed-vazquez/truth-and-bible/tree/current-stable/docs/web-app)

## 1. Cómo está armada

```mermaid
flowchart LR
  P[Navegador de la persona]
  S[Sitio en GitHub Pages: páginas y programas]
  subgraph CF[Almacenamiento siempre disponible: Cloudflare R2]
    C[Copia publicada]
    R[Respaldos cifrados]
  end
  subgraph SL[Puede estar apagado: servidor local]
    A[Servidor de la plataforma]
    B[Servidor de la Biblia]
    D[(Bases de datos)]
  end
  subgraph GH[GitHub]
    G[Repositorio y tareas automáticas]
  end
  GD[Google Docs]
  T[Servicios de traducción]
  P -->|1. abre| S
  P -->|2. lee| C
  P -->|3. pregunta si hay algo nuevo| A
  P --> B
  A --> D
  B --> D
  A -->|publica| C
  A -->|guarda| R
  A --> T
  GD -->|trae| G
  G -->|publica| S
```

| Parte | Con qué se hace | Por qué |
|---|---|---|
| Página de inicio, Biblia, Recursos y revisión | Angular, en `src/` | Ya están hechas así, con el diseño aprobado |
| Línea del tiempo | Angular, en `linea-del-tiempo/` | Ya existe y conserva su motor de dibujo |
| Árbol, Libros de la Biblia y tabla de inspiración | JavaScript sin framework, en sus carpetas | Funcionan. Reescribirlos pondría en riesgo lo que hoy sirve (RNF-A2) sin que la persona gane nada |
| Menú, barra, tema, idioma y propuestas | JavaScript en `compartido/`, igual para todas | Lo usan herramientas hechas de dos maneras distintas |
| Sitio publicado | GitHub Pages | Donde ya están los sitios actuales. Lo decidió el Product Owner (sección 2) |
| Copia publicada y respaldos | Cloudflare R2 | No depende del servidor local |
| Servidor de la plataforma | Java (la versión LTS vigente) con Spring Boot 4, en `servidor/` | Es la misma base que pide la Biblia, que aprovecha código de AndBible escrito para la JVM. Así se mantiene un solo tipo de servidor |
| Bases de datos | PostgreSQL | Transacciones, JSON con índices y respaldos sencillos |
| Entrada al servidor local | Cloudflare Tunnel | El servidor abre la conexión hacia afuera. No se abre ningún puerto ni se conoce la dirección de la casa |
| Tareas automáticas | GitHub Actions | Traen los documentos aunque el servidor local esté apagado |

El servidor de la plataforma es **uno solo, dividido en módulos**: `contenido`, `propuestas`, `publicacion`, `traduccion`, `documentos` y `cuentas`. Un módulo no lee las tablas de otro: usa sus funciones. El de la Biblia es otro programa, vive en su repositorio y conserva la licencia GPL de AndBible.

**Carpetas que se agregan al repositorio:**

```
servidor/            servidor de la plataforma, con sus pruebas y las versiones de su base de datos
sitio/               las direcciones anteriores y los programas que arman las páginas
traslado/            pasa el contenido actual a la base de datos y compara
apologetica/         documentos en Markdown, traídos de Google Docs
definiciones/        definiciones y demás notas del Vault
documentos.json      qué carpetas se traen, y qué documentos y pestañas se publican
terminos.json        términos doctrinales y nombres propios, en los dos idiomas
.github/workflows/   tareas automáticas
```

Antes de construir se pasa Angular a una versión con soporte vigente, porque el soporte de cada una dura año y medio.

## 2. El sitio publicado

*Cumple: RF-A1 a RF-A6, RF-C1 a RF-C10, RNF-A6.*

El sitio se queda en GitHub Pages. Pages entrega archivos y no ejecuta nada, así que todo lo que depende de la dirección se prepara al publicar o lo resuelve el navegador.

| Dominio | Qué responde |
|---|---|
| `unidad.whiteweb.mx` | Este repositorio: inicio, árbol, línea del tiempo, Biblia, libros, recursos, tabla y revisión |
| `doctrinal.whiteweb.mx` | Un segundo repositorio, que solo recibe las páginas de los documentos ya armadas. Hace falta porque Pages admite un dominio por sitio |
| `timeline.whiteweb.mx` | Un tercero, con una sola página que lleva a `unidad.whiteweb.mx/timeline` y conserva la ruta y los parámetros |
| `datos.whiteweb.mx` | La copia publicada, directamente desde R2 |
| `api.whiteweb.mx` | El servidor de la plataforma, por el túnel |
| `api-biblia.whiteweb.mx` | El servidor de la Biblia, por el túnel |

**Páginas con contenido propio.** Al publicar se arma un archivo por cada evento, postura y capítulo de la Biblia, con su título, su descripción y su imagen, como ya hace `scripts/cabeceras.mjs` con las herramientas. Cuando cambia la copia publicada, el servidor pide que se publique otra vez el sitio, con un máximo de una por hora.

**Una dirección sin archivo** recibe `404.html`. Esa página reconoce si es de una herramienta, como la de un evento recién aprobado o `/bible/john/3/16-18`, y la abre. Si no, dice que no existe (RF-C9).

**Direcciones anteriores.** Cada una tiene una página mínima que lleva a la nueva de inmediato. Un programa corto conserva los parámetros y lo que va después de `#`, y la etiqueta `refresh` funciona aunque no se ejecute. Google interpreta esa etiqueta, cuando es inmediata, [como un cambio definitivo](https://developers.google.com/search/docs/crawling-indexing/301-redirects) (RF-C6).

`sitio/direcciones.json` tiene la lista. Se genera a partir de los sitios actuales, y es también la que recibe el maintainer (RF-C7). Una prueba sigue cada dirección y falla si alguna no llega, da más de un salto o vuelve a un dominio por el que ya pasó.

**Lo que se pierde frente a un servidor que responda por cada dirección**, aceptado por el Product Owner:

- No hay redirecciones 301. La persona ve una página en blanco un instante, y otros buscadores pueden tardar más en reconocer el cambio.
- La vista previa al compartir usa los textos en español, aunque el enlace lleve `lang=en`. Los documentos no tienen este problema, porque su versión en inglés es otra página.
- Un enlace a unos versículos, o a un evento que todavía no tiene su archivo, se abre bien pero puede no mostrar vista previa.
- Pages decide las cabeceras y cuánto se guardan los archivos en el navegador.

**Las raíces no redirigen.** `unidad.whiteweb.mx/` y `doctrinal.whiteweb.mx/` entregan su propia página.

**Límites.** Pages admite [1 GB por sitio y unos 100 GB de tráfico al mes](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits). Las versiones de la Biblia y el audio no cuentan, porque están en `datos.whiteweb.mx`. La publicación falla si un sitio pasa de 800 MB.

**Nombres reservados.** La publicación falla si un documento recibe una dirección que ya usa una funcionalidad.

**Buscadores.** Cada página lleva su dirección principal, las de sus dos idiomas y sus datos para compartir. El idioma va en el parámetro `lang`. La lista para buscadores se arma en dos partes: la de las páginas fijas y los documentos, al publicar el sitio; la de los eventos y las posturas, al publicar la copia. `/review` lleva la etiqueta `noindex`.

**Política de contenido.** Todas las páginas la llevan en una etiqueta. Solo permite programas del propio sitio y de las dos herramientas de medición de visitas. Una etiqueta no puede impedir que otra página las muestre dentro de ella, así que `/review` lo comprueba al abrir y no se dibuja en ese caso.

**Archivos que cambian de nombre al cambiar.** Los programas y estilos llevan su huella en el nombre, así que nadie mezcla dos versiones. Los de la publicación anterior se conservan en la siguiente, para quien tenía la página abierta. Con esto desaparece el `?v=` que hoy se cambia a mano en el árbol.

**Instalarla como aplicación.** Se conserva lo que existe: `aplicacion.webmanifest`, `sin-conexion.js` e `instalar.ts`. `sin-conexion.js` pide siempre lo más nuevo y usa lo guardado solo sin conexión. Se le agregan la copia publicada y un límite de espacio que borra lo más antiguo. Nunca guarda respuestas de los servidores.

**Agregar una funcionalidad** es agregar una entrada a la lista de `compartido/plataforma.js`, con su nombre, ícono, dirección y si está lista. El menú y la página de inicio salen de ahí.

## 3. Menú, barra, tema, idioma, nombre y música

*Cumple: parte B, RF-D2 a RF-D6, partes E y F, RF-C8, RNF-A1 a RNF-A7.*

| Archivo de `compartido/` | Qué hace |
|---|---|
| `plataforma.js` | Funcionalidades, direcciones, tema e idioma. Se carga en el `<head>` y pone el tema antes de dibujar, para que no haya destello |
| `menu.js`, `barra.css`, `iconos.js` | Menú y barra. Con la lista abierta detienen las teclas antes de que lleguen a la herramienta |
| `atras.js` | El botón de regresar cierra primero lo que está abierto. Cada cosa que se abre agrega al historial del navegador un paso con la misma dirección, y regresar lo gasta cerrándola. Si se cierra de otra forma, ese paso se quita. Cada herramienta le dice qué tiene abierto y cómo se cierra. Se carga antes que las herramientas, para que su enrutador no lo tome como un cambio de página. En las que no lo usan, cierra la lista de herramientas. Al elegir otra herramienta en esa lista, los pasos se quedan como están: quitarlos en ese momento cancelaría el cambio de página |
| `calido.css` | El tema claro cálido. Si no convence, se quita su importación |
| `rotulos.js` | Las leyendas al señalar o al llegar con el teclado |
| `musica.js` *(nuevo)* | Un solo control de encendido y volumen. Cada herramienta le da sus pistas |
| `propuestas.js`, `propuestas-vista.js` | Sección 9 |
| `servidor.js` *(nuevo)* | La única forma de hablar con el servidor de la plataforma y de leer la copia publicada (sección 6) |

**Cada herramienta usa los mismos colores.** Los tonos son variables de CSS definidas una vez. Una prueba revisa que los estilos de las herramientas no escriban colores fijos, salvo los que son contenido, como los de una categoría o una tradición.

**La Biblia en un teléfono** usa un solo renglón (RF-B13). Sus estilos ocultan el nombre en el menú y los controles de idioma y tema, que ahí están en su configuración y cambian los mismos valores.

**Recordar lo elegido en los dos dominios.** El navegador separa lo que guarda cada uno. Idioma, tema, nombre y volumen se guardan en el almacenamiento local y también en una cookie de `.whiteweb.mx`, con la hora del cambio. Al abrir una página gana el más reciente, y los dos quedan iguales. Solo es una preferencia: el servidor no usa esa cookie para nada.

**Idioma.** El orden es: lo que pide el enlace, lo que la persona eligió, el del navegador si es inglés y, si no, español. Cambiarlo actualiza `<html lang>` y avisa a la herramienta, que redibuja sus textos sin recargar.

**Nombre.** Se guarda en `unidad-doctrinal.nombre`, también cuando se deja vacío, y solo se pide si no hay nada guardado. Cada propuesta lleva una copia, así que cambiarlo no afecta a las enviadas.

**Música.** Cada herramienta es una página distinta, así que al salir de ella su música se detiene sola. Si hay dos ventanas abiertas, la que empieza a sonar avisa a la otra con `BroadcastChannel` y esta se calla.

**Tipos de letra.** Hoy se piden a Google. En la plataforma se publican con el sitio, porque son de licencia libre. Así se ven también sin conexión, y abrir una página no le avisa a otro servicio. Los que solo usa la Biblia se descargan cuando alguien los elige.

### 3.1 Página de inicio, Recursos y página no encontrada

Se conservan como están en `src/app/inicio/` y `src/app/recursos/`:

| Lo que se ve | De dónde sale |
|---|---|
| Accesos a las seis herramientas, al inicio y al pie | La lista de `compartido/plataforma.js` |
| Círculo con el camino de cada tradición, con pausa | `circulo.json`. Se arma con la copia publicada del árbol cada vez que esta cambia, así que muestra lo oficial |
| Círculos pequeños de las tradiciones | El mismo archivo. La lista de cuáles se muestran y su frase está en `scripts/prepara.mjs`. Si una tradición ya no existe, no se muestra y se avisa |
| Imágenes de cada herramienta, en los dos idiomas y los dos temas | `public/imagenes/`. Se toman de nuevo con un programa que abre cada herramienta, antes de publicar un cambio visible |
| Ejemplos de preguntas de los documentos | `src/app/inicio/textos.ts` |
| «Proponer» en el árbol y en la línea del tiempo | Abren la herramienta ya en Edición |
| Proponer otra mejora | El documento de Google actual |
| «Administradores», al pie | `/review` |
| Recursos | La misma página, con una entrada por herramienta pequeña |
| Página no encontrada | Ofrece volver al inicio. Una dirección de herramienta escrita sin `/` al final se completa sola |

Con «reducir movimiento», el círculo no avanza solo y las secciones no se desplazan con animación.

## 4. Bases de datos

*Cumple: RF-G1, RF-G2, RF-I3.*

Un solo PostgreSQL con tres bases separadas, cada una con su propio usuario, que no puede abrir las demás:

| Base | Qué guarda | Quién la usa |
|---|---|---|
| `plataforma` | Árbol, línea del tiempo, propuestas, historial y traducciones | Servidor de la plataforma |
| `cuentas` | Correo, identificador de Google y permisos | Servidor de la plataforma |
| `biblia` | Notas, resaltados, marcadores, votos y versiones propias | Servidor de la Biblia |

La base `biblia` solo conoce el identificador de la persona, no su correo.

### 4.1 Contenido

El árbol y la línea del tiempo comparten la forma de guardar, para compartir también la de editar, proponer, revisar, traducir y deshacer (RF-H6).

```sql
elemento (
  herramienta  text,            -- 'arbol' | 'tiempo'
  id           text,            -- no cambia nunca
  tipo         text,            -- 'postura', 'pregunta', 'respuesta', 'evento', 'era', 'categoria', 'guia', 'linea'
  campos       jsonb,           -- lo que no se traduce: fechas, color, uniones, listas
  version      integer,         -- sube con cada cambio
  borrado_en   timestamptz,     -- nulo si está vigente
  primary key (herramienta, id)
)

texto (
  id uuid primary key,
  herramienta text, elemento text, campo text,
  idioma text,                  -- idioma en que se escribió
  contenido text,
  huella text,                  -- SHA-256 del contenido
  unique (herramienta, elemento, campo)
)

traduccion (
  texto uuid, idioma text,
  contenido text,
  estado text,                  -- 'automatica' | 'ia' | 'persona'
  huella_origen text,           -- de qué contenido se tradujo
  hecha_en timestamptz,
  primary key (texto, idioma)
)

traduccion_anterior (...)       -- las que se reemplazaron, para consultarlas
herramienta (nombre primary key, revision bigint)   -- sube con cada cambio oficial
id_anterior (herramienta, anterior, elemento)       -- enlaces y códigos QR antiguos
```

- **Una traducción está pendiente** si no existe o si su `huella_origen` no es la `huella` del texto. No hace falta marcarla aparte, así que no puede quedar mal marcada (RF-D10, RF-D12, RF-D13).
- **Qué campos tiene cada tipo** se define en un archivo por herramienta, `servidor/.../esquemas/*.json`. Lo usan el servidor, para comprobar, y la página, para sus formularios.
- **Las reglas que miran más de un elemento** las comprueba el servidor dentro de la misma transacción: que el árbol tenga una sola raíz y ningún ciclo, que una respuesta una una pregunta con una postura que existan y que cada evento tenga una fecha que se entienda.
- **Los identificadores nuevos** los crea el navegador, al azar y de 128 bits. Dos propuestas hechas al mismo tiempo no pueden usar el mismo.

### 4.2 Propuestas, historial y tareas

```sql
propuesta (
  id uuid primary key,          -- lo crea el navegador: repetir el envío no la duplica
  herramienta text, estado text,
  nombre text, nombre_limpio text,
  comentario text, idioma text,
  cambios jsonb,                -- sección 8
  cambios_corregidos jsonb,     -- nulo si no se corrigió
  huella text,                  -- para reconocer dos envíos idénticos
  clave_hash text,              -- con ella su autor pregunta qué pasó
  navegador_hash text, conexion_hash text,
  enviada_en timestamptz, decidida_en timestamptz,
  version integer
)

movimiento (
  id bigint primary key,
  herramienta text, revision bigint,
  accion text,                  -- aprobar, guardar, publicar, retirar, rechazar, corregir, reabrir, deshacer, rehacer
  propuesta uuid, deshace bigint, cuenta uuid, en timestamptz
)

cambio (                        -- qué decía y qué dice cada elemento en cada movimiento
  movimiento bigint, elemento text,
  antes jsonb, despues jsonb
)

tarea (
  id uuid primary key, tipo text, clave text, datos jsonb,
  intentos integer, proximo_intento timestamptz, error text, hecha_en timestamptz
)

publicacion (herramienta, revision, ruta, huella, estado, error, en)
```

`antes` y `despues` guardan el elemento completo, con sus textos y traducciones. Con eso se muestra cómo estaba, se recupera lo borrado y se deshace.

Los cambios a las tablas se hacen con archivos numerados (Flyway), que se aplican solos al arrancar.

## 5. Servidor de la plataforma

Todas las direcciones empiezan con `/v1`. Responde JSON. Los errores llevan un código fijo, que la página traduce, y nunca detalles internos.

| Dirección | Quién | Para qué |
|---|---|---|
| `GET /estado` | Todos | Saber si está disponible |
| `GET /contenido/{herramienta}?desde={revision}` | Todos | Lo nuevo desde esa revisión, o `304` si no hay nada |
| `POST /propuestas` | Todos | Enviar una propuesta |
| `POST /propuestas/mias` | Su autor, con su clave | Saber qué pasó con las que envió |
| `GET /sesion`, `GET /entrar`, `POST /salir` | Todos | Entrar y salir, siempre con Google. Sección 11 |
| `POST /cuentas` | Todos | Crear la cuenta de la Biblia, con la edad comprobada y los términos aceptados. Especificación de la Biblia, sección 9 |
| `PUT`, `DELETE /cuenta`, `GET /cuenta/comprobante` | Quien tiene la cuenta | Cambiar su nombre, borrarla y obtener el comprobante para el servidor de la Biblia |
| `GET /revision/resumen` | Product Owner | Cuántas hay por revisar en cada herramienta |
| `GET /revision/propuestas`, `/{id}` | Product Owner | Lista y detalle, con los conflictos ya calculados |
| `POST /revision/propuestas/{id}/{accion}` | Product Owner | Aprobar, publicar, rechazar, retirar o reabrir |
| `PUT /revision/propuestas/{id}/correccion` | Product Owner | Guardar una corrección |
| `POST /revision/contenido/{herramienta}` | Product Owner | Guardar un cambio propio como oficial |
| `GET /revision/historial`, `POST /{id}/deshacer`, `/rehacer` | Product Owner | Historial |
| `GET /revision/traducciones`, `PUT /{id}` | Product Owner | Conteo por estado, lista y corrección |
| `GET`, `PUT /revision/terminos` | Product Owner | Lista de términos |
| `GET`, `PUT /revision/temas` | Product Owner | Temas que no deben sugerirse como tópicos en la Biblia |
| `GET /revision/publicacion`, `POST /reintentar` | Product Owner | Si la copia está al día |
| `GET /revision/documentos`, `PUT /{id}`, `POST /actualizar`, `POST /{id}/preguntas` | Maintainer y Product Owner | Sección 12 |
| `GET /revision/eventos-sugeridos`, `POST /{id}/vincular`, `/descartar` | Product Owner | Eventos que se podrían vincular |
| `POST /interno/traducir` | Las tareas de GitHub, con su clave | Traducir fragmentos de los documentos |

**Las notas reportadas** (RF-I20, RF-I21) las entrega el servidor de la Biblia, con la misma sesión. Si ese servidor no responde, la página de revisión muestra lo demás y lo dice en esa sección.

**Cómo corre.** Un archivo `docker-compose.yml` levanta PostgreSQL, el servidor y el túnel. El de la Biblia se agrega desde su repositorio. Los tres se reinician solos, tienen un límite de memoria y guardan registros con un máximo de tamaño. PostgreSQL no se publica fuera de esa red. Las claves se leen de un archivo que no está en el repositorio, y `servidor/LEEME-claves.example` dice cuáles hacen falta.

## 6. Cómo lee la página el contenido

*Cumple: RF-G5, RF-G6, RF-G11, las reglas de G.2.*

`compartido/servidor.js` hace lo mismo para las dos herramientas:

1. Pide `datos.whiteweb.mx/<herramienta>/actual.json`, que dice la revisión y qué archivo leer, y después ese archivo. Dibuja la herramienta.
2. Con la página ya en uso, pregunta al servidor local si hay algo más nuevo, con un máximo de 3 segundos.
3. Si hay algo, lo aplica sobre lo que se ve. La herramienta conserva la posición, la selección y lo que esté abierto.
4. Si no responde, responde mal o lo que llega no cumple el formato, sigue con la copia. No aparece ningún error.
5. Vuelve a preguntar después de 1, 5 y 15 minutos, y también al recuperar la conexión o volver a la ventana. Mientras no haya servidor, el botón de enviar lo dice y el borrador se conserva.

| Situación | Qué se hace |
|---|---|
| La persona está escribiendo | Lo nuevo espera a que salga del campo. Su borrador no cambia |
| Lo nuevo toca algo que tiene en su borrador | Conserva su cambio y se le avisa (H.2) |
| No se puede leer la copia, pero sí el servidor | Se usa lo del servidor |
| No se puede leer ninguno, pero ya había abierto la página | Se usa lo guardado para leer sin conexión |
| El navegador tiene una copia anterior | `actual.json` se pide siempre, y cada copia tiene un nombre distinto |
| La copia es más nueva que el servidor | La página se queda con la copia. Al Product Owner se le avisa (sección 7) |

## 7. Cómo se publica la copia

*Cumple: RF-G3, RF-G4, RF-G7 a RF-G10.*

**Qué hay en R2:**

```
arbol/actual.json                 { revision, archivo, huella, publicada_en }
arbol/<revision>-<huella>.json    contenido completo en los dos idiomas
tiempo/…                          igual
buscadores/…                      lista para buscadores de eventos y posturas
biblia/…                          versiones, referencias y Strong de la Biblia, y los audios que no estén publicados en otro sitio
```

Lo de `biblia/` no cambia con cada publicación: lo sube el maintainer, y su contenido lo describe la especificación de Truth and Bible.

**Paso a paso, cuando algo oficial cambia:**

1. En **una sola transacción** se cambian los elementos, sube la revisión, se escribe el historial y se agrega la tarea de publicar. O queda todo, o nada.
2. Desde ahí, `GET /contenido` ya entrega lo nuevo.
3. La tarea espera 20 segundos, para juntar cambios seguidos, y arma la copia desde una lectura que no cambia a la mitad.
4. La revisa:
   - cumple el formato de su herramienta, y las uniones y listas apuntan a algo que existe;
   - las cuentas de cada tipo coinciden con las de la base;
   - ningún texto falta en los dos idiomas a la vez;
   - no contiene el identificador, el nombre ni los textos de ninguna propuesta sin publicar.
5. Sube el archivo nuevo, lo vuelve a leer y compara su huella. Solo entonces reemplaza `actual.json`, que es un único archivo: nadie ve una mezcla.
6. Anota en `publicacion` que la copia está al día. La página de revisión lo muestra.

**Si algo falla**, la tarea se reintenta a los 1, 5, 15 y 60 minutos, y después cada hora. `actual.json` sigue señalando la copia anterior. Al arrancar, el servidor continúa las tareas pendientes. Desde el segundo fallo, la página de revisión muestra qué pasó.

**Lo que arma la copia nunca lee la tabla de propuestas completa.** Usa una vista que solo tiene las publicadas bajo revisión, y de ellas solo los cambios, el nombre, la fecha, el idioma y si se corrigió. El comentario y cómo venía no están en esa vista (RF-L66).

**Una copia más nueva que la base**, como después de recuperar un respaldo, se detecta al arrancar y antes de publicar. El servidor deja de publicar, conserva la copia y le pregunta al Product Owner cuál vale. Si elige la base, su revisión continúa a partir de la mayor de las dos.

Se conservan las últimas 20 copias, para volver a una anterior.

## 8. Formato de un cambio

*Cumple: RF-H4, RF-H5, RF-I5, RF-I12 a RF-I14, RF-L12 a RF-L14, RNF-L2.*

Una propuesta, una corrección y un guardado directo son la misma lista de cambios:

```json
{
  "formato": 1,
  "herramienta": "tiempo",
  "revision": 418,
  "cambios": [
    {
      "elemento": "e_3f…", "tipo": "evento", "que": "cambiado",
      "campos": {
        "titulo": { "idioma": "es", "antes": "Éxodo", "despues": "Éxodo de Egipto" },
        "categorias": { "agrega": ["c_pacto"], "quita": [] }
      }
    }
  ]
}
```

- **`antes` es siempre el contenido oficial** sobre el que se hizo el cambio.
- **Las listas** dicen qué se agrega y qué se quita, no la lista completa. Así dos propuestas pueden agregar eventos a la misma línea sin chocar.
- **Lo nuevo** lleva todos sus campos y `antes` vacío. **Lo que se quita** lleva cómo estaba.
- **El resumen que lee la persona** se arma con esta lista en `propuestas.js`. El servidor no confía en un resumen enviado.

**Aplicar.** Para cada campo se compara `antes` con lo que hay hoy:

| Lo que hay hoy | Resultado |
|---|---|
| Igual a `antes` | Se aplica |
| Igual a `despues` | Ya está hecho: no cuenta como conflicto |
| Otra cosa | Conflicto: se muestran los tres textos y hay que elegir |
| El elemento ya no existe | No se puede aprobar hasta recuperarlo |

**Qué puede proponer un visitante** es la tabla de RF-L30, escrita como una lista de permisos por tipo, campo y acción. La página la usa para no mostrar lo que no se puede. El servidor la comprueba siempre, también contra lo que se envíe sin pasar por la página.

**La misma regla en dos lenguajes.** Comparar y aplicar ocurre en el navegador, para ver el borrador, y en el servidor, para hacerlo oficial. Los casos están en archivos JSON dentro de `servidor/casos/`, y las dos versiones los pasan en cada publicación. Si una cambia y la otra no, la prueba falla.

## 9. Proponer, revisar y editar

*Cumple: partes H, I y L.*

### 9.1 En la página

`compartido/propuestas.js` y `propuestas-vista.js` ya tienen la barra de cambios, los paneles, las marcas, la comparación y los estados. Hoy guardan en el navegador. Lo que cambia es de dónde leen y a dónde escriben:

| Hoy | En la plataforma |
|---|---|
| Lista de propuestas en `localStorage` | Las publicadas bajo revisión vienen en la copia; las propias, del navegador; las demás, del servidor con la cuenta |
| `guardarDirecto` y `decidir` cambian la lista local | Llaman al servidor y esperan su respuesta |
| `propuestas-ejemplo.js` y `src/app/revision/semilla.ts` | Se quitan |
| Interruptor de revisión del navegador | La sesión del Product Owner |

Cada herramienta sigue cumpliendo el mismo contrato, `HerramientaConPropuestas` de `plataforma.d.ts`: dar su borrador, aplicarlo, mostrar una propuesta, ir a un cambio y decir qué hay hoy.

**El borrador** se guarda en IndexedDB, uno por herramienta, con cada cambio. Al abrir por primera vez se pasa lo que haya en `localStorage`. Si hay dos ventanas, se avisan por `BroadcastChannel` y cada cambio se guarda por elemento y campo, así que ninguna borra lo de la otra.

**El borrador del Product Owner al corregir** se guarda en otro lugar mientras dura la corrección, con el identificador de la propuesta. Por eso vuelve igual al guardar, al cancelar y también si se cierra la página.

### 9.2 Enviar

1. La página crea el identificador de la propuesta y una clave al azar, y las guarda junto al borrador **antes** de enviar.
2. El servidor comprueba, en este orden: tamaño, formato, permisos, que no esté vacía, que no sea idéntica a una en espera y los límites.
3. La guarda y responde. Solo entonces la página vacía el borrador y marca los cambios como enviados.
4. Si no hubo respuesta, queda como «sin enviar» y se envía de nuevo con el mismo identificador. Si ya había llegado, el servidor responde lo mismo que la primera vez.

**Límites:**

| Límite | Valor inicial | Cómo se cuenta |
|---|---|---|
| Propuestas en espera por nombre | 2 | Nombre sin acentos, mayúsculas ni espacios de más |
| Propuestas en espera de «anónimo» | 2 por navegador | Un identificador al azar guardado en el navegador |
| Nombres distintos por conexión | 3 al día | Huella de la conexión con una clave que cambia cada día |
| Tamaño | 500 cambios o 500 KB | |
| Envíos por conexión | 20 por hora | En memoria |

Son valores de configuración. La dirección de la conexión nunca se guarda: solo su huella, que se borra a las 48 horas. Dos envíos simultáneos no pueden pasarse del límite, porque se cuentan con un bloqueo por nombre.

Si llega spam, el siguiente paso es [Turnstile](https://developers.cloudflare.com/turnstile/plans/), que tiene plan gratuito y se agrega en un solo lugar del envío.

### 9.3 Después de enviar

Al abrir la página se pregunta por las propuestas propias con sus claves. La respuesta dice el estado:

- **En espera:** se siguen viendo los cambios tal como se enviaron, aunque se hayan corregido (RF-L57).
- **Publicada o aprobada:** se quitan los propios y se ve lo de la plataforma, sin duplicarse.
- **Rechazada o retirada:** se dice en una línea y se ofrece conservarla como borrador o descartarla.

### 9.4 Decidir

Cada decisión es una transacción que bloquea la propuesta y la herramienta, comprueba que el estado permita esa acción y que la `version` sea la que vio el Product Owner. Un doble clic o una segunda ventana reciben «ya estaba aprobada», y nada se aplica dos veces.

Los estados y sus pasos son los de la tabla `PASOS`, que ya existe en `propuestas.js`. El servidor tiene la misma tabla, y los casos compartidos la comprueban.

**Deshacer** crea un movimiento nuevo con los cambios al revés, que pasa por la misma comparación. Si algo posterior cambió lo mismo o depende de ello, se dice qué es antes de seguir.

**Lo que se ve mientras alguien compara.** Con el panel abierto se pregunta cada 30 segundos si la propuesta cambió de estado. Si ya se decidió, el panel se cierra (RF-L69).

### 9.5 Página de revisión

Conserva sus cinco secciones de `src/app/revision/` y todo lo que se ve en ellas. Los datos de muestra de `semilla.ts` y lo que hoy se guarda en el navegador pasan al servidor. Sin la sesión del Product Owner no se descarga nada: solo se ve cómo entrar.

| Lo que se ve | De dónde sale y qué hace |
|---|---|
| «Publicado y al día» y último respaldo | `GET /revision/publicacion`. Si algo falló, dice qué y ofrece reintentar |
| Cuántas esperan, en cada sección | `GET /revision/resumen` |
| **Propuestas** por revisar y publicadas bajo revisión | Lista de propuestas. Cada una abre su herramienta con `?revisar=<id>` |
| Editar directamente el árbol o la línea del tiempo | Abre la herramienta en Edición, con la misma sesión |
| Eventos que se podrían vincular | Se calculan al publicar. «Vincular» guarda un cambio oficial, que queda en el historial. «Descartar» se recuerda en el servidor, y esa pareja no vuelve a sugerirse |
| Historial: ver los cambios, deshacer, volver a aprobar y volver a revisar | `movimiento` y `cambio`. Si algo posterior depende de ese cambio, dice qué es y pide confirmar |
| **Documentos:** actualizar ahora, qué cambió, se movió o falló | El último reporte de la tarea (sección 12) |
| Los que esperan una decisión: documento nuevo, ya no está, pestañas nuevas o preguntas por revisar | El mismo reporte. Una decisión tomada puede cambiarse ahí mismo |
| Los que necesitan atención, por motivo | El mismo reporte. «Proponer preguntas» agrega una tarea, y al terminar aparecen por revisar |
| Qué se publica, con buscador y filtros, por carpeta y por documento | `documentos.json`. Dice si una opción es propia o viene de su carpeta |
| **Traducciones** por estado y herramienta, con buscador | Las del servidor y las de los documentos, juntas. Se piden por partes |
| «Corregir» y «Está bien» | Las dos dejan la traducción como de una persona. En un documento, el servidor la guarda en el repositorio |
| Términos: agregar, cambiar y quitar, y en cuántos textos aparece cada uno | `terminos.json`, que el servidor guarda en el repositorio |
| **Tópicos** que se sugieren en la Biblia, con buscador y filtros (RF-I22) | Los temas salen de `datos/temas.json`, que se arma al publicar. Los bloqueados son `temas-bloqueados.json`, que el servidor guarda en el repositorio |
| **Notas reportadas:** quitar, dejar publicada y cambiar la decisión | Servidor de la Biblia. Una que ya nadie tiene reportada lo dice |

Cuando una decisión necesita escribir en el repositorio, el servidor la guarda primero en su base y después la escribe. Si GitHub no responde, se reintenta, y la página muestra lo que ya se decidió.

## 10. Traducción

*Cumple: RF-D1, RF-D7 a RF-D18, RF-G10.*

Toda la traducción pasa por el módulo `traduccion` del servidor, también la de los documentos. Así hay una sola lista de términos y un solo lugar con las claves.

**Automática.** Al guardar una propuesta o un cambio oficial se agrega una tarea por cada texto nuevo o cambiado. El servicio externo se usa a través de una interfaz propia, `TraductorAutomatico`, así que cambiarlo no afecta lo demás. Se usa DeepL, cuyo plan gratuito da [500 000 caracteres al mes](https://developers.deepl.com/docs/es/resources/usage-limits) y [respeta el formato HTML](https://developers.deepl.com/docs/translate/translating-html).

**La primera carga** puede necesitar más de un mes de cuota. Se reparte en los meses que haga falta, y la plataforma no se libera hasta que termine. Una página de ayuda de DeepL describe otros planes, con un total que no se renueva, así que el vigente se confirma al crear la cuenta.

**Con inteligencia artificial.** Cuando un texto ya es oficial se agrega otra tarea, que junta varios y los traduce con la lista de términos, el contexto del elemento y la traducción automática como referencia. La interfaz `TraductorConIA` tiene dos formas de uso: por la API de un proveedor, o bajando un archivo con lo pendiente y subiéndolo traducido. Se empieza con el archivo.

**Qué no se traduce.** Antes de enviar, los enlaces, las fechas, las citas bíblicas y las palabras en griego, hebreo o latín se cambian por marcas, y después se regresan. Si al volver falta una marca, la traducción se descarta y se reintenta. Un versículo citado toma el texto de la versión por defecto del otro idioma.

**El idioma de un texto** se reconoce en el servidor con una biblioteca, sin servicio externo. En un texto muy corto se usa el idioma en que estaba la página.

| Situación | Qué ocurre |
|---|---|
| El servicio falla o se acabó la cuota del mes | Se ve el original. La tarea se reintenta, y con la cuota agotada espera al mes siguiente |
| Cambia el original | Su huella ya no coincide: esa traducción pasa a pendiente y las demás no se tocan |
| La traducción era de una persona | Pasa a `traduccion_anterior` y se traduce de nuevo |
| Una persona corrige una traducción | Queda como `persona` y ninguna tarea la reemplaza |
| Cambia un término | Los textos que lo usan se traducen de nuevo, y la página de revisión dice cuántos faltan. Los de una persona no se reemplazan: se señalan para que los revise |
| Se aprueba una propuesta sin traducir | Se aprueba igual y la traducción llega después |

**Al servicio solo se le envía el texto**, sin nombre, comentario ni identificador de la persona.

**Traducciones que ya existen.** El traslado las trae con su estado. Las revisadas o escritas a mano entran como `persona`, y las hechas por una inteligencia artificial, como `ia`. Las huellas se calculan de nuevo sobre el texto trasladado.

## 11. Cuentas y seguridad

*Cumple: RF-I1 a RF-I3, RNF-G1 a RNF-G3.*

**Entrar.** El Product Owner entra a la revisión solo con Google. El servidor hace el intercambio (OpenID Connect con PKCE), así que el navegador nunca recibe las claves de Google. La cuenta se reconoce por el identificador que da Google, no por el correo. Los permisos `product_owner` y `maintainer` se dan en la configuración del servidor, no desde la página.

**La sesión** es una cookie que los programas de la página no pueden leer, solo viaja cifrada y pertenece a `api.whiteweb.mx`. Vence tras 12 horas sin uso o 30 días en total. Cerrar sesión la invalida en el servidor.

**Las cuentas de la Biblia** usan el mismo módulo y la misma base. El servidor de la plataforma le entrega al de la Biblia un comprobante firmado que dura 10 minutos, con el identificador y los permisos. Así hay una sola forma de entrar, y más adelante sirve para toda la plataforma.

| Riesgo | Protección |
|---|---|
| Pedir una propuesta directo al servidor | Cada dirección de `/revision` comprueba el permiso, y una prueba recorre todas sin sesión |
| Que otra página actúe con la sesión | Solo se aceptan peticiones desde los dos dominios de la plataforma, y siempre en JSON |
| Texto con código | Se guarda como texto y se muestra como texto. El formato enriquecido pasa por una lista de etiquetas permitidas, al guardar y al mostrar. La política de contenido es la última barrera |
| Enlaces peligrosos | Solo `https`, `http` y `mailto` |
| Claves en el repositorio | Viven en el servidor y en los secretos de GitHub. Una revisión automática busca claves en cada cambio |
| Un cambio malicioso al repositorio | Las tareas con claves no se ejecutan con cambios que vienen de copias de otras personas |
| Llegar al servidor sin pasar por Cloudflare | No tiene puertos abiertos: solo responde al túnel |
| Programas con fallas conocidas | Actualizaciones propuestas automáticamente por GitHub |

**Registros.** No contienen textos de propuestas, nombres, correos ni direcciones de conexión.

## 12. Documentos en Markdown

*Cumple: parte J, RF-K2.*

La tarea `documentos.yml` de GitHub Actions trae los documentos. Corre cada madrugada, cerca de las 3:00, y cuando se pide con «Actualizar ahora». La página de revisión muestra la hora real de la última, porque GitHub puede retrasarla. Funciona aunque el servidor local esté apagado. La copia en HTML la hace otro trabajo de la misma tarea, así que si uno falla, el otro sigue. Comparten el programa que recorre Drive.

**Entrar a Google.** Usa una cuenta de servicio con permiso de **solo lectura** sobre la carpeta, sin una clave guardada: GitHub demuestra quién es y Google le da un permiso temporal.

**Paso a paso:**

1. Recorre las carpetas de `documentos.json`. Un acceso directo lleva al documento al que apunta. Cada documento se reconoce por su identificador de Google, así que moverlo o renombrarlo no lo convierte en otro.
2. Solo descarga los que cambiaron desde la última vez.
3. Pide el documento [con sus pestañas](https://developers.google.com/workspace/docs/api/how-tos/tabs) y toma las elegidas. El identificador de una pestaña no cambia aunque cambie su nombre.
4. Lo convierte a Markdown con títulos, listas, tablas, notas, enlaces, negritas y cursivas. Los colores se conservan como HTML dentro del Markdown, que Obsidian muestra.
5. Lo revisa: que no esté vacío ni haya perdido más de la mitad de su texto sin explicación. Si falla, ese documento conserva su copia y los demás siguen.
6. Actualiza su Argdown y pide al servidor la traducción de los fragmentos que cambiaron. Si está apagado, quedan pendientes para la siguiente vez.
7. Si hubo cambios, los guarda en el repositorio y publica el sitio. Dos actualizaciones nunca corren a la vez.

**El repositorio es público**, y eso obliga a dos cosas:

- **Un documento nuevo no se guarda** hasta que se decida publicarlo. En el repositorio solo queda su identificador en espera. Su título se ve en la página de revisión, que se lo pide a Google a través del servidor. Lo mismo vale para una pestaña nueva.
- **Los registros de la tarea son públicos**, así que solo llevan identificadores, nunca títulos ni textos.

**Decidir.** En la página de revisión, el maintainer ve qué es nuevo, cambió, se movió, ya no está o falló, con su motivo. Al decidir, el servidor escribe `documentos.json` en el repositorio y pide una actualización. Con el servidor apagado, el archivo puede editarse a mano y la tarea puede pedirse desde GitHub.

**Lo que ya existe.** Se adaptan `sync_drive_markdown.py`, `pestanas_drive.py` y `argdown_analisis.py` del Vault. Las decisiones de `pestanas-documentos.json` pasan a `documentos.json` con los mismos identificadores.

**Para que la tarea no se detenga.** GitHub [desactiva las tareas periódicas](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#schedule) de un repositorio público después de 60 días sin actividad, y puede retrasarlas. La página de revisión muestra cuándo fue la última, y avisa si pasaron más de dos días.

**Lo demás del Vault** (RF-K1) pasa a la raíz: las tres definiciones y las dos notas sobre la depravación total a `definiciones/`, y la guía para contribuir, ajustada a que ya se puede proponer desde la página.

**Obsidian.** Se conservan las carpetas y los nombres de Google Docs. Los enlaces entre documentos se escriben relativos. Un carácter que no admite un archivo se cambia, y si dos nombres quedan iguales se agrega parte del identificador. La configuración de Obsidian ignora las carpetas de código.

## 13. Traslado de los datos actuales

*Cumple: RF-G13 a RF-G15, RF-D16.*

`traslado/` es un programa que se puede repetir desde cero:

1. Lee los archivos de los sitios actuales **sin modificarlos**, en la versión del repositorio que se le indique.
2. Da a cada elemento un identificador que no cambia al repetirlo, porque se calcula a partir del que ya tenía y del contenido que lo distingue. Guarda el anterior en `id_anterior`.
3. Llena una base vacía en una sola transacción.
4. Arma la copia publicada y la compara con los archivos originales.
5. Entrega un reporte: cuántos elementos, textos, traducciones, vínculos e imágenes había y cuántos quedaron, y cada diferencia con su motivo. Si algo falta sin motivo, termina con error.

Solo funciona sobre una base sin propuestas ni historial, para que no pueda borrar contenido de la plataforma ya en uso.

## 14. Respaldos

*Cumple: RF-G16 a RF-G20.*

- **Cuándo:** cada madrugada si hubo cambios, antes de cada traslado y antes de cada versión nueva del servidor.
- **Qué:** las tres bases, cada una en su archivo, y las versiones propias de la Biblia.
- **Cómo:** `pg_dump`, cifrado en el servidor antes de salir. La clave para descifrar no está en el servidor ni en Cloudflare: la guarda el maintainer.
- **Dónde:** un espacio privado de R2 distinto al de la copia publicada. El servidor puede agregar respaldos, pero no borrar los que tienen menos de 30 días.
- **Cuánto tiempo:** los de los últimos 30 días y uno de cada mes durante un año.
- **Comprobación:** cada semana el servidor recupera el último en una base temporal y compara las cuentas.

**Enterarse si falla.** Un servidor apagado no puede avisar. Por eso lo vigila `vigilancia.yml`, en GitHub Actions: una vez al día revisa que haya un respaldo reciente, que el sitio y la copia abran, y que la copia y el servidor coincidan. Si algo está mal, la tarea falla y GitHub le envía un correo al maintainer. Que el servidor esté apagado unas horas no es una falla. Tres días sin respaldo, sí.

**Recuperar.** `servidor/RECUPERAR.md` lo explica paso a paso para un equipo limpio: instalar Docker, traer el respaldo, descifrarlo, levantar las bases, comprobar las cuentas y conectar el túnel. Se prueba antes de poner la plataforma en uso, siguiendo solo lo escrito.

## 15. Publicar, probar y cambiar

*Cumple: RF-K1, RF-K3 a RF-K7, criterios de todas las partes.*

**Tareas de GitHub:**

| Tarea | Cuándo | Qué hace |
|---|---|---|
| `comprobar.yml` | En cada propuesta de cambio al repositorio | Compila, corre las pruebas y busca claves. No usa secretos |
| `publicar.yml` | Al integrar en `main`, y cuando el servidor lo pide porque cambió la copia | Compila y publica los sitios en GitHub Pages. El de los documentos usa una clave que solo puede escribir en su repositorio |
| `documentos.yml` | Cada madrugada y a pedido | Sección 12 |
| `servidor.yml` | Al cambiar `servidor/` en `main` | Prueba y guarda la imagen del servidor. Instalarla la decide el maintainer |
| `vigilancia.yml` | Cada día | Sección 14 |

**Ambiente de pruebas.** Una copia completa, con su propia base y dirección, fuera de los buscadores y sin medir visitas.

**Pruebas:**

| Qué | Cómo |
|---|---|
| Reglas de cambios, conflictos, permisos y estados | Casos JSON compartidos, en el navegador y en el servidor |
| Servidor y base | Pruebas con un PostgreSQL real y temporal, también con envíos y decisiones simultáneos |
| Fallas | Se corta la publicación en cada uno de sus pasos y se comprueba que siga la copia anterior y que después se complete |
| La página | Playwright en Chromium, Firefox y WebKit, en computadora y teléfono: servidor apagado, lento y con respuestas malas; proponer, revisar, corregir, aprobar y deshacer |
| Nada privado en la copia | Se envía una propuesta con una palabra única y se busca en todo lo publicado |
| Direcciones | La lista completa de anteriores |
| Accesibilidad | axe en cada página y los dos temas, y un recorrido con teclado |
| Velocidad | El árbol y la línea completos: la página responde en menos de 200 ms al escribir y se mueve sin saltos en una computadora común |
| Aspecto | Comparación con capturas de las vistas aprobadas |

**El cambio definitivo:**

1. Se cumplen los cinco puntos de RF-K6, termina la primera carga de traducciones y el Product Owner confirma.
2. Se hace el traslado final y se compara.
3. Se publica todo con las direcciones definitivas en el ambiente de pruebas y pasa la lista de direcciones.
4. Se asignan `unidad`, `doctrinal` y `timeline` a los sitios nuevos, los tres el mismo día. GitHub exige quitar cada dominio del sitio anterior antes de ponerlo en el nuevo, así que puede haber una interrupción breve mientras prepara su certificado.
5. Se comprueban las direcciones reales, un código QR impreso y los enlaces para compartir.
6. Se envían las nuevas listas a los buscadores y se revisa la medición de visitas.

**Volver atrás** es asignar de nuevo los dominios a los sitios anteriores, que se conservan sin cambios. Se ensaya antes. Los repositorios anteriores se archivan cuando el Product Owner lo confirme.

## 16. Orden de construcción

Cada etapa se puede revisar por separado y espera el visto bueno antes de la siguiente.

| Etapa | Qué queda funcionando |
|---|---|
| 1. Sitio | La interfaz actual en el ambiente de pruebas, con las direcciones nuevas y las anteriores |
| 2. Datos | Base de datos, traslado y copia publicada. El árbol y la línea del tiempo leen de ella |
| 3. Propuestas | Cuenta del Product Owner, enviar, revisar, corregir, historial y guardar directo |
| 4. Traducción | Automática, definitiva y lista de términos |
| 5. Documentos | Las dos copias, sus decisiones y sus traducciones |
| 6. Operación | Respaldos, recuperación ensayada y vigilancia |
| 7. Cambio | Los sitios anteriores se reemplazan |
| 8. Biblia | Su servidor, con cuentas, notas y versiones propias. Puede avanzar en paralelo desde la etapa 3 |

## 17. Dónde se cumple cada requisito

| Requisitos del análisis | Sección |
|---|---|
| RF-A1 a RF-A5 | 2 (agregar una funcionalidad), y `src/app/inicio/` |
| RF-A6 | 2 |
| RNF-A1 a RNF-A3, RNF-A5, RNF-A7 | 3 y 15 |
| RNF-A4, RNF-A6 | 15 |
| RF-B1 a RF-B8, RF-B10 a RF-B13 | 3 |
| RF-B9 | Especificación técnica de los documentos |
| RF-C1 a RF-C4, RF-C6, RF-C7, RF-C9, RF-C10 | 2 |
| RF-C5 | 2, 4.1 y especificación técnica del árbol |
| RF-C8 | 3 |
| RF-D1 | 10 |
| RF-D2 a RF-D6 | 3 |
| RF-D7 a RF-D18 | 4.1 y 10 |
| RF-E1 a RF-E8 | 3 |
| RF-F1 a RF-F6 | 3 y 9.1 |
| RF-G1, RF-G2 | 4 |
| RF-G3, RF-G4 | 7 |
| RF-G5, RF-G6 | 6 |
| RF-G7 a RF-G10 | 7 |
| RF-G11, RF-G12 | 6, 7 y 9.2 |
| RF-G13 a RF-G15 | 13 |
| RF-G16 a RF-G20 | 14 |
| RNF-G1 a RNF-G3 | 11 |
| RF-H1 a RF-H6 | 8 y 9 |
| RF-H7 a RF-H11 | 9.3 |
| RF-H12 a RF-H17 | 9.2 |
| RF-H18 | Especificación técnica del árbol. Se conservan los formularios actuales |
| RF-I1 a RF-I3 | 11 |
| RF-I4 a RF-I6 | 9.1 y 9.5 |
| RF-I7 a RF-I11 | 9.4 y 7 |
| RF-I12 a RF-I14 | 8 |
| RF-I15 a RF-I19 | 4.2 y 9.4 |
| RF-I20, RF-I21 | 5 |
| RF-I22 | 9.5 |
| RF-J1 a RF-J14 | 12 |
| RF-K1 a RF-K3 | 1 y 12 |
| RF-K4 a RF-K7 | 15 |
| RF-L1 a RF-L8, RF-L16 a RF-L29, RF-L70 | 9.1 |
| RF-L9 a RF-L15 | 8 y 9.1 |
| RF-L30 a RF-L33, RNF-L2 | 8 y 11 |
| RF-L34 a RF-L44 | 9.1 y 9.5 |
| RF-L45 a RF-L50 | 8 y 9.4 |
| RF-L51 a RF-L57 | 9.1 y 9.3 |
| RF-L58, RF-L59 | 9.3 |
| RF-L60, RF-L61 | 4.1, 8 y 10 |
| RF-L62, RF-L63, RNF-L1 | 9.1 y 15 |
| RF-L64 a RF-L69, RF-L71, RF-L72 | 7, 9.1 y 9.4 |

## 18. Decisiones

**Tomadas por el Product Owner el 1 de enero de 2027**

| Decisión | Qué se eligió |
|---|---|
| Dónde se publica el sitio | GitHub Pages, aunque no haya redirecciones 301 |
| Servidor | Java con Spring Boot, en Docker, en el servidor local, que tiene espacio y memoria de sobra |
| Traducción automática | DeepL gratuito. Si la primera carga tarda, se espera para liberar |
| Traducción definitiva | El archivo de pendientes. Pasar a la API se decide si el volumen lo justifica |
| Entrada a la revisión y a las cuentas de la Biblia | Solo con Google |

**Lo que falta preparar, del maintainer**

| # | Qué hace falta | Para qué |
|---|---|---|
| 5 | Crear los dos repositorios que publican `doctrinal` y `timeline` | Un dominio por sitio |
| 6 | Una cuenta de Cloudflare con R2 activado, que puede pedir una forma de pago aunque no se cobre | Copia publicada y respaldos |
| 7 | Crear la cuenta de servicio de Google y darle lectura a las carpetas | Traer los documentos |
| 8 | Dónde se guarda la clave de los respaldos | Sin ella no se pueden recuperar |

**Costo esperado.** Con el uso actual todo cabe en los planes gratuitos: GitHub Pages no cobra por un repositorio público, y R2 incluye [10 GB y 10 millones de lecturas al mes](https://developers.cloudflare.com/r2/pricing/). Los costos posibles son la traducción con inteligencia artificial, si se usa por API, y el audio de la Biblia si pasa de esos 10 GB.
