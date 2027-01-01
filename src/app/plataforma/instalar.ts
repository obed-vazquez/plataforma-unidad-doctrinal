import { Injectable, signal } from '@angular/core';

/** Lo que Chrome y Edge dan para abrir su ventana de instalar; no está en los tipos de TypeScript. */
interface AvisoDeInstalar extends Event {
  prompt(): Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

const aviso = signal<AvisoDeInstalar | null>(null);

// Llega una sola vez y antes de que se abra la página que lo usa.
addEventListener('beforeinstallprompt', (evento) => {
  evento.preventDefault();
  aviso.set(evento as AvisoDeInstalar);
});
addEventListener('appinstalled', () => instalada.set(true));

const instalada = signal(matchMedia('(display-mode: standalone)').matches);
/** En un iPhone o un iPad solo se puede desde el menú del navegador. El iPad dice que es una Mac. */
const esDeApple = /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);

/** Instalar la plataforma como una aplicación, donde el navegador lo permite. */
@Injectable({ providedIn: 'root' })
export class Instalar {
  /** «boton»: el navegador la instala. «a-mano»: hay que decir cómo. «null»: ya está, o no se puede. */
  readonly como = (): 'boton' | 'a-mano' | null => (instalada() ? null : aviso() ? 'boton' : esDeApple ? 'a-mano' : null);

  async pedir(): Promise<void> {
    const pedido = aviso();
    // Cada aviso sirve una vez; si se cancela, el navegador manda otro.
    aviso.set(null);
    await pedido?.prompt();
  }
}

/** Guarda lo que se va abriendo, para seguir leyéndolo sin conexión. */
export function guardarParaSinConexion(): void {
  void navigator.serviceWorker?.register('/sin-conexion.js').catch((error) => console.warn(error));
}
