import { Injectable, inject } from '@angular/core';
import { Router } from '@angular/router';

/** Las páginas que son parte de esta aplicación; las demás se abren como cualquier enlace. */
const RUTAS: Partial<Record<IdHerramienta, string>> = {
  inicio: '/',
  biblia: '/bible',
  recursos: '/resources',
  revision: '/review',
};

@Injectable({ providedIn: 'root' })
export class Navegacion {
  private readonly router = inject(Router);

  /** Abre la página sin recargar. Devuelve «false» si no es de esta aplicación. */
  abrir(id: IdHerramienta): boolean {
    const ruta = RUTAS[id];
    if (!ruta) return false;
    this.router.navigateByUrl(ruta);
    return true;
  }
}
