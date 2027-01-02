/* Pruebas de lo que no necesita el navegador: citas, texto, búsqueda, notas y copiado. */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { citasEn } from '../../../scripts/prepara-citas.mjs';
import { buscarEn, consultar, llana, sinAcentos } from './modelo/busqueda.ts';
import { FORMATO_INICIAL, type FormatoDeCopia, componer, conTodasLasPartes } from './modelo/copiar.ts';
import {
  LIBROS, type Lugar, type Pasaje, buscarLibro, citaDe, citaDeVarios, clavesDe, compararClaves, conVersiculo, direccionDe, leerCita,
  leerMasPasajes, masPasajes, pasajesDe, tramoEntre, vecinosDe,
} from './modelo/libros.ts';
import { distinguir, juntar, leerMarcado, partir, sinRepetir, soloTexto } from './modelo/marcado.ts';
import { aHtml, aMarkdown, aRenglones, sinFormato } from './modelo/markdown.ts';
import { desdeElOriginal, haciaElOriginal, ponerLiga } from './modelo/originales.ts';
import { leerYouVersion } from './modelo/youversion.ts';

const capitulos: Record<string, number[]> = JSON.parse(readFileSync(new URL('./datos/capitulos.json', import.meta.url), 'utf8'));
const busca = (textos: string[], busqueda: string, exacta = false, mayusculas = false) =>
  buscarEn(textos.map(sinAcentos), consultar(busqueda, { exacta, mayusculas }));
const enlace = 'https://unidad.org/bible/john/3/16?v=rv1602p';
const partes = { texto: 'Porque de tal manera…', cita: 'Juan 3:16', version: 'RV1602P', enlace };
const lee = (texto: string) => leerCita(texto, (libro) => capitulos[libro]);
const pasaje = (texto: string) => {
  const { pasaje } = lee(texto);
  return pasaje && `${pasaje.libro} ${pasaje.capitulo}:${pasaje.versiculos.join(',')}`;
};

const PRUEBAS: Record<string, () => void> = {
  'una definición de Strong distingue las palabras originales y los números'() {
    const otro = (p: string) => `<span class="otro-idioma">${p}</span>`;
    const numero = (n: string, letra = '') => `<a class="numero-strong" href="#${letra}${n}">${n}</a>`;
    assert.equal(distinguir('<p><b>λόγος</b> de G3004; GK3364 (Jua 1:14)</p>', null), `<p><b>${otro('λόγος')}</b> de ${numero('G3004')}; GK3364 (Jua 1:14)</p>`);
    assert.equal(distinguir('חֶסֶד; de 2616 (Neh 7.31). Véase 1973.', 'H'), `${otro('חֶסֶד')}; de ${numero('2616', 'H')} (Neh 7.31). Véase ${numero('1973', 'H')}.`);
    assert.equal(distinguir('G0 y G9999 no están', null), 'G0 y G9999 no están');
  },
  'el detalle no repite la definición, salvo que diga otra cosa'() {
    const datos = '<details><summary>Datos</summary></details>';
    const detalle = `<h4>Definición Strong</h4><p>— <i>kjésed</i>; de H2616; bondad</p>${datos}`;
    assert.equal(sinRepetir(detalle, '<p><strong>kjésed</strong>; de 2616; <em>bondad</em></p>'), datos);
    assert.equal(sinRepetir(detalle, '<p>kjésed; piedad</p>'), detalle);
  },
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
  'los versículos que se tocan entran en la nota o salen de ella'() {
    const [timoteo, juan] = [{ libro: '1ti', capitulo: 2 }, { libro: 'jn', capitulo: 3 }];
    let pasajes: Pasaje[] = [{ ...timoteo, versiculos: [4] }];
    const toca = (lugar: Lugar, n: number, va = true) => {
      pasajes = conVersiculo(pasajes, lugar, n, va);
      return pasajes.map(({ libro, capitulo, versiculos }) => `${libro}.${capitulo}.${versiculos}`).join(' ');
    };
    assert.equal(toca(timoteo, 6), '1ti.2.4 1ti.2.6');
    assert.equal(toca(timoteo, 7), '1ti.2.4 1ti.2.6,7');
    assert.equal(toca(juan, 16), '1ti.2.4 1ti.2.6,7 jn.3.16');
    assert.equal(toca(juan, 16), '1ti.2.4 1ti.2.6,7 jn.3.16');
    assert.equal(toca(timoteo, 6, false), '1ti.2.4 1ti.2.7 jn.3.16');
    assert.equal(toca(timoteo, 7, false), '1ti.2.4 jn.3.16');
    assert.equal(toca(juan, 16, false), '1ti.2.4');
    assert.equal(toca(timoteo, 4, false), '1ti.2.4');
  },
  'lo que se elige puede pasar de un capítulo a otro, y de un libro a otro'() {
    const cuantos = (libro: string) => capitulos[libro];
    const tramo = tramoEntre('lc.1.79', 'lc.2.2', cuantos);
    assert.deepEqual(tramo, ['lc.1.79', 'lc.1.80', 'lc.2.1', 'lc.2.2']);
    assert.equal(citaDeVarios(pasajesDe(tramo), 'es'), 'Lucas 1:79-80; 2:1-2');
    assert.equal(citaDeVarios(pasajesDe(['mc.1.1', 'mt.28.20']), 'en'), 'Matthew 28:20; Mark 1:1');
    assert.deepEqual(tramoEntre('mal.4.6', 'mt.1.1', cuantos), ['mal.4.6', 'mt.1.1']);
    assert.equal(tramoEntre('gen.1.1', 'ap.22.21', cuantos).length, 31102);
    assert.deepEqual(['jn.3.16', 'gen.1.10', 'jn.3.2', 'gen.1.9'].sort(compararClaves), ['gen.1.9', 'gen.1.10', 'jn.3.2', 'jn.3.16']);
    assert.deepEqual(vecinosDe({ libro: 'gen', capitulo: 1 }, cuantos), { anterior: null, siguiente: { libro: 'gen', capitulo: 2 } });
    assert.deepEqual(vecinosDe({ libro: 'mt', capitulo: 1 }, cuantos).anterior, { libro: 'mal', capitulo: 4 });
    assert.equal(vecinosDe({ libro: 'ap', capitulo: 22 }, cuantos).siguiente, null);
  },
  'un enlace lleva los pasajes de otros capítulos, y se deja fuera lo que no existe'() {
    const cuantos = (libro: string) => capitulos[libro];
    const pasajes = pasajesDe(['lc.2.1', 'lc.2.2', 'lc.2.5', 'jn.1.1']);
    assert.equal(masPasajes(pasajes), 'luke.2.1-2,5~john.1.1');
    assert.deepEqual(leerMasPasajes(masPasajes(pasajes), cuantos), pasajes);
    assert.deepEqual(leerMasPasajes('luke.99.1~nada.1.1~john.1.500~luke.2.1', cuantos).flatMap(clavesDe), ['lc.2.1']);
    assert.deepEqual(leerMasPasajes('', cuantos), []);
  },
  'sin números de Strong, lo que se ve igual va en una sola pieza'() {
    const verso = leerMarcado('{In|1722} {the beginning|746} [was] {the|3588} <Word>.');
    const sinPintar = juntar(partir(verso, []));
    assert.deepEqual(sinPintar.map(({ texto }) => texto).join(''), verso.texto);
    assert.equal(sinPintar.length, new Set([0, ...verso.tramos.filter((t, i) => i && (t.anadida !== verso.tramos[i - 1].anadida || t.cristo !== verso.tramos[i - 1].cristo)).map((t) => t.desde)]).size);
    const pintado = juntar(partir(verso, [{ id: 'a', desde: 5, hasta: 9 }]));
    assert.equal(pintado.map(({ texto }) => texto).join(''), verso.texto);
    assert.deepEqual(pintado.filter(({ capas }) => capas.length).map(({ texto, desde, hasta }) => [texto, desde, hasta]), [[verso.texto.slice(5, 9), 5, 9]]);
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
  'lo que se resalta en una versión se ve en las demás sobre las palabras que traducen lo mismo'() {
    const SIN_NUMEROS = ['rvg', 'rv1865', 'rv1909'];
    const ESPANOL = [...SIN_NUMEROS, 'rv1602p', 'rvr60'];
    const partesDe = (cita: string, frase: string, de: string, a: string) => {
      const { libro, capitulo, versiculos } = lee(cita).pasaje!;
      const letra = LIBROS.findIndex(({ id }) => id === libro) < 39 ? 'H' : 'G';
      const abre = (ruta: string) => JSON.parse(readFileSync(new URL(`../../../public/versiones/${ruta}/${libro}.json`, import.meta.url), 'utf8'));
      const verso = (version: string) => leerMarcado(abre(version).c[capitulo - 1][versiculos[0] - 1]);
      const original = verso(letra === 'H' ? 'masoretico' : 'recibido');
      // Las palabras que no tienen número de Strong van ligadas una por una con el original.
      const ligado = (version: string) => {
        const suyo = verso(version);
        if (SIN_NUMEROS.includes(version)) ponerLiga(suyo, original, letra, abre(`${version}/liga`)[capitulo - 1][versiculos[0] - 1]);
        return suyo;
      };
      const [aqui, alla] = [ligado(de), ligado(a)];
      const desde = aqui.texto.indexOf(frase);
      assert.ok(desde >= 0, `${cita}: ${frase}`);
      const enElOriginal = haciaElOriginal(aqui, original, letra, { desde, hasta: desde + frase.length });
      const mismoIdioma = ESPANOL.includes(de) && ESPANOL.includes(a);
      return desdeElOriginal(alla, original, letra, enElOriginal, mismoIdioma)
        .map((parte) => ({ texto: alla.texto.slice(parte.desde, parte.hasta), debil: !!parte.debil }));
    };
    const lleva = (...de: Parameters<typeof partesDe>) => partesDe(...de).map(({ texto }) => texto);
    assert.deepEqual(lleva('Juan 1:1', 'the Word was with God', 'kjv', 'recibido'), ['ὁ λόγος ἦν πρὸς τὸν θεόν']);
    assert.deepEqual(lleva('Juan 1:1', 'the Word was with God', 'kjv', 'rv1909'), ['el Verbo era con Dios']);
    assert.deepEqual(lleva('Juan 1:1', 'ὁ λόγος ἦν πρὸς τὸν θεόν', 'recibido', 'kjv'), ['the Word was with God']);
    // En otro orden, y con palabras que cada versión numera distinto.
    assert.deepEqual(lleva('Mateo 16:18', 'thou art Peter', 'kjv', 'rv1909'), ['tú eres Pedro']);
    assert.deepEqual(lleva('Juan 3:16', 'ha dado á su Hijo unigénito', 'rv1909', 'kjv'), ['he gave his only begotten Son']);
    assert.deepEqual(lleva('Isaías 53:5', 'el castigo de nuestra paz', 'rv1909', 'kjv'), ['the chastisement of our peace']);
    // Una palabra traducida en dos partes no se confunde con la misma palabra más adelante.
    assert.deepEqual(lleva('Juan 1:3', 'was not any thing made', 'kjv', 'recibido'), ['ἐγένετο οὐδὲ ἓν']);
    // Entre versiones con números y sin ellos, en los dos sentidos.
    assert.deepEqual(lleva('Juan 3:16', 'ha dado a su Hijo unigénito', 'rvg', 'kjv'), ['he gave his only begotten Son']);
    assert.deepEqual(lleva('Juan 1:1', 'the Word was with God', 'kjv', 'rvg'), ['el Verbo era con Dios']);
    assert.deepEqual(lleva('Juan 3:16', 'ha dado a su Hijo unigénito', 'rvg', 'rv1865'), ['haya dado a su Hijo unigénito']);
    // Dos palabras que traducen una sola del original: entre versiones del mismo idioma no se agrega la que no se resaltó.
    assert.deepEqual(lleva('Números 7:73', 'harina', 'rvg', 'rv1865'), ['harina']);
    assert.deepEqual(lleva('Números 7:73', 'harina', 'rvg', 'kjv'), ['of fine flour']);
    // Lo que no tiene una relación directa con el original se distingue.
    assert.ok(partesDe('Salmo 23:1', 'I shall not want', 'kjv', 'rvg').some(({ debil }) => debil));
    assert.ok(partesDe('Juan 3:16', 'ha dado a su Hijo unigénito', 'rvg', 'kjv').every(({ debil }) => !debil));
    // Versículos que otros textos originales no traen.
    assert.deepEqual(lleva('Hechos 8:37', 'I believe', 'kjv', 'recibido'), ['πιστεύω']);
    assert.deepEqual(lleva('Nehemías 7:68', 'two hundred forty', 'kjv', 'rv1909'), ['doscientos cuarenta']);
  },
  'se reconocen los versículos que citan los documentos, como sea que estén escritos'() {
    const cita = (texto: string) => citasEn(texto).map(({ libro, capitulo, versiculos }) => `${libro} ${capitulo}:${versiculos.join()}`);
    assert.deepEqual(cita('Juan 3:16-18, 20; 5:24 y 1 Jn 4:9'), ['jn 3:16,17,18,20', 'jn 5:24', '1jn 4:9']);
    assert.deepEqual(cita('Ro 5:8, 1 Juan 4:9'), ['rom 5:8', '1jn 4:9']);
    assert.deepEqual(cita('(Juan 16:7al9) 2a Timoteo 3.16 y II Pedro 1:20'), ['jn 16:7,8,9', '2ti 3:16', '2pe 1:20']);
    // No dice cuál de las dos cartas, ni existen.
    assert.deepEqual(cita('Corintios 3:4, Juan 3:99, a las 3:16'), []);
  },
  'a ningún versículo de la KJV le falta su original'() {
    LIBROS.forEach(({ id }, i) => {
      const lee = (version: string): string[][] =>
        JSON.parse(readFileSync(new URL(`../../../public/versiones/${version}/${id}.json`, import.meta.url), 'utf8')).c;
      const original = lee(i < 39 ? 'masoretico' : 'recibido');
      lee('kjv').forEach((versiculos, c) => versiculos.forEach((_, v) => assert.ok(original[c][v], `${id} ${c + 1}:${v + 1}`)));
    });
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
  'una cita se pone en medio de la nota sin abrir un párrafo, con su enlace'() {
    const enlazado = (dice: string) => `<a href="https://a.com/" target="_blank" rel="noopener nofollow">${dice}</a>`;
    assert.equal(aRenglones('[Juan 3:16](https://a.com/) — «Porque»'), `${enlazado('Juan 3:16')} — «Porque»`);
    assert.equal(aRenglones('Porque\n\n<https://a.com/>'), `Porque<br>${enlazado('https://a.com/')}`);
    assert.ok(!aRenglones('<img src=x onerror=alert(1)>').includes('<img'));
  },
  'lee un capítulo de YouVersion con sus títulos, sus párrafos y las palabras de Cristo'() {
    const verso = (n: number, dice: string) => `<span class="yv-v" v="${n}"></span><span class="yv-vlbl">${n}</span>${dice}`;
    const { versiculos, titulos, secciones } = leerYouVersion(
      `<div><div class="s1 yv-h">Una sección</div><div class="sr yv-h">(Lc 1)</div><div class="p">${verso(1, 'Uno dijo: <span class="wj">«Ven»</span>.')} ${verso(3, 'Tres')}</div><div class="q1">sigue.</div></div>`,
    );
    assert.deepEqual(versiculos, ['¶Uno dijo: <«Ven»>.', '', 'Tres sigue.']);
    assert.deepEqual(titulos, {});
    assert.deepEqual(secciones, { 1: 'Una sección ((Lc 1))' });
  },
  'las notas de YouVersion quedan aparte del texto, en su versículo'() {
    const nota = (lugar: string, dice: string) => `<span class="yv-n f"><span class="fr">${lugar} </span><span class="fq">${dice}</span><span class="ft"> </span><span class="ft">. Alt. otra</span></span>`;
    const { versiculos, notas } = leerYouVersion(
      `<div><div class="p"><span class="yv-v" v="2"></span><span class="yv-vlbl">2</span>Dijo <span class="wj">ven ${nota('3:2', 'ven')}pronto</span>${nota('3:2', 'dijo')}.</div></div>`,
    );
    assert.deepEqual(versiculos, ['', '¶Dijo <ven pronto>.']);
    assert.deepEqual(notas, { 2: 'ven. Alt. otra\ndijo. Alt. otra' });
  },
  'se copia en el orden y con las partes que se eligieron'() {
    const copia = (cambio: Partial<FormatoDeCopia>) => componer({ ...FORMATO_INICIAL, enlace: false, ...cambio }, partes);
    assert.equal(copia({}), 'Juan 3:16 (RV1602P) — «Porque de tal manera…»');
    assert.equal(copia({ orden: ['texto', 'cita', 'version'] }), '«Porque de tal manera…» — Juan 3:16 (RV1602P)');
    assert.equal(copia({ orden: ['version', 'cita', 'texto'] }), 'RV1602P — Juan 3:16 — «Porque de tal manera…»');
    assert.equal(copia({ cita: false, version: false }), 'Porque de tal manera…');
    assert.equal(copia({ texto: false }), 'Juan 3:16 (RV1602P)');
  },
  'las comillas son las de cada idioma, o las que se eligieron'() {
    const copia = (cambio: Partial<FormatoDeCopia>, idioma?: 'es' | 'en') =>
      componer({ ...FORMATO_INICIAL, enlace: false, version: false, ...cambio }, partes, idioma);
    assert.equal(copia({}, 'en'), 'Juan 3:16 — “Porque de tal manera…”');
    assert.equal(copia({ comillas: 'dobles' }), 'Juan 3:16 — “Porque de tal manera…”');
    assert.equal(copia({ comillas: 'angulares' }, 'en'), 'Juan 3:16 — «Porque de tal manera…»');
    assert.equal(copia({ comillas: 'ninguna' }), 'Juan 3:16 — Porque de tal manera…');
  },
  'el enlace va en su propio renglón, en el lugar que se eligió, y en Markdown va en la cita'() {
    const copia = (cambio: Partial<FormatoDeCopia>) => componer({ ...FORMATO_INICIAL, ...cambio }, partes);
    assert.equal(copia({}), `Juan 3:16 (RV1602P) — «Porque de tal manera…»\n${enlace}`);
    assert.equal(copia({ orden: ['enlace', 'cita', 'version', 'texto'] }), `${enlace}\nJuan 3:16 (RV1602P) — «Porque de tal manera…»`);
    assert.equal(copia({ orden: ['cita', 'enlace', 'texto', 'version'] }), `Juan 3:16\n${enlace}\n«Porque de tal manera…» — RV1602P`);
    assert.deepEqual(conTodasLasPartes({ ...FORMATO_INICIAL, orden: ['texto', 'cita', 'version'] }).orden, ['texto', 'cita', 'version', 'enlace']);
    assert.equal(copia({ texto: false, cita: false, version: false }), '');
    assert.equal(copia({ markdown: true }), `[Juan 3:16 (RV1602P)](${enlace}) — «Porque de tal manera…»`);
    assert.equal(copia({ markdown: true, orden: ['cita', 'texto', 'version'] }), `[Juan 3:16](${enlace}) — «Porque de tal manera…» — RV1602P`);
    assert.equal(copia({ markdown: true, orden: ['version', 'texto', 'cita'] }), `RV1602P — «Porque de tal manera…» — [Juan 3:16](${enlace})`);
    assert.equal(copia({ markdown: true, cita: false }), `[RV1602P](${enlace}) — «Porque de tal manera…»`);
    assert.equal(copia({ markdown: true, cita: false, version: false }), `Porque de tal manera…\n\n<${enlace}>`);
    assert.equal(copia({ markdown: true, enlace: false }), 'Juan 3:16 (RV1602P) — «Porque de tal manera…»');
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
