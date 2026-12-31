import { ChangeDetectionStrategy, Component, ElementRef, afterRenderEffect, computed, inject, linkedSignal, signal, viewChild } from '@angular/core';
import { Idioma } from '../../plataforma/idioma';
import { CUENTA_INICIAL, Estudio } from '../estudio';
import { Lectura } from '../lectura';
import { ParteDeCopia, FormatoDeCopia } from '../modelo/copiar';
import { citaDe, deClave } from '../modelo/libros';
import { ESPACIO_MAXIMO, LEGIBLES, VersionPropia, reconocer } from '../modelo/versiones';
import { TEXTOS } from '../textos';
import { enMegas } from './menu-version';
import { Trazo } from './trazo';

/** El formato para copiar: qué lleva y en qué orden, con un ejemplo que cambia al momento. */
@Component({
  selector: 'app-formato-copia',
  imports: [Trazo],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <p class="tenue">{{ t().formatoAyuda }}</p>
    <ol #lista class="ordenar">
      @for (parte of formato().orden; track parte) {
        <li [class.arrastrada]="llevada() === parte">
          <span class="asa" [title]="t().arrastrar" (pointerdown)="tomar(parte, $event)"><app-trazo n="mover" /></span>
          <label><input type="checkbox" [checked]="formato()[parte]" (change)="alternar(parte)"><span>{{ t().partes[parte] }}</span></label>
          @if (parte !== 'texto') {
            @let corto = parte === 'cita' ? 'libroCorto' : 'versionCorta';
            <button type="button" class="enlace-chico" (click)="alternar(corto)">{{ formato()[corto] ? t().abreviado : t().sinAbreviar }}</button>
          }
          <span class="flechas">
            <button type="button" [disabled]="$first" [title]="t().subir" [attr.aria-label]="t().subirParte(t().partes[parte])" (click)="mover($index, -1)"><app-trazo n="arriba" /></button>
            <button type="button" [disabled]="$last" [title]="t().bajar" [attr.aria-label]="t().bajarParte(t().partes[parte])" (click)="mover($index, 1)"><app-trazo n="abajo" /></button>
          </span>
        </li>
      }
    </ol>
    <figure><figcaption>{{ t().asiSeCopia }}</figcaption><blockquote>{{ ejemplo() || t().nadaQueCopiar }}</blockquote></figure>
  `,
})
export class FormatoCopia {
  private readonly l = inject(Lectura);
  private readonly estudio = inject(Estudio);
  protected readonly t = inject(Idioma).textos(TEXTOS);

  protected readonly formato = computed(() => this.estudio.datos().copia);
  protected readonly llevada = signal<ParteDeCopia | null>(null);
  private readonly lista = viewChild.required<ElementRef<HTMLElement>>('lista');
  protected readonly ejemplo = computed(() => {
    const elegidos = this.l.elegidos().length;
    const texto = this.l.paraCopiar(this.formato());
    return elegidos ? texto : this.t().ejemploDeCopia(this.formato());
  });

  private cambiar(cambio: Partial<FormatoDeCopia>): void {
    this.estudio.cambiar({ copia: { ...this.formato(), ...cambio } });
  }

  protected alternar(opcion: ParteDeCopia | 'libroCorto' | 'versionCorta'): void {
    this.cambiar({ [opcion]: !this.formato()[opcion] });
  }

  protected mover(i: number, hacia: 1 | -1): void {
    const orden = [...this.formato().orden];
    [orden[i], orden[i + hacia]] = [orden[i + hacia], orden[i]];
    this.cambiar({ orden });
  }

  /** Se arrastra con el ratón o con el dedo; el renglón cambia de lugar al pasar sobre otro. */
  protected tomar(parte: ParteDeCopia, evento: PointerEvent): void {
    evento.preventDefault();
    this.llevada.set(parte);
    const seguir = ({ clientY }: PointerEvent) => {
      const renglones = [...this.lista().nativeElement.children].map((li) => li.getBoundingClientRect());
      const debajo = renglones.findIndex(({ bottom }) => clientY < bottom);
      this.poner(parte, debajo < 0 ? renglones.length - 1 : debajo);
    };
    const soltar = () => {
      this.llevada.set(null);
      document.removeEventListener('pointermove', seguir);
      document.removeEventListener('pointerup', soltar);
      document.removeEventListener('pointercancel', soltar);
    };
    // En el documento, porque el renglón se mueve de lugar mientras se arrastra.
    document.addEventListener('pointermove', seguir);
    document.addEventListener('pointerup', soltar);
    document.addEventListener('pointercancel', soltar);
  }

  private poner(parte: ParteDeCopia, lugar: number): void {
    if (this.formato().orden[lugar] === parte) return;
    const orden = this.formato().orden.filter((otra) => otra !== parte);
    orden.splice(lugar, 0, parte);
    this.cambiar({ orden });
  }
}

/** Cargar una versión de e-Sword: declarar la licencia, elegir el archivo y confirmar cuál es. */
@Component({
  selector: 'app-cargar-version',
  imports: [Trazo],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <label class="aceptar"><input type="checkbox" [checked]="declara()" (change)="declara.set(!declara())"><span>{{ t().declaroLicencia }}</span></label>

    @if (propuesta(); as version) {
      <div class="reconocida">
        <p><b>{{ t().parece(version.nombre) }}@if (version.strong) { {{ t().yTieneStrong(version.sigla) }}}</b></p>
        <p class="tenue">{{ version.archivo }}, {{ megas(version.bytes) }}</p>
        <div class="dos">
          <label class="campo"><span>{{ t().siglas }}</span><input #sigla type="text" maxlength="12" [value]="version.sigla" (input)="corregir({ sigla: sigla.value })"></label>
          <label class="campo"><span>{{ t().idiomaDelTexto }}</span>
            <select #lengua (change)="corregir({ idioma: lengua.value === 'es' ? 'es' : 'en' })">
              <option value="es" [selected]="version.idioma === 'es'">{{ t().idiomas.es }}</option>
              <option value="en" [selected]="version.idioma === 'en'">{{ t().idiomas.en }}</option>
            </select></label>
        </div>
        <label class="campo"><span>{{ t().nombreCompleto }}</span><input #nombre type="text" maxlength="80" [value]="version.nombre" (input)="corregir({ nombre: nombre.value })"></label>
        <label class="interruptor"><span>{{ t().tieneStrong }}</span><input type="checkbox" role="switch" [checked]="version.strong" (change)="corregir({ strong: !version.strong })"></label>
      </div>
    } @else {
      <label class="soltar" [class.apagado]="!declara()" (dragover)="$event.preventDefault()" (drop)="$event.preventDefault(); revisar($event.dataTransfer?.files?.[0])">
        <app-trazo n="archivo" />
        <b>{{ t().eligeArchivo }}</b>
        <small>{{ t().formatosDeArchivo(megas(libre())) }}</small>
        <input #archivo type="file" accept=".bblx,.bbli" [disabled]="!declara()" (change)="revisar(archivo.files?.[0])">
      </label>
    }
    @if (problema()) { <p class="problema" role="alert">{{ problema() }}</p> }

    <footer>
      <button type="button" class="boton chico" (click)="l.dialogo.set(null)">{{ t().cancelar }}</button>
      <button type="button" class="boton principal chico" [disabled]="!propuesta()?.sigla?.trim()" (click)="guardar()">{{ t().guardar }}</button>
    </footer>
  `,
})
export class CargarVersion {
  protected readonly l = inject(Lectura);
  private readonly estudio = inject(Estudio);
  private readonly idioma = inject(Idioma).actual;
  protected readonly t = inject(Idioma).textos(TEXTOS);
  protected readonly megas = enMegas;

  protected readonly declara = signal(false);
  protected readonly propuesta = signal<VersionPropia | null>(null);
  protected readonly problema = signal('');
  protected readonly libre = computed(() => ESPACIO_MAXIMO - this.estudio.datos().propias.reduce((suma, { bytes }) => suma + bytes, 0));

  /** Los archivos de e-Sword son bases de datos SQLite, y todas empiezan igual. */
  protected async revisar(archivo: File | undefined): Promise<void> {
    if (!archivo || !this.declara()) return;
    const t = this.t();
    const inicio = await archivo.slice(0, 15).text().catch(() => '');
    if (!/\.(bblx|bbli)$/i.test(archivo.name)) this.problema.set(t.noEsDeEsword(archivo.name));
    else if (inicio !== 'SQLite format 3') this.problema.set(t.archivoDanado(archivo.name));
    else this.proponer(archivo.name, archivo.size);
  }

  private proponer(archivo: string, bytes: number): void {
    const t = this.t();
    const repetida = this.estudio.datos().propias.find((propia) => propia.archivo === archivo && propia.bytes === bytes);
    if (repetida) return this.problema.set(t.yaLaTienes(repetida.sigla));
    if (bytes > this.libre()) return this.problema.set(t.noCabe(enMegas(bytes), enMegas(this.libre())));
    this.problema.set('');
    this.propuesta.set({ ...reconocer(archivo, this.idioma()), id: `propia-${Date.now()}`, archivo, bytes, declarada: new Date().toISOString() });
  }

  protected corregir(cambio: Partial<VersionPropia>): void {
    this.propuesta.update((version) => version && { ...version, ...cambio });
  }

  protected guardar(): void {
    const version = this.propuesta()!;
    this.estudio.cambiar(({ propias }) => ({ propias: [...propias, version] }));
    this.l.dialogo.set(null);
    this.l.aviso.set({ texto: this.t().versionGuardada(version.sigla) });
  }
}

/** Entrar, crear una cuenta y administrarla. Sin servidor, la contraseña no se comprueba, no se guarda ni se envía. */
@Component({
  selector: 'app-cuenta',
  imports: [Trazo],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (estudio.datos().cuenta; as cuenta) {
      <label class="campo"><span>{{ t().comoFirmas }}</span>
        <input #nombre type="text" maxlength="40" [value]="cuenta.nombre" [placeholder]="t().anonimo" (input)="estudio.cambiar({ cuenta: { correo: cuenta.correo, nombre: nombre.value } })">
        <small>{{ t().comoFirmasAyuda }}</small></label>
      <label class="campo"><span>{{ t().notasNuevas }}</span>
        <select #nuevas (change)="ponNotasNuevas(nuevas.value)">
          @for (modo of MODOS_DE_NOTAS; track modo) { <option [value]="modo" [selected]="modo === estudio.datos().notasNuevas">{{ t().notasNuevasSon[modo] }}</option> }
        </select>
        <small>{{ t().notasNuevasAyuda[estudio.datos().notasNuevas] }}</small></label>
      <p><b>{{ t().correo }}</b> {{ cuenta.correo }}</p>
      <p class="tenue">{{ t().queSeGuarda }}</p>
      <div class="botones">
        <button type="button" class="boton borde chico" [disabled]="!estudio.notas().length" (click)="descargar()">{{ t().descargarNotas }}</button>
        <button type="button" class="boton borde chico" (click)="salir()">{{ t().salir }}</button>
        <button type="button" class="boton chico peligro" (click)="borrar()">{{ t().borrarCuenta }}</button>
      </div>
    } @else {
      @if (motivo()) { <p><b>{{ motivo() }}</b></p> }
      <p class="tenue">{{ t().sinCuentaPuedes }}</p>
      <button type="button" class="boton principal ancho-completo con-google" [disabled]="creando() && !acepta()" (click)="entrar()"><app-trazo n="google" />{{ t().conGoogle }}</button>
      <p class="o-bien"><span>{{ t().oConTuCorreo }}</span></p>
      <div class="pestanas" role="tablist">
        <button type="button" role="tab" [attr.aria-selected]="!creando()" (click)="creando.set(false)">{{ t().entrar }}</button>
        <button type="button" role="tab" [attr.aria-selected]="creando()" (click)="creando.set(true)">{{ t().crearCuenta }}</button>
      </div>
      <form class="formulario" (submit)="$event.preventDefault(); entrar(correo.value)">
        <label class="campo"><span>{{ t().correo }}</span><input #correo type="email" autocomplete="username" required></label>
        <label class="campo"><span>{{ t().contrasena }}</span><input type="password" [autocomplete]="creando() ? 'new-password' : 'current-password'" required>
          @if (!creando()) { <small>{{ t().olvideContrasena }}</small> }</label>
        @if (creando()) {
          <label class="aceptar"><input type="checkbox" [checked]="acepta()" (change)="acepta.set(!acepta())"><span>{{ t().aceptoTerminos }} <button type="button" class="enlace-chico" (click)="l.dialogo.set({ tipo: 'terminos' })">{{ t().leerlos }}</button></span></label>
        }
        <button type="submit" class="boton borde chico ancho-completo" [disabled]="creando() && !acepta()">{{ creando() ? t().crearCuenta : t().entrar }}</button>
      </form>
    }
  `,
})
export class Cuenta {
  protected readonly l = inject(Lectura);
  protected readonly estudio = inject(Estudio);
  protected readonly t = inject(Idioma).textos(TEXTOS);
  private readonly idioma = inject(Idioma).actual;

  protected readonly creando = signal(false);
  protected readonly acepta = signal(false);
  protected readonly motivo = computed(() => {
    const dialogo = this.l.dialogo();
    return dialogo?.tipo === 'cuenta' ? dialogo.motivo : undefined;
  });

  protected entrar(correo = CUENTA_INICIAL.correo): void {
    this.estudio.cambiar({ cuenta: { nombre: '', correo } });
    this.l.dialogo.set(null);
  }

  protected readonly MODOS_DE_NOTAS = ['publicas', 'ninguna', 'privadas'] as const;

  protected ponNotasNuevas(elegido: string): void {
    const notasNuevas = this.MODOS_DE_NOTAS.find((modo) => modo === elegido);
    if (notasNuevas) this.estudio.cambiar({ notasNuevas });
  }

  protected salir(): void {
    this.l.cerrarNota();
    this.estudio.cambiar({ cuenta: null });
    this.l.dialogo.set(null);
    this.l.aviso.set({ texto: this.t().saliste });
  }

  protected descargar(): void {
    const texto = this.estudio
      .notas()
      .map((nota) => {
        const citas = nota.pasajes.map((pasaje) => citaDe(pasaje, this.idioma())).join('; ');
        return `# ${nota.titulo || citas}\n\n${nota.titulo ? `${citas}\n\n` : ''}${nota.texto}\n`;
      })
      .join('\n---\n\n');
    const direccion = URL.createObjectURL(new Blob([texto], { type: 'text/markdown' }));
    const enlace = Object.assign(document.createElement('a'), { href: direccion, download: `${this.t().misNotas}.md` });
    enlace.click();
    setTimeout(() => URL.revokeObjectURL(direccion), 1000);
  }

  protected borrar(): void {
    this.l.dialogo.set({
      tipo: 'confirmar',
      titulo: this.t().borrarCuenta,
      texto: this.t().borrarCuentaTexto,
      si: this.t().borrarCuenta,
      peligro: true,
      hacer: () => {
        this.l.cerrarNota();
        this.estudio.borrarCuenta();
      },
    });
  }
}

/** Los marcadores en desuso: quitarlos todos, ninguno o uno por uno. */
@Component({
  selector: 'app-limpiar',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <p>{{ t().limpiarTexto(enDesuso().length) }}</p>
    @if (revisando()) {
      <div class="por-revisar">
        @for (marcador of enDesuso(); track marcador.clave) {
          <label><input type="checkbox" [checked]="elegidos().includes(marcador.clave)" (change)="alternar(marcador.clave)"><span>{{ marcador.cita }}</span></label>
        }
      </div>
    }
    <footer>
      <button type="button" class="boton chico" (click)="cerrar()">{{ t().conservarTodos }}</button>
      @if (!revisando()) { <button type="button" class="boton borde chico" (click)="revisando.set(true)">{{ t().unoPorUno }}</button> }
      <button type="button" class="boton principal chico" [disabled]="!elegidos().length" (click)="quitar()">{{ revisando() ? t().quitarElegidos(elegidos().length) : t().quitarTodos }}</button>
    </footer>
  `,
})
export class Limpiar {
  private readonly l = inject(Lectura);
  private readonly estudio = inject(Estudio);
  private readonly idioma = inject(Idioma).actual;
  protected readonly t = inject(Idioma).textos(TEXTOS);

  protected readonly revisando = signal(false);
  protected readonly enDesuso = computed(() =>
    this.estudio.marcadores().filter(({ enDesuso }) => enDesuso).map(({ clave }) => ({ clave, cita: citaDe(deClave(clave), this.idioma()) })),
  );
  protected readonly elegidos = linkedSignal(() => this.enDesuso().map(({ clave }) => clave));

  protected alternar(clave: string): void {
    this.elegidos.update((claves) => (claves.includes(clave) ? claves.filter((otra) => otra !== clave) : [...claves, clave]));
  }

  protected quitar(): void {
    this.estudio.quitarMarcadores(this.elegidos());
    this.cerrar();
  }

  protected cerrar(): void {
    this.estudio.yaSePregunto();
    this.l.dialogo.set(null);
  }
}

/** De quién son los textos y los datos, que piden que se diga. */
const CREDITOS = [
  ...LEGIBLES.flatMap(({ nombre, licencia, credito }) => (credito ? [{ que: { es: nombre, en: nombre }, licencia, ...credito }] : [])),
  {
    que: { es: 'Referencias entre versículos', en: 'Cross-references' },
    nombre: 'OpenBible.info',
    direccion: 'https://www.openbible.info/labs/cross-references/',
    licencia: { es: 'CC BY', en: 'CC BY' },
  },
  {
    que: { es: 'Diccionario de Strong', en: 'Strong’s dictionary' },
    nombre: 'Open Scriptures',
    direccion: 'https://github.com/openscriptures/strongs',
    licencia: { es: 'CC BY-SA. Se tradujeron al español algunas definiciones', en: 'CC BY-SA. Some definitions were translated into Spanish' },
  },
];

/** Todos los cuadros que piden atención sobre la lectura. */
@Component({
  selector: 'app-dialogos',
  imports: [CargarVersion, Cuenta, FormatoCopia, Limpiar, Trazo],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (l.dialogo(); as dialogo) {
      <dialog #cuadro (cancel)="$event.preventDefault(); cerrar()" (mousedown)="$event.target === cuadro && cerrar()" [attr.aria-label]="titulo()">
        <div class="cuadro" tabindex="-1" autofocus>
          <header>
            <h2>{{ titulo() }}</h2>
            <button type="button" class="ud-boton" [title]="t().cerrar" [attr.aria-label]="t().cerrar" (click)="cerrar()"><app-trazo n="cerrar" /></button>
          </header>
          @switch (dialogo.tipo) {
            @case ('copia') {
              <app-formato-copia />
              <footer>
                @if (l.elegidos().length) { <button type="button" class="boton principal chico" (click)="copiar()"><app-trazo n="copiar" />{{ t().copiar }}</button> }
                @else { <button type="button" class="boton principal chico" (click)="cerrar()">{{ t().listo }}</button> }
              </footer>
            }
            @case ('compartir') {
              <p class="tenue">{{ t().compartirAyuda }}</p>
              <label class="campo"><span>{{ l.cita() }}</span><input #enlace type="text" readonly [value]="l.enlace()" (focus)="enlace.select()"></label>
              <footer>
                @if (puedeCompartir) { <button type="button" class="boton borde chico" (click)="compartir()">{{ t().compartirCon }}</button> }
                <button type="button" class="boton principal chico" (click)="copiarEnlace()"><app-trazo n="enlace" />{{ t().copiarEnlace }}</button>
              </footer>
            }
            @case ('terminos') {
              @for (clausula of t().clausulas; track clausula.titulo) { <section><h3>{{ clausula.titulo }}</h3><p>{{ clausula.texto }}</p></section> }
              <section>
                <h3>{{ t().creditos }}</h3>
                <ul class="creditos">
                  @for (credito of creditos; track credito.direccion) {
                    <li>{{ credito.que[idioma()] }}: <a [href]="credito.direccion" target="_blank" rel="noopener">{{ credito.nombre }}</a>, {{ credito.licencia[idioma()] }}.</li>
                  }
                </ul>
              </section>
            }
            @case ('cuenta') { <app-cuenta /> }
            @case ('cargar') { <app-cargar-version /> }
            @case ('limpiar') { <app-limpiar /> }
            @case ('lleno') {
              <p>{{ t().llenoTexto(cita(dialogo.clave)) }}</p>
              <div class="fichas">
                @for (marcador of estudio.marcadores(); track marcador.clave) {
                  <button type="button" class="ficha" (click)="reemplazar(marcador.clave, dialogo.clave)">{{ cita(marcador.clave) }}@if (marcador.enDesuso) { <small>{{ t().enDesuso }}</small> }</button>
                }
              </div>
            }
            @case ('confirmar') {
              <p>{{ dialogo.texto }}</p>
              <footer>
                <button type="button" class="boton chico" (click)="cerrar()">{{ t().cancelar }}</button>
                <button type="button" class="boton chico" [class.principal]="!dialogo.peligro" [class.borde]="dialogo.peligro" [class.peligro]="dialogo.peligro" (click)="confirmar(dialogo.hacer)">{{ dialogo.si }}</button>
              </footer>
            }
          }
        </div>
      </dialog>
    }
  `,
})
export class Dialogos {
  protected readonly l = inject(Lectura);
  protected readonly estudio = inject(Estudio);
  protected readonly t = inject(Idioma).textos(TEXTOS);
  protected readonly idioma = inject(Idioma).actual;
  private readonly cuadro = viewChild<ElementRef<HTMLDialogElement>>('cuadro');

  protected readonly creditos = CREDITOS;
  protected readonly puedeCompartir = !!navigator.share;

  protected readonly titulo = computed(() => {
    const dialogo = this.l.dialogo();
    const t = this.t();
    if (!dialogo) return '';
    if (dialogo.tipo === 'confirmar') return dialogo.titulo;
    if (dialogo.tipo === 'cuenta') return this.estudio.datos().cuenta ? t.tuCuenta : t.entrar;
    return { copia: t.formatoParaCopiar, compartir: t.compartir, terminos: t.terminos, cargar: t.cargarVersion, limpiar: t.limpiarTitulo, lleno: t.llenoTitulo }[dialogo.tipo];
  });

  constructor() {
    afterRenderEffect(() => {
      const cuadro = this.cuadro()?.nativeElement;
      if (cuadro && !cuadro.open) cuadro.showModal();
    });
  }

  protected cita(clave: string): string {
    return citaDe(deClave(clave), this.idioma());
  }

  protected cerrar(): void {
    if (this.l.dialogo()?.tipo === 'limpiar') this.estudio.yaSePregunto();
    this.l.dialogo.set(null);
  }

  protected confirmar(hacer: () => void): void {
    this.l.dialogo.set(null);
    hacer();
  }

  protected copiar(): void {
    this.cerrar();
    void this.l.copiar();
  }

  protected copiarEnlace(): void {
    this.cerrar();
    void this.l.alPortapapeles(this.l.enlace(), { texto: this.t().enlaceCopiado });
  }

  protected compartir(): void {
    // Cerrar la ventana del dispositivo sin elegir a nadie no es un error.
    navigator.share({ title: this.l.cita(), url: this.l.enlace() }).catch(() => undefined);
  }

  protected reemplazar(viejo: string, nuevo: string): void {
    this.estudio.quitarMarcadores([viejo]);
    this.estudio.marcar(nuevo);
    this.l.dialogo.set(null);
  }
}
