"""
En qué segundo de una lectura grabada empieza cada versículo.

Empareja el texto de la versión con la transcripción del audio, que trae los segundos de cada palabra.
Cada versículo empieza en la pausa que va antes de su primera palabra.

    python scripts/segundos.py <version> <carpeta de las transcripciones>

Cada transcripción es «43_Juan_03.json»: [[palabra, empieza, termina], …]. Escribe
public/versiones/<version>/voz.json: {"jn-3": [0, 4.1, …]}. Un capítulo que no se empareja bien no se
escribe: se escucha completo, sin señalar el versículo.
"""
import difflib
import json
import pathlib
import re
import sys
import unicodedata

sys.stdout.reconfigure(encoding='utf-8')
RAIZ = pathlib.Path(__file__).resolve().parent.parent
LIBROS = re.findall(r'^\s*([0-9a-z]+)\|', (RAIZ / 'src/app/biblia/modelo/libros.ts').read_text(encoding='utf-8'), re.M)[:66]
# El versículo se señala un poco antes de que se oiga.
ANTES = 0.1


def llana(palabra):
    sin = ''.join(c for c in unicodedata.normalize('NFD', palabra.lower()) if not unicodedata.combining(c))
    return re.sub(r'[^a-z0-9]', '', sin)


def palabras_de(versiculo):
    texto = re.sub(r'\|[^}]*\}', '', versiculo)
    return [p for p in map(llana, re.sub(r'[\[\]<>{}¶]', '', texto).split()) if p]


def por_letras(texto, oido):
    """Las que se oyeron parecidas, como los nombres propios: cada una con la que comparte más de la mitad de sus letras."""
    de_texto = [i for i, p in enumerate(texto) for _ in p]
    de_oido = [i for i, p in enumerate(oido) for _ in p]
    juntas = {}
    for a, b, cuantas in difflib.SequenceMatcher(None, ''.join(texto), ''.join(oido), autojunk=False).get_matching_blocks():
        for i in range(cuantas):
            juntas.setdefault(de_texto[a + i], []).append(de_oido[b + i])
    return {i: cuales[0] for i, cuales in juntas.items() if len(cuales) * 2 > len(texto[i])}


def segundos(versiculos, oidas):
    texto = [(p, n) for n, v in enumerate(versiculos) for p in palabras_de(v)]
    oido = [llana(p) for p, _, _ in oidas]
    pares, a_antes, b_antes = {}, 0, 0
    for a, b, cuantas in difflib.SequenceMatcher(None, [p for p, _ in texto], oido, autojunk=False).get_matching_blocks():
        parecidas = por_letras([p for p, _ in texto[a_antes:a]], oido[b_antes:b])
        pares.update((a_antes + i, b_antes + j) for i, j in parecidas.items())
        pares.update((a + i, b + i) for i in range(cuantas))
        a_antes, b_antes = a + cuantas, b + cuantas
    inicio, dudosos = [], []
    for n in range(len(versiculos)):
        suyas = [i for i, (_, v) in enumerate(texto) if v == n]
        if not suyas:
            inicio.append(inicio[-1] if inicio else 0)
            continue
        # La primera que se oyó; si no fue la primera del versículo, se cuentan hacia atrás las que faltan.
        primera = next((i for i in suyas if i in pares), None)
        if primera is None:
            dudosos.append(n + 1)
            inicio.append(None)
            continue
        faltan = primera - suyas[0]
        anterior = max((pares[i] for i in range(suyas[0]) if i in pares), default=-1)
        en = max(anterior + 1, pares[primera] - faltan)
        if faltan:
            # De las que pudieran ser la primera, la que viene después de la pausa más larga.
            entre = range(anterior + 1, pares[primera] + 1)
            en = max(entre, key=lambda i: (oidas[i][1] - oidas[i - 1][2] if i else 0) - abs(i - en) * 0.15)
        if faltan > 4:
            dudosos.append(n + 1)
        inicio.append(round(max(oidas[en][1] - ANTES, oidas[en - 1][2] if en else 0), 2))
    # El que no se oyó y tampoco cabe entre sus vecinos no está en la lectura, como Génesis 6:3 de la RVG: nunca se señala.
    for n in range(1, len(inicio) - 1):
        if inicio[n] is None and inicio[n + 1] is not None:
            oida = max((pares[i] for i, (_, v) in enumerate(texto) if v < n and i in pares), default=0)
            if inicio[n + 1] - oidas[oida][2] < 1.5:
                inicio[n] = inicio[n + 1]
        # Ni el que tendría que haberse leído a más de 28 letras por segundo, como Génesis 5:25: lo que se oyó es del siguiente.
        elif None not in inicio[n:n + 2] and sum(len(p) for p, v in texto if v == n) > 28 * (inicio[n + 1] - inicio[n]):
            inicio[n + 1] = inicio[n]
            dudosos.append(n + 1)
    inicio[0] = 0
    iguales = len(pares) / len(texto)
    return inicio, iguales, dudosos


if __name__ == '__main__':
    version, carpeta = sys.argv[1], pathlib.Path(sys.argv[2])
    salida, mal = {}, []
    for archivo in sorted(carpeta.glob('*.json')):
        numero, capitulo = int(archivo.stem[:2]), int(archivo.stem.rsplit('_', 1)[1])
        libro = LIBROS[numero - 1]
        versiculos = json.loads((RAIZ / f'public/versiones/{version}/{libro}.json').read_text(encoding='utf-8'))['c'][capitulo - 1]
        inicio, iguales, dudosos = segundos(versiculos, json.loads(archivo.read_text(encoding='utf-8')))
        seguidos = None not in inicio and all(a <= b for a, b in zip(inicio, inicio[1:]))
        # En Lucas 3 la lectura dice «hijo de» donde el texto dice «el cual era hijo de»: coinciden menos palabras.
        if iguales < 0.75 or not seguidos:
            mal.append(f'{archivo.stem}: {iguales:.0%} {dudosos}')
            continue
        if iguales < 0.9 or dudosos:
            print(f'Por revisar: {archivo.stem}, {iguales:.0%} de sus palabras, versículos {dudosos}')
        salida[f'{libro}-{capitulo}'] = inicio
    (RAIZ / f'public/versiones/{version}/voz.json').write_text(json.dumps(salida, separators=(',', ':')), encoding='utf-8')
    print(f'{len(salida)} capítulos con sus segundos.', *(f'No se pudo: {m}' for m in mal), sep='\n')
