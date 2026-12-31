const es = {
  porRevisar: (n: number) => (n ? `${n} por revisar` : 'Nada por revisar'),
  publicadas: (n: number) => (n === 1 ? '1 publicada bajo revisión' : `${n} publicadas bajo revisión`),
  publicada: 'Publicada bajo revisión',
  corregida: 'Corregida',
  anonimo: 'Anónimo',
  otrosCambios: (n: number) => (n === 1 ? 'y 1 cambio más' : `y ${n} cambios más`),
  directo: { arbol: 'Editar el árbol directamente', tiempo: 'Editar la línea del tiempo directamente' },

  eventos: 'Eventos que se podrían vincular',
  paraQueEventos: 'Estas preguntas del árbol, o sus documentos, mencionan un evento de la línea del tiempo.',
  vincular: 'Vincular',
  descartar: 'Descartar',

  historial: 'Historial',
  sinHistorial: 'Todavía no se ha decidido nada.',
  acciones: {
    aprobar: 'Aprobada',
    publicar: 'Publicada bajo revisión',
    rechazar: 'Rechazada',
    retirar: 'Retirada',
    reabrir: 'De nuevo por revisar',
    deshacer: 'Deshecha',
    rehacer: 'Aprobada de nuevo',
    corregir: 'Corregida',
    directa: 'Guardado directamente',
  } as Record<string, string>,
  entreComillas: (titulo: string) => `«${titulo}»`,
  propuestaDe: (nombre: string) => `Propuesta de ${nombre}`,
  sinPropuesta: 'Cambio de quien revisa',
  verCambios: 'Ver los cambios',
  hacer: { deshacer: 'Deshacer', rehacer: 'Volver a aprobar', reabrir: 'Volver a revisar' },
  dependen: (titulos: string) =>
    `Después se aprobó otro cambio sobre lo mismo: ${titulos}. Si deshaces este, revisa cómo queda.`,
  deshacerIgual: 'Deshacer de todos modos',
  cancelar: 'Cancelar',
};

const en: typeof es = {
  porRevisar: (n) => (n ? `${n} to review` : 'Nothing to review'),
  publicadas: (n) => `${n} published under review`,
  publicada: 'Published under review',
  corregida: 'Corrected',
  anonimo: 'Anonymous',
  otrosCambios: (n) => (n === 1 ? 'and 1 more change' : `and ${n} more changes`),
  directo: { arbol: 'Edit the tree directly', tiempo: 'Edit the timeline directly' },

  eventos: 'Events that could be linked',
  paraQueEventos: 'These questions of the tree, or their documents, mention an event of the timeline.',
  vincular: 'Link',
  descartar: 'Dismiss',

  historial: 'History',
  sinHistorial: 'Nothing has been decided yet.',
  acciones: {
    aprobar: 'Approved',
    publicar: 'Published under review',
    rechazar: 'Rejected',
    retirar: 'Withdrawn',
    reabrir: 'Back to review',
    deshacer: 'Undone',
    rehacer: 'Approved again',
    corregir: 'Corrected',
    directa: 'Saved directly',
  },
  entreComillas: (titulo) => `“${titulo}”`,
  propuestaDe: (nombre) => `Proposal by ${nombre}`,
  sinPropuesta: 'Change by the reviewer',
  verCambios: 'See the changes',
  hacer: { deshacer: 'Undo', rehacer: 'Approve again', reabrir: 'Review again' },
  dependen: (titulos) =>
    `Another change to the same content was approved later: ${titulos}. If you undo this one, check how that one looks.`,
  deshacerIgual: 'Undo anyway',
  cancelar: 'Cancel',
};

export const TEXTOS = { es, en };
