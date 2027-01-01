const es = {
  titulo: 'Notas reportadas',
  ayuda:
    'Son notas públicas de la Biblia que alguien reportó. Quien las reportó ya no las ve; los demás las siguen viendo hasta que se quiten.',
  reportes: (n: number) => (n === 1 ? 'La reportó una persona' : `La reportaron ${n} personas`),
  sinReportes: 'Ya nadie la tiene reportada',
  anonimo: 'Anónimo',
  haceDias: (n: number) => (n === 1 ? 'Hace un día' : `Hace ${n} días`),
  votos: (n: number) => (n === 1 ? 'Un voto' : `${n} votos`),
  quitar: 'Quitar la nota',
  dejar: 'Dejarla publicada',
  cambiar: 'Cambiar',
  hecho: { quitada: 'Se quitó: ya nadie la ve', publicada: 'Sigue publicada' },
  ninguna: 'No hay notas reportadas.',
};

const en: typeof es = {
  titulo: 'Reported notes',
  ayuda:
    'These are public Bible notes that someone reported. The people who reported them no longer see them; everyone else does until they are removed.',
  reportes: (n) => (n === 1 ? 'Reported by one person' : `Reported by ${n} people`),
  sinReportes: 'No one is reporting it any more',
  anonimo: 'Anonymous',
  haceDias: (n) => (n === 1 ? 'One day ago' : `${n} days ago`),
  votos: (n) => (n === 1 ? 'One vote' : `${n} votes`),
  quitar: 'Remove the note',
  dejar: 'Keep it published',
  cambiar: 'Change',
  hecho: { quitada: 'Removed: no one sees it any more', publicada: 'Still published' },
  ninguna: 'There are no reported notes.',
};

export const TEXTOS = { es, en };
