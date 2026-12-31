/* Pruebas de lo que no necesita el navegador: citas, texto, búsqueda, notas y copiado. */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { buscarEn, consultar, llana, sinAcentos } from './modelo/busqueda.ts';
import { FORMATO_INICIAL, componer } from './modelo/copiar.ts';
import { LIBROS, buscarLibro, citaDe, direccionDe, leerCita } from './modelo/libros.ts';
import { leerMarcado, partir, soloTexto } from './modelo/marcado.ts';
import { aHtml, aMarkdown, sinFormato } from './modelo/markdown.ts';

const capitulos: Record<string, number[]> = JSON.parse(readFileSync(new URL('./datos/capitulos.json', import.meta.url), 'utf8'));
const busca = (textos: string[], busqueda: string, exacta = false, mayusculas = false) =>
  buscarEn(textos.map(sinAcentos), consultar(busqueda, { exacta, mayusculas }));
const lee = (texto: string) => leerCita(texto, (libro) => capitulos[libro]);
const pasaje = (texto: string) => {
  const { pasaje } = lee(texto);
  return pasaje && `${pasaje.libro} ${pasaje.capitulo}:${pasaje.versiculos.join(',')}`;
};

const PRUEBAS: Record<string, () => void> = {
  'los 66 libros tienen capítulos y su dirección no se repite'() {
    assert.equal(LIBROS.length, 66);
    assert.ok(LIBROS.every((libro) => capitulos[libro.id]?.length));
    assert.equal(new Set(LIBROS.map((libro) => libro.ruta)).size, 66);
    assert.equal(Object.values(capitulos).flat().reduce((a, b) => a + b), 31102);
  },
  'cada libro se encuentra por su nombre, su abreviatura y su dirección'() {
    for (const libro of LIBROS) {
      for (const forma of [libro.nombre.es, libro.nombre.en, libro.abreviatura.es, libro.abreviatura.en, libro.ruta, libro.nombre.es.toUpperCase()]) {
        assert.equal(buscarLibro(forma)?.id, libro.id, forma);
      }
    }
  },
  'una cita se entiende como sea que se escriba'() {
    assert.equal(pasaje('Jn 3:16'), 'jn 3:16');
    assert.equal(pasaje('juan 3.16-18'), 'jn 3:16,17,18');
    assert.equal(pasaje('Jn3:16,18'), 'jn 3:16,18');
    assert.equal(pasaje('  JUAN   3  16 '), 'jn 3:16');
    assert.equal(pasaje('1 co 13'), '1co 13:');
    assert.equal(pasaje('II Timoteo 3:16'), '2ti 3:16');
    assert.equal(pasaje('1ª Juan 5:7'), '1jn 5:7');
    assert.equal(pasaje('salmo 23'), 'sal 23:');
    assert.equal(pasaje('Génesis'), 'gen 1:');
    assert.equal(pasaje('Song of Solomon 2:1'), 'can 2:1');
    assert.equal(pasaje('Judas 3'), 'jud 1:3');
    assert.equal(pasaje('apoc 22:21'), 'ap 22:21');
  },
  'una cita que no existe dice qué falta y ofrece lo más cercano'() {
    assert.deepEqual(lee('Juan 30').cerca, { libro: 'jn', capitulo: 21, versiculos: [] });
    assert.equal(lee('Juan 30').problema, 'capitulo');
    assert.equal(lee('Juan 3:99').problema, 'versiculo');
    assert.equal(lee('Fulano 3').problema, 'libro');
    assert.equal(lee('').problema, 'vacio');
  },
  'una cita y su dirección agrupan los versículos seguidos'() {
    const lugar = { libro: 'jn', capitulo: 3, versiculos: [14, 16, 17, 18, 20] };
    assert.equal(citaDe(lugar, 'es'), 'Juan 3:14, 16-18, 20');
    assert.equal(citaDe({ ...lugar, versiculos: [16, 18] }, 'es', true), 'Jn 3:16, 18');
    assert.equal(citaDe({ libro: 'sal', capitulo: 23, versiculos: [1] }, 'en'), 'Psalm 23:1');
    assert.equal(direccionDe(lugar), '/bible/john/3/14,16-18,20');
  },
  'el texto conserva cursivas, palabras de Cristo y Strong'() {
    const verso = leerMarcado('¶<{And|2532} {God|3588 2316}> [was] so.');
    assert.equal(verso.texto, 'And God was so.');
    assert.ok(verso.parrafo);
    assert.deepEqual(verso.tramos.find((t) => t.texto === 'God')!.strong, ['3588', '2316']);
    assert.ok(verso.tramos.find((t) => t.texto === 'God')!.cristo);
    assert.ok(verso.tramos.find((t) => t.texto === 'was')!.anadida);
    assert.equal(soloTexto('¶<{And|2532} {God|3588 2316}> [was] so.'), verso.texto);
  },
  'partir el texto para pintarlo no pierde ni repite nada'() {
    const verso = leerMarcado('{In the beginning|746} [was] <the Word>.');
    const capas = [
      { id: 'a', desde: 3, hasta: 20 },
      { id: 'b', desde: 10, hasta: 25 },
    ];
    const trozos = partir(verso, capas);
    assert.equal(trozos.map((t) => t.texto).join(''), verso.texto);
    assert.equal(trozos.flatMap((t) => t.strong).length, 1);
    assert.deepEqual(trozos.find((t) => t.desde === 10)!.capas.map((c) => c.id), ['a', 'b']);
  },
  'la búsqueda ignora acentos y mayúsculas, pero no la «ñ»'() {
    assert.equal(llana('JEHOVÁ'), 'jehova');
    assert.equal(llana('Año'), 'año');
    assert.deepEqual(busca(['Porque de tal manera amó Dios al mundo'], 'AMO dios', true)[0].partes, [[{ desde: 21, hasta: 29 }]]);
    assert.equal(busca(['al año siguiente'], 'ano').length, 0);
  },
  'la frase exacta en ese orden; sin ella, en uno o dos versículos seguidos'() {
    const textos = ['En el principio era el Verbo', 'Este era en el principio con Dios', 'Todas las cosas', 'por él fueron hechas'];
    assert.equal(busca(textos, 'principio el', true).length, 0);
    assert.equal(busca(textos, 'princ', true).length, 0);
    assert.deepEqual(busca(textos, 'verbo principio').map((h) => h.versiculos), [[1]]);
    assert.deepEqual(busca(textos, 'cosas hechas').map((h) => h.versiculos), [[3, 4]]);
    assert.deepEqual(busca(textos, 'verbo hechas'), []);
    assert.deepEqual(busca(textos, '  '), []);
    assert.deepEqual(busca(textos, 'a'), []);
  },
  'la frase exacta puede distinguir mayúsculas'() {
    const textos = ['El Señor dijo', 'dijo el señor'];
    assert.equal(busca(textos, 'señor', true).length, 2);
    assert.deepEqual(busca(textos, 'Señor', true, true).map((h) => h.versiculos), [[1]]);
  },
  'sin la frase exacta se admiten expresiones regulares, aunque estén a medias'() {
    const textos = ['Jesús lloró', 'Jesucristo hombre', 'gracia y paz', 'amar (así)'];
    assert.deepEqual(busca(textos, 'jesu(s|cristo)').map((h) => h.versiculos), [[1], [2]]);
    assert.deepEqual(busca(textos, '(gracia y paz|hombre)$').map((h) => h.versiculos), [[2], [3]]);
    assert.deepEqual(busca(textos, '(asi').map((h) => h.versiculos), [[4]]);
    assert.deepEqual(busca(textos, 'x*'), []);
    assert.deepEqual(busca(textos, 'jesu.. sus')[0].partes, [[{ desde: 0, hasta: 6 }]]);
  },
  'una nota se ve con formato y nunca ejecuta nada'() {
    assert.equal(aHtml('**Dios** es *amor*'), '<p><strong>Dios</strong> es <em>amor</em></p>');
    assert.equal(aHtml('- uno\n- dos'), '<ul><li>uno</li><li>dos</li></ul>');
    assert.ok(!aHtml('<img src=x onerror=alert(1)>').includes('<img'));
    assert.ok(!aHtml('[ver](javascript:alert(1))').includes('<a'));
    assert.match(aHtml('[ver](https://a.com/x_y_*z*)'), /^<p><a href="https:\/\/a\.com\/x_y_\*z\*"/);
    assert.equal(sinFormato('## Hola\n\n> *mundo* [aquí](https://a.com)'), 'Hola mundo aquí');
  },
  'lo que se escribe en el editor se guarda en Markdown'() {
    type Nodo = Parameters<typeof aMarkdown>[0];
    const texto = (t: string): Nodo => ({ nodeType: 3, nodeName: '#text', textContent: t, childNodes: [] });
    const nodo = (nombre: string, hijos: (Nodo | string)[], href?: string): Nodo => ({
      nodeType: 1,
      nodeName: nombre,
      textContent: null,
      childNodes: hijos.map((h) => (typeof h === 'string' ? texto(h) : h)),
      getAttribute: () => href ?? null,
    });
    const raiz = nodo('DIV', [
      nodo('P', ['Dios ', nodo('B', ['es ']), nodo('A', ['amor'], 'https://a.com/')]),
      nodo('UL', [nodo('LI', ['uno']), nodo('LI', ['dos'])]),
      nodo('BLOCKQUOTE', ['cita']),
    ]);
    const markdown = 'Dios **es** [amor](https://a.com/)\n\n- uno\n- dos\n\n> cita';
    assert.equal(aMarkdown(raiz), markdown);
    assert.equal(aHtml(markdown), '<p>Dios <strong>es</strong> <a href="https://a.com/" target="_blank" rel="noopener nofollow">amor</a></p><ul><li>uno</li><li>dos</li></ul><blockquote>cita</blockquote>');
  },
  'se copia en el orden y con las partes que se eligieron'() {
    const partes = { texto: 'Porque de tal manera…', cita: 'Juan 3:16', version: 'RV1602P' };
    assert.equal(componer(FORMATO_INICIAL, partes), 'Juan 3:16 (RV1602P) — «Porque de tal manera…»');
    assert.equal(componer({ ...FORMATO_INICIAL, orden: ['texto', 'cita', 'version'] }, partes), '«Porque de tal manera…» — Juan 3:16 (RV1602P)');
    assert.equal(componer({ ...FORMATO_INICIAL, orden: ['version', 'cita', 'texto'] }, partes), 'RV1602P — Juan 3:16 — «Porque de tal manera…»');
    assert.equal(componer({ ...FORMATO_INICIAL, cita: false, version: false }, partes), 'Porque de tal manera…');
    assert.equal(componer({ ...FORMATO_INICIAL, texto: false }, partes), 'Juan 3:16 (RV1602P)');
  },
};

let fallas = 0;
for (const [nombre, prueba] of Object.entries(PRUEBAS)) {
  try {
    prueba();
    console.log(`  ✓ ${nombre}`);
  } catch (error) {
    fallas++;
    console.error(`  ✗ ${nombre}\n`, error);
  }
}
console.log(fallas ? `Biblia: ${fallas} pruebas fallaron` : `Biblia: ${Object.keys(PRUEBAS).length} pruebas pasaron`);
process.exitCode = fallas ? 1 : 0;
