import { CanActivateFn, Routes, UrlMatcher } from '@angular/router';
import { Inicio } from './inicio/inicio';
import { NoEncontrada } from './inicio/no-encontrada';

const CARPETAS = ['doctrinal', 'tree', 'timeline', 'bible-books', 'inspiration'];

/** Las demás herramientas no son parte de esta aplicación: su dirección termina en «/». */
const otraHerramienta: CanActivateFn = (_, { url }) => {
  const [, carpeta, resto] = /^\/([^/?#]+)(.*)$/.exec(url) ?? [];
  if (CARPETAS.includes(carpeta) && !resto.startsWith('/')) {
    location.replace(`/${carpeta}/${resto}`);
    return false;
  }
  return true;
};

/** «/bible», «/bible/john/3» y «/bible/john/3/16-18» son la misma página: al cambiar de pasaje no se vuelve a crear. */
const pasajeDeLaBiblia: UrlMatcher = (partes) =>
  partes[0]?.path === 'bible' && partes.length <= 4 ? { consumed: partes } : null;

// Los títulos son claves de plataforma/paginas.ts.
export const rutas: Routes = [
  { path: '', pathMatch: 'full', component: Inicio },
  {
    matcher: pasajeDeLaBiblia,
    title: 'biblia',
    loadComponent: () => import('./biblia/biblia').then((m) => m.Biblia),
  },
  {
    path: 'resources',
    title: 'recursos',
    loadComponent: () => import('./recursos/recursos').then((m) => m.Recursos),
  },
  {
    path: 'review',
    title: 'revision',
    loadComponent: () => import('./revision/revision').then((m) => m.Revision),
    children: [
      {
        path: '',
        pathMatch: 'full',
        loadComponent: () => import('./revision/propuestas/por-revisar').then((m) => m.PorRevisar),
      },
      {
        path: 'documents',
        loadComponent: () => import('./revision/documentos/documentos').then((m) => m.Documentos),
      },
      {
        path: 'translations',
        loadComponent: () => import('./revision/traducciones/traducciones').then((m) => m.Traducciones),
      },
      {
        path: 'notes',
        loadComponent: () => import('./revision/notas/notas').then((m) => m.NotasReportadas),
      },
      {
        path: 'topics',
        loadComponent: () => import('./revision/temas/temas').then((m) => m.TemasSugeridos),
      },
    ],
  },
  {
    path: '**',
    title: 'no-encontrada',
    canActivate: [otraHerramienta],
    component: NoEncontrada,
  },
];
