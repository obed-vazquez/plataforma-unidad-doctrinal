import { Injectable, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Idioma } from '../plataforma/idioma';
import { Biblioteca } from './biblioteca';
import { CLAVES_DE, COMUNIDAD } from './datos/comunidad';
import { cuantosEnlaces } from './enlaces';
import { Color, Estudio, Fragmento, Nota, ResaltadoParcial } from './estudio';
import { FormatoDeCopia, componer } from './modelo/copiar';
import { LIBROS, Lugar, Pasaje, agregarPasaje, citaDe, claveDe, direccionDe, libroDe, tituloDe } from './modelo/libros';
import { Capa, Trozo, leerMarcado, partir } from './modelo/marcado';
import { LEGIBLES, POR_DEFECTO, Version, versionDe } from './modelo/versiones';
import { TEXTOS } from './textos';

export type Modo = 'leer' | 'paralelo' | 'comparar';
export type Menu = 'pasaje' | 'version' | 'agregar' | 'opciones' | 'historial' | 'marcadores';
export type Panel = 'versiculo' | 'buscar' | 'texto' | 'mis-notas' | 'ia';
export type Pestana = 'notas' | 'comunidad' | 'enlaces';

export type Dialogo =
  | { tipo: 'copia' | 'compartir' | 'terminos' | 'cargar' | 'limpiar' }
  | { tipo: 'cuenta'; motivo?: string }
  | { tipo: 'lleno'; clave: string }
  | { tipo: 'confirmar'; titulo: string; texto: string; si: string; peligro?: boolean; hacer: () => void };

/** Lo que miden, en pixeles, las columnas que acompañan al texto. */
const RIEL = 240;
const PANEL = 360;

/** Un aviso junto a la palabra o la marca que lo abrió. */
export type Globo = { ancla: HTMLElement } & (
  | { tipo: 'referencias'; clave: string }
  | { tipo: 'strong'; numeros: string[]; palabra: string }
);

export interface Celda {
  version: Version;
  /** Vacío si esa versión no tiene el versículo. */
  trozos: Trozo[] | null;
  titulo: string;
  /** Se lee con sus números de Strong. */
  strong: boolean;
}

export interface Fila {
  numero: number;
  clave: string;
  parrafo: boolean;
  celdas: Celda[];
  entero: Color | null;
  /** Las notas propias que son públicas y las que solo ve su dueño. */
  propias: number;
  privadas: number;
  topicos: number;
  comunidad: number;
  referencias: string;
  enlaces: number;
  marcador: boolean;
}

/** La letra de cada referencia en el capítulo: a, b… z, aa, ab… */
const letraDe = (n: number): string => (n >= 26 ? letraDe(Math.floor(n / 26) - 1) : '') + String.fromCharCode(97 + (n % 26));

const lugarDe = ({ libro, capitulo }: Lugar) => `${libro}.${capitulo}`;

/** Qué se está leyendo, qué se eligió del texto y qué está abierto en la pantalla. */
@Injectable()
export class Lectura {
  private readonly router = inject(Router);
  private readonly biblioteca = inject(Biblioteca);
  private readonly estudio = inject(Estudio);
  private readonly idioma = inject(Idioma).actual;
  private readonly t = inject(Idioma).textos(TEXTOS);

  readonly lugar = signal<Lugar>(this.estudio.datos().lectura);
  /** Las versiones que se leen: son las mismas en la barra, en paralelo y al comparar. */
  readonly versiones = computed(() => this.estudio.datos().versiones);
  readonly version = computed(() => this.versiones()[0]);
  /** Con dos o más versiones se leen juntas; con una sola no hay nada que activar ni que cerrar. */
  readonly modo = computed<Modo>(() => (this.versiones().length > 1 ? this.estudio.datos().vista : 'leer'));

  // Lo elegido: versículos completos, o una parte del texto.
  readonly enfocados = signal<number[]>([]);
  readonly parte = signal<{ fragmento: Fragmento; texto: string } | null>(null);
  /** El resaltado parcial al que se aplican los colores; sin él, los versículos enfocados. */
  readonly objetivo = signal<string | null>(null);

  readonly menu = signal<Menu | null>(null);
  readonly panel = signal<Panel>('versiculo');
  readonly pestana = signal<Pestana>('notas');
  /** El panel está abierto encima del texto, cuando no cabe a un lado. */
  readonly encima = signal(false);
  /** Lo ancho de la ventana del navegador. */
  readonly pantalla = signal(innerWidth);
  /** A los lados del texto cabe lo que deja libre: primero se quita el riel y después el panel. */
  private readonly libre = computed(() => {
    const { ancho, pagina } = this.estudio.ajustes();
    return ancho === null ? 0 : ((this.pantalla() - ancho) * 100) / pagina;
  });
  readonly conRiel = computed(() => this.pantalla() >= 1400 && this.libre() >= RIEL + PANEL);
  readonly panelEncima = computed(() => this.pantalla() < 1100 || this.libre() < PANEL);
  readonly dialogo = signal<Dialogo | null>(null);
  readonly globo = signal<Globo | null>(null);
  readonly aviso = signal<{ texto: string; boton?: string; hacer?: () => void } | null>(null);
  /** La nota que se está escribiendo. */
  readonly editando = signal<string | null>(null);
  /** El pasaje al que se vuelve después de seguir una referencia. */
  readonly regreso = signal<(Pasaje & { version: string }) | null>(null);
  /** Las palabras que se buscaron, para señalarlas al llegar. */
  readonly halladas = signal<{ lugar: string; version: string; partes: Record<number, { desde: number; hasta: number }[]> } | null>(null);
  /** Caben más de dos columnas. */
  readonly ancha = signal(true);
  /** A dónde llevar la vista cuando llegue el texto; el versículo 0 es el principio del capítulo. */
  readonly colocar = signal<{ versiculo: number; centro: boolean } | null>(null);
  /** Los versículos que se comparan; sin ellos, todo el capítulo. */
  readonly comparados = signal<number[] | null>(null);

  readonly testamento = computed(() => libroDe(this.lugar().libro).testamento);
  readonly titulo = computed(() => tituloDe(this.lugar(), this.idioma()));
  readonly pasaje = computed<Pasaje>(() => ({ ...this.lugar(), versiculos: this.elegidos() }));
  readonly cita = computed(() => citaDe(this.pasaje(), this.idioma()));

  /** Los versículos que toca lo elegido, sea completo o en parte. */
  readonly elegidos = computed(() => {
    if (this.estado() !== 'listo') return [];
    const parte = this.parte()?.fragmento;
    if (!parte) return this.enfocados();
    const { desde, hasta } = parte;
    return Array.from({ length: hasta.versiculo - desde.versiculo + 1 }, (_, i) => desde.versiculo + i);
  });

  readonly columnas = computed<Version[]>(() => {
    const versiones = this.versiones().flatMap((id) => versionDe(id) ?? []);
    return this.modo() === 'paralelo' && !this.ancha() ? versiones.slice(0, 2) : versiones;
  });

  /** Si el texto ya llegó, si viene en camino o si falló. */
  readonly estado = computed(() => {
    const estados = this.columnas().map(({ id }) => this.biblioteca.leer(id, this.lugar()));
    if (estados.some((estado) => typeof estado === 'object')) return 'listo';
    return estados.includes('cargando') ? 'cargando' : 'falla';
  });

  private readonly notasPorVersiculo = computed(() => {
    const cuenta: Record<string, { propias: number; privadas: number; topicos: number }> = {};
    for (const nota of this.estudio.notas()) {
      for (const { libro, capitulo, versiculos } of nota.pasajes) {
        // La nota de varios versículos se liga al primero; la de tópico, a todos.
        for (const numero of nota.titulo ? versiculos : versiculos.slice(0, 1)) {
          const suma = (cuenta[claveDe(libro, capitulo, numero)] ??= { propias: 0, privadas: 0, topicos: 0 });
          suma[nota.titulo ? 'topicos' : nota.publica ? 'propias' : 'privadas']++;
        }
      }
    }
    return cuenta;
  });

  private readonly ajenasPorVersiculo = computed(() => {
    const reportadas = this.estudio.datos().reportadas;
    const cuenta: Record<string, number> = {};
    for (const { id } of COMUNIDAD) {
      if (reportadas.includes(id)) continue;
      for (const clave of CLAVES_DE.get(id)!) cuenta[clave] = (cuenta[clave] ?? 0) + 1;
    }
    return cuenta;
  });

  readonly filas = computed<Fila[]>(() => {
    const lugar = this.lugar();
    const { enteros, parciales, marcadores } = this.estudio.datos();
    const [propias, ajenas] = [this.notasPorVersiculo(), this.ajenasPorVersiculo()];
    const columnas = this.columnas().map((version) => {
      const leido = this.biblioteca.leer(version.id, lugar);
      return {
        version,
        strong: this.strongEn(version.id),
        leido: typeof leido === 'object' ? leido : null,
        parciales: parciales.filter((parcial) => parcial.version === version.id && lugarDe(parcial) === lugarDe(lugar)),
      };
    });
    const cuantos = Math.max(0, ...columnas.map(({ leido }) => leido?.versiculos.length ?? 0));
    let conReferencias = 0;

    return Array.from({ length: cuantos }, (_, i) => {
      const numero = i + 1;
      const clave = claveDe(lugar.libro, lugar.capitulo, numero);
      const celdas = columnas.map(({ version, strong, leido, parciales }): Celda & { parrafo: boolean } => {
        const marcado = leido?.versiculos[i];
        if (!marcado) return { version, strong, trozos: null, titulo: '', parrafo: false };
        const verso = leerMarcado(marcado);
        const capas = [...parciales.flatMap((parcial) => capaDe(parcial, numero, verso.texto.length)), ...this.capasHalladas(version.id, numero)];
        return { version, strong, trozos: partir(verso, capas), titulo: leido.titulos[numero] ?? '', parrafo: verso.parrafo };
      });
      return {
        numero,
        clave,
        parrafo: celdas[0]?.parrafo ?? false,
        celdas,
        entero: enteros[clave] ?? null,
        propias: propias[clave]?.propias ?? 0,
        privadas: propias[clave]?.privadas ?? 0,
        topicos: propias[clave]?.topicos ?? 0,
        comunidad: ajenas[clave] ?? 0,
        referencias: this.biblioteca.conReferencias(lugar, numero) ? letraDe(conReferencias++) : '',
        enlaces: cuantosEnlaces(clave),
        marcador: marcadores.some((marcador) => marcador.clave === clave),
      };
    });
  });

  /** Los resaltados parciales que tocan los versículos enfocados, en la versión que se lee. */
  readonly parcialesElegidos = computed(() => {
    const numeros = this.enfocados();
    const versiones = this.columnas().map(({ id }) => id);
    return this.estudio
      .datos()
      .parciales.filter(
        (parcial) =>
          lugarDe(parcial) === lugarDe(this.lugar()) &&
          versiones.includes(parcial.version) &&
          numeros.some((numero) => numero >= parcial.desde.versiculo && numero <= parcial.hasta.versiculo),
      )
      .map((parcial) => ({ ...parcial, texto: this.textoDe(parcial) }));
  });

  // ------------------------------------------------------ moverse ---

  /** Abre un pasaje. Su dirección queda en la barra del navegador, y «atrás» regresa. */
  abrir(pasaje: Pasaje, version = this.version()): void {
    this.leerEn(version);
    this.menu.set(null);
    this.globo.set(null);
    this.encima.set(false);
    this.regreso.set(null);
    this.router.navigateByUrl(direccionDe(pasaje), { onSameUrlNavigation: 'reload' });
  }

  /** Sigue una referencia y deja a la mano cómo volver. */
  seguir(pasaje: Pasaje, version: string): void {
    const [desde] = this.enfocados();
    const globo = this.globo();
    const origen = globo?.tipo === 'referencias' ? Number(globo.clave.split('.')[2]) : desde;
    const regreso = { ...this.lugar(), versiculos: origen ? [origen] : [], version: this.version() };
    this.abrir(pasaje, version);
    this.regreso.set(regreso);
  }

  readonly vecinos = computed(() => {
    const { libro, capitulo } = this.lugar();
    const i = LIBROS.findIndex(({ id }) => id === libro);
    const [antes, despues] = [LIBROS[i - 1]?.id, LIBROS[i + 1]?.id];
    const anterior: Lugar | null =
      capitulo > 1 ? { libro, capitulo: capitulo - 1 } : antes ? { libro: antes, capitulo: this.biblioteca.capitulos(antes).length } : null;
    const siguiente: Lugar | null =
      capitulo < this.biblioteca.capitulos(libro).length ? { libro, capitulo: capitulo + 1 } : despues ? { libro: despues, capitulo: 1 } : null;
    return { anterior, siguiente };
  });

  /** La que se abre por defecto en un idioma: la que eligió la persona o la de la plataforma. */
  preferida(idioma: IdiomaPlataforma): string {
    return versionDe(this.estudio.datos().porIdioma[idioma] ?? '')?.id ?? POR_DEFECTO[idioma];
  }

  // ---------------------------------------------------- versiones ---

  /** Pone una versión en lugar de la principal, si no está ya entre las que se leen. */
  leerEn(id: string): void {
    if (!versionDe(id) || this.versiones().includes(id)) return;
    this.ponVersiones([id, ...this.versiones().slice(1)]);
  }

  agregarVersion(id: string): void {
    if (!this.versiones().includes(id)) this.ponVersiones([...this.versiones(), id]);
  }

  /** Siempre queda por lo menos una. */
  quitarVersion(id: string): void {
    if (this.versiones().length > 1) this.ponVersiones(this.versiones().filter((otra) => otra !== id));
  }

  cambiarVersion(id: string, por: string): void {
    this.ponVersiones(this.versiones().map((otra) => (otra === id ? por : otra === por ? id : otra)));
  }

  /** El mismo pasaje, sin moverse de lugar. */
  private ponVersiones(versiones: string[]): void {
    const [enfocado] = this.enfocados();
    this.globo.set(null);
    this.estudio.cambiar(({ lectura }) => ({ versiones, lectura: { ...lectura, version: versiones[0] } }));
    this.colocar.set({ versiculo: enfocado ?? this.estudio.datos().arriba, centro: !!enfocado });
  }

  /** Los números de Strong son de cada versión: se ven en unas y en otras no. */
  strongEn(id: string): boolean {
    return !!versionDe(id)?.strong && this.estudio.datos().conStrong.includes(id);
  }

  alternarStrong(id: string): void {
    this.globo.set(null);
    this.estudio.cambiar(({ conStrong }) => ({
      conStrong: conStrong.includes(id) ? conStrong.filter((otra) => otra !== id) : [...conStrong, id],
    }));
  }

  /** La versión de un enlace compartido, o la de por defecto si no se tiene. */
  reconocerVersion(sigla: string): { id: string; falta: string | null } {
    const version = LEGIBLES.find((v) => v.sigla.toLowerCase() === sigla.replace('+', '').toLowerCase());
    if (version) return { id: version.id, falta: null };
    return { id: this.preferida(this.idioma()), falta: sigla.toUpperCase().slice(0, 14) };
  }

  // ------------------------------------------------------- elegir ---

  enfocar(numero: number): void {
    this.parte.set(null);
    this.objetivo.set(null);
    this.enfocados.update((todos) =>
      todos.includes(numero) ? todos.filter((n) => n !== numero) : [...todos, numero].sort((a, b) => a - b),
    );
  }

  /** Desde el último que se enfocó hasta este. */
  enfocarHasta(numero: number): void {
    const desde = this.enfocados().at(-1) ?? numero;
    const [a, b] = [Math.min(desde, numero), Math.max(desde, numero)];
    const nuevos = new Set([...this.enfocados(), ...Array.from({ length: b - a + 1 }, (_, i) => a + i)]);
    this.enfocados.set([...nuevos].sort((x, y) => x - y));
  }

  soltar(): void {
    if (this.parte()) getSelection()?.removeAllRanges();
    this.parte.set(null);
    this.enfocados.set([]);
    this.objetivo.set(null);
  }

  // ------------------------------------------------- lo que se hace ---

  /** Sin cuenta se puede leer, buscar, copiar y compartir; lo demás pide entrar. */
  conCuenta(motivo: string): boolean {
    if (this.estudio.datos().cuenta) return true;
    this.dialogo.set({ tipo: 'cuenta', motivo });
    return false;
  }

  private claves(): string[] {
    const { libro, capitulo } = this.lugar();
    return this.elegidos().map((numero) => claveDe(libro, capitulo, numero));
  }

  /** El color de lo que se eligió, si ya tiene uno. */
  readonly color = computed<Color | null>(() => {
    if (this.parte()) return null;
    const objetivo = this.objetivo();
    const { enteros, parciales } = this.estudio.datos();
    if (objetivo) return parciales.find(({ id }) => id === objetivo)?.color ?? null;
    const colores = new Set(this.claves().map((clave) => enteros[clave] ?? null));
    return colores.size === 1 ? [...colores][0] : null;
  });

  resaltar(color: Color): void {
    if (!this.conCuenta(this.t().cuentaPara.resaltar)) return;
    const parte = this.parte();
    const objetivo = this.objetivo();
    if (parte) {
      // Lo recién resaltado queda elegido, para poder cambiarle el color de inmediato.
      const id = this.estudio.resaltarParte(parte.fragmento, color);
      this.soltar();
      this.enfocados.set(Array.from({ length: parte.fragmento.hasta.versiculo - parte.fragmento.desde.versiculo + 1 }, (_, i) => parte.fragmento.desde.versiculo + i));
      this.objetivo.set(id);
    } else if (objetivo) this.estudio.cambiarParte(objetivo, color);
    else this.estudio.resaltarEnteros(this.claves(), color);
  }

  quitarResaltado(): void {
    const objetivo = this.objetivo();
    if (objetivo) {
      this.estudio.cambiarParte(objetivo, null);
      this.objetivo.set(null);
    } else this.estudio.resaltarEnteros(this.claves(), null);
  }

  readonly marcado = computed(() => {
    const { marcadores } = this.estudio.datos();
    return marcadores.some(({ clave }) => clave === this.claves()[0]);
  });

  marcar(clave = this.claves()[0]): void {
    if (!clave || !this.conCuenta(this.t().cuentaPara.marcar)) return;
    if (!this.estudio.marcar(clave)) this.dialogo.set({ tipo: 'lleno', clave });
  }

  // -------------------------------------------------------- notas ---

  /** Cómo estaban las notas que cambia la que se escribe; «null» si no existían. */
  private readonly antes = new Map<string, { nota: Nota | null; dice: string }>();

  private dice(id: string): string {
    const nota = this.estudio.notas().find((otra) => otra.id === id);
    return nota ? JSON.stringify([nota.titulo, nota.texto, nota.pasajes]) : '';
  }

  /** Empieza una nota de lo elegido. Si es solo una parte del texto, la nota empieza citándola. */
  anotar(titulo = ''): void {
    if (!this.elegidos().length || !this.conCuenta(this.t().cuentaPara.anotar)) return;
    if (this.estudio.datos().notasNuevas === 'ninguna') {
      const t = this.t();
      this.dialogo.set({
        tipo: 'confirmar',
        titulo: t.sinNotasNuevas,
        texto: t.sinNotasNuevasTexto,
        si: t.aceptoPublicarlas,
        hacer: () => {
          this.estudio.cambiar({ notasNuevas: 'publicas' });
          this.anotar(titulo);
        },
      });
      return;
    }
    this.cerrarNota();
    const pasaje = this.pasaje();
    const parte = this.parte()?.texto;
    this.soltar();
    this.enfocados.set(pasaje.versiculos);
    const id = this.estudio.crearNota(pasaje, { titulo, texto: parte ? `> ${parte}` : '' });
    this.antes.set(id, { nota: null, dice: this.dice(id) });
    this.editando.set(id);
  }

  editarNota(id: string): void {
    if (this.editando() === id) return;
    this.cerrarNota();
    this.antes.set(id, { nota: this.estudio.notas().find((nota) => nota.id === id) ?? null, dice: this.dice(id) });
    this.editando.set(id);
  }

  /** Pasa a un tópico que ya existe los versículos y el texto de la nota que se escribe. */
  juntarNota(topico: Nota): void {
    const nota = this.estudio.notas().find(({ id }) => id === this.editando());
    if (!nota) return;
    this.antes.set(topico.id, { nota: topico, dice: this.dice(topico.id) });
    this.estudio.cambiarNota(topico.id, {
      texto: [topico.texto, nota.texto].filter((texto) => texto.trim()).join('\n\n'),
      pasajes: nota.pasajes.reduce(agregarPasaje, topico.pasajes),
    });
    this.estudio.borrarNota(nota.id);
    this.editando.set(topico.id);
  }

  /** Cierra la nota y conserva lo escrito. Una en la que no se escribió nada no se conserva. */
  cerrarNota(): void {
    const nota = this.estudio.notas().find(({ id }) => id === this.editando());
    if (nota && !nota.texto.trim() && !nota.titulo.trim()) this.estudio.borrarNota(nota.id);
    this.antes.clear();
    this.editando.set(null);
  }

  /** Cierra la nota y deja todo como estaba. Pregunta antes de perder lo que se escribió. */
  cancelarNota(): void {
    if (![...this.antes].some(([id, { dice }]) => this.dice(id) !== dice)) return this.descartarNota();
    const t = this.t();
    this.dialogo.set({
      tipo: 'confirmar',
      titulo: t.descartar,
      texto: t.descartarTexto,
      si: t.descartarSi,
      peligro: true,
      hacer: () => this.descartarNota(),
    });
  }

  private descartarNota(): void {
    for (const [id, { nota }] of this.antes) {
      if (nota) this.estudio.reponerNota(nota);
      else this.estudio.borrarNota(id);
    }
    this.antes.clear();
    this.editando.set(null);
  }

  /** Quien no está de acuerdo en publicar sus notas deja de escribirlas. */
  noPublicar(): void {
    const t = this.t();
    this.dialogo.set({
      tipo: 'confirmar',
      titulo: t.noPublicar,
      texto: t.noPublicarTexto,
      si: t.noPublicarSi,
      hacer: () => {
        this.descartarNota();
        this.estudio.cambiar({ notasNuevas: 'ninguna' });
      },
    });
  }

  /** Enseña una pestaña del panel. */
  ver(pestana: Pestana): void {
    this.panel.set('versiculo');
    this.pestana.set(pestana);
    this.mostrarPanel();
  }

  abrirPanel(panel: Panel): void {
    this.menu.set(null);
    this.panel.set(panel);
    this.mostrarPanel();
  }

  private mostrarPanel(): void {
    this.encima.set(true);
    if (!this.estudio.datos().panel) this.estudio.cambiar({ panel: true });
  }

  /** Las mismas versiones, lado a lado o una debajo de otra. */
  cambiarVista(vista: 'paralelo' | 'comparar'): void {
    if (vista === this.modo()) return;
    this.menu.set(null);
    this.globo.set(null);
    const elegidos = this.elegidos();
    const [versiculo] = elegidos;
    this.estudio.cambiar({ vista });
    this.comparados.set(this.modo() === 'comparar' && elegidos.length ? elegidos : null);
    this.soltar();
    this.colocar.set({ versiculo: this.modo() === 'comparar' ? 0 : (versiculo ?? this.estudio.datos().arriba), centro: !!versiculo });
  }

  alternarMenu(menu: Menu): void {
    this.globo.set(null);
    this.menu.update((abierto) => (abierto === menu ? null : menu));
  }

  // --------------------------------------------- copiar y compartir ---

  private textoDe({ version, desde, hasta, ...lugar }: Fragmento): string {
    const leido = this.biblioteca.leer(version, lugar);
    if (typeof leido !== 'object') return '';
    return leido.versiculos
      .slice(desde.versiculo - 1, hasta.versiculo)
      .map((marcado, i, todos) => {
        const { texto } = leerMarcado(marcado);
        return texto.slice(i ? 0 : desde.letra, i === todos.length - 1 ? hasta.letra : undefined);
      })
      .join(' ');
  }

  /** Lo elegido, con el formato que prefiere cada quien. */
  paraCopiar(formato: FormatoDeCopia): string {
    const parte = this.parte();
    const version = versionDe(parte?.fragmento.version ?? this.columnas()[0]?.id ?? this.version())!;
    const leido = this.biblioteca.leer(version.id, this.lugar());
    const versiculos = typeof leido === 'object' ? leido.versiculos : [];
    const texto = parte?.texto ?? this.elegidos().map((n) => (versiculos[n - 1] ? leerMarcado(versiculos[n - 1]).texto : '')).join(' ');
    const partes = {
      texto,
      cita: citaDe(this.pasaje(), version.idioma, formato.libroCorto),
      version: formato.versionCorta ? version.sigla : version.nombre,
    };
    return componer(formato, partes, version.idioma);
  }

  async copiar(): Promise<void> {
    await this.alPortapapeles(this.paraCopiar(this.estudio.datos().copia), {
      texto: this.t().copiado,
      boton: this.t().cambiarFormato,
      hacer: () => this.dialogo.set({ tipo: 'copia' }),
    });
  }

  async alPortapapeles(texto: string, aviso: { texto: string; boton?: string; hacer?: () => void }): Promise<void> {
    try {
      await navigator.clipboard.writeText(texto);
      this.aviso.set(aviso);
    } catch {
      this.aviso.set({ texto: this.t().noSeCopio });
    }
  }

  readonly enlace = computed(() => {
    const version = versionDe(this.parte()?.fragmento.version ?? this.version())!;
    return `${location.origin}${direccionDe(this.pasaje())}?v=${version.sigla.toLowerCase()}`;
  });

  private capasHalladas(version: string, numero: number): Capa[] {
    const halladas = this.panel() === 'buscar' ? this.halladas() : null;
    if (halladas?.version !== version || halladas.lugar !== lugarDe(this.lugar())) return [];
    return (halladas.partes[numero] ?? []).map((parte) => ({ ...parte, id: 'hallada' }));
  }
}

/** Lo que cubre un resaltado parcial dentro de uno de sus versículos. */
function capaDe({ id, color, desde, hasta }: ResaltadoParcial, numero: number, largo: number): Capa[] {
  if (numero < desde.versiculo || numero > hasta.versiculo) return [];
  return [{ id, color, desde: numero === desde.versiculo ? desde.letra : 0, hasta: numero === hasta.versiculo ? hasta.letra : largo }];
}
