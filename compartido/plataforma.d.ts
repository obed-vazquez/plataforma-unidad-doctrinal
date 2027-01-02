/** Lo que `plataforma.js` y `menu.js` ponen a disposición de las herramientas hechas en Angular. */
type TemaPlataforma = 'oscuro' | 'claro';
type IdiomaPlataforma = 'es' | 'en';

type IdHerramienta =
  | 'inicio'
  | 'docs'
  | 'arbol'
  | 'tiempo'
  | 'biblia'
  | 'libros'
  | 'recursos'
  | 'inspiracion'
  | 'revision';

interface HerramientaPlataforma {
  id: IdHerramienta;
  nombre: Record<IdiomaPlataforma, string>;
  corto: Record<IdiomaPlataforma, string>;
}

/** Un texto que puede venir en los dos idiomas (propuestas.js). */
type TextoPropuesta = string | Record<IdiomaPlataforma, string>;

interface CampoPropuesta {
  campo: string;
  antes: TextoPropuesta;
  despues: TextoPropuesta;
}

interface CambioPropuesta {
  tipo: 'agregado' | 'cambiado' | 'quitado';
  que: 'evento' | 'era' | 'categoria' | 'guia' | 'linea' | 'postura' | 'pregunta' | 'respuesta' | 'union';
  titulo: TextoPropuesta;
  /** A qué se refiere, para llevar la vista ahí. */
  nodo: string;
  campos: CampoPropuesta[];
}

/** Lo que cambia, para aplicarlo (`cambios`, en el formato de su herramienta) y para leerlo. */
interface ContenidoPropuesta<C = unknown> {
  cambios: C;
  resumen: CambioPropuesta[];
}

type EstadoPropuesta = 'espera' | 'publicada' | 'aprobada' | 'rechazada' | 'retirada' | 'deshecha';

interface Propuesta<C = unknown> extends ContenidoPropuesta<C> {
  id: string;
  herramienta: 'arbol' | 'tiempo';
  nombre: string;
  comentario: TextoPropuesta;
  idioma: IdiomaPlataforma;
  fecha: string;
  estado: EstadoPropuesta;
  decidida?: string;
  original?: ContenidoPropuesta<C>;
  mia?: boolean;
  directa?: boolean;
}

/** Lo que cada herramienta pone para que su contenido se pueda proponer y revisar (propuestas-vista.js). */
interface HerramientaConPropuestas<C = unknown> {
  herramienta: 'arbol' | 'tiempo';
  borrador(): ContenidoPropuesta<C> | null;
  vaciar(): void;
  ponBorrador(propuesta: Propuesta<C>): void;
  quitar?(cambio: CambioPropuesta): void;
  editando(): boolean;
  pista(): string;
  acciones?(): { id: string; texto: string; icono: 'mas' | 'ajustes'; cuenta?: number; hacer(): void }[];
  /** Los criterios con que se cambia y se revisa. */
  criterios?: { texto(): string; abrir(): void };
  /** Un cambio que solo hace quien revisa. */
  reservado?(cambio: CambioPropuesta): boolean;
  mostrar(propuesta: Propuesta<C> | null, vista?: 'propuesta' | 'hoy'): void;
  irA(cambio: CambioPropuesta, vista: 'propuesta' | 'hoy'): void;
  actual(cambio: CambioPropuesta, campo: string, idioma: IdiomaPlataforma): string | null | undefined;
  sinCampos(propuesta: Propuesta<C>, quitados: { cambio: CambioPropuesta; campo: string }[]): ContenidoPropuesta<C>;
  alAbrirPanel?(abierto: boolean): void;
}

interface PropuestasPlataforma {
  lista(herramienta?: string): Propuesta[];
  una(id: string): Propuesta | null;
  capas(herramienta: string): { oficiales: Propuesta[]; marcadas: Propuesta[] };
  enEspera(herramienta?: string): Propuesta[];
  historial(): { id: string; accion: string; fecha: string }[];
  /** Un cambio de quien revisa: es oficial al guardarlo. */
  guardarDirecto(cambio: ContenidoPropuesta & { herramienta: 'arbol' | 'tiempo' }): Propuesta | null;
  decidir(id: string, accion: string, corregida?: ContenidoPropuesta): boolean;
  dependientes(id: string): Propuesta[];
  revisando(): boolean;
  ponRevision(si: boolean): void;
  alCambiar(aviso: () => void): void;
  /** Solo donde se carga propuestas-vista.js. */
  montar<C>(herramienta: HerramientaConPropuestas<C>): {
    refrescar(): void;
    abrirEnvio(nodo?: string): void;
    /** El panel para comparar algo publicado bajo revisión con lo oficial, a partir del cambio de `nodo`. */
    abrirPublicada(id: string, nodo?: string): void;
    cerrar(): void;
  };
  tapado(): { derecha: number; abajo: number };
  /** Partes iguales, quitadas y agregadas de un texto, palabra por palabra. */
  comparar(antes: string, despues: string): { tipo: 'igual' | 'quitado' | 'agregado'; palabras: string[] }[];
  htmlDeResumen(resumen: CambioPropuesta[]): string;
  rotuloDeTipo(cambio: CambioPropuesta): string;
}

interface Window {
  UnidadDoctrinal: {
    propuestas: PropuestasPlataforma;
    /** El botón de regresar cierra primero lo que está abierto (atras.js). */
    atras: {
      usar(): () => void;
      hay(abiertas: (() => void)[]): void;
      poner(direccion: string): void;
      alAbrir(abrir: () => Promise<unknown>): Promise<void>;
      limpiar(): void;
    };
    publicada: boolean;
    direcciones: Record<IdHerramienta, string>;
    /** Las del menú, en su orden. */
    herramientas: HerramientaPlataforma[];
    tema(): TemaPlataforma;
    ponTema(tema: TemaPlataforma): void;
    alternarTema(): void;
    alCambiarTema(aviso: (tema: TemaPlataforma) => void): void;
    idioma(): IdiomaPlataforma;
    ponIdioma(idioma: IdiomaPlataforma): void;
    alternarIdioma(): void;
    alCambiarIdioma(aviso: (idioma: IdiomaPlataforma) => void): void;
    fuentesListas(): Promise<void>;
  };
}
