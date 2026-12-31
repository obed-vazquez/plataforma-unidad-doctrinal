/* Definiciones en español de las palabras de Strong. El diccionario completo está en
   public/strong, en inglés: las que faltan aquí se muestran en ese idioma. */

const GRIEGO = `
25|amar, buscando el bien de la otra persona
129|sangre
166|eterno, que no tiene fin
225|verdad, lo que corresponde a la realidad
228|verdadero, genuino
235|pero, sino
435|varón, esposo
444|ser humano, persona
575|desde, de parte de
622|destruir; en voz media, perderse, perecer
649|enviar con un encargo
746|principio, origen; también, gobierno
846|él, ella, ello; mismo
1063|porque, pues
1080|engendrar; en voz pasiva, nacer
1096|llegar a ser, ser hecho, suceder
1097|conocer, llegar a saber
1124|escrito; en el Nuevo Testamento, la Escritura
1161|y, pero, ahora bien
1163|es necesario, conviene
1223|por medio de; a causa de
1319|enseñanza, doctrina
1325|dar, entregar
1343|justicia, rectitud delante de Dios
1391|gloria, esplendor, honra
1435|don, regalo, ofrenda
1519|a, hacia, en; con el fin de
1537|de, desde adentro de
1565|aquel, aquella
1722|en, dentro de, por
1849|autoridad, derecho, facultad
2041|obra, trabajo, acción
2064|venir, ir
2192|tener, poseer
2222|vida
2258|era, estaba; pasado del verbo «ser», que indica continuidad
2307|voluntad, deseo
2315|inspirado por Dios; literalmente, «alentado por Dios»
2316|Dios
2424|Jesús; en hebreo, «Jehová es salvación»
2443|para que, a fin de que
2491|Juan
2532|y, también, aun
2638|alcanzar, apoderarse de; también, comprender
2889|mundo; orden; la humanidad
2919|juzgar, condenar
2936|crear
2983|tomar, recibir
3056|palabra, dicho, mensaje; en Juan 1, el Verbo
3140|dar testimonio
3141|testimonio
3361|no, para que no
3439|unigénito, único en su clase
3475|Moisés
3551|ley; en especial, la de Moisés
3588|el, la, lo; muchas veces no se traduce
3686|nombre; también, la autoridad de quien lo lleva
3756|no
3778|este, esta, esto
3956|todo, cada uno, cualquiera
3962|padre
4012|acerca de, alrededor de
4100|creer, confiar en
4102|fe, confianza, fidelidad
4134|lleno, completo
4138|plenitud, lo que llena
4161|obra hecha, hechura
4314|hacia, junto a, con
4561|carne; la naturaleza humana
4637|poner su tienda, habitar
4653|oscuridad, tinieblas
4982|salvar, rescatar, librar
4991|salvación, liberación
5043|hijo, hija
5207|hijo
5316|brillar, alumbrar, aparecer
5457|luz
5461|alumbrar, iluminar
5485|gracia, favor que no se merece
5547|Cristo, el Ungido, el Mesías
5624|útil, provechoso`;

const HEBREO = `
216|luz
430|Dios; también, dioses
776|tierra, país
853|señala el objeto de la acción; no se traduce
914|separar, apartar
1254|crear
1516|valle
1961|ser, llegar a ser, suceder
2617|misericordia, amor fiel
2637|faltar, carecer
2822|oscuridad, tinieblas
2896|bueno, agradable; el bien
3068|Jehová, el nombre propio de Dios
3117|día
3372|temer; también, reverenciar
4325|agua, aguas
5315|alma, vida, persona
6664|justicia, rectitud
6757|sombra de muerte, oscuridad profunda
7200|ver, mirar
7225|principio, lo primero
7307|espíritu, viento, aliento
7462|pastorear, apacentar
7626|vara, cetro; tribu
7725|volver, restaurar
8034|nombre, renombre
8064|cielo, cielos
8081|aceite`;

const leer = (letra: 'G' | 'H', lista: string) =>
  lista.trim().split('\n').map((renglon): [string, string] => {
    const [numero, definicion] = renglon.split('|');
    return [letra + numero, definicion];
  });

/** Por su número: «G3056», «H430». */
export const EN_ESPANOL = new Map([...leer('G', GRIEGO), ...leer('H', HEBREO)]);
