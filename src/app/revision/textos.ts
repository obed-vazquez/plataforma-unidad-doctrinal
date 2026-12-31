const es = {
  titulo: 'Revisión',
  paraQue:
    'Aquí se decide qué propuestas pasan a ser contenido oficial, qué documentos se publican y cómo se traduce cada texto.',
  correo: 'Correo',
  contrasena: 'Contraseña',
  entrar: 'Entrar',
  conGoogle: 'Continuar con Google',
  salir: 'Salir',
  alDia: 'Lo publicado está al día',
  respaldo: (cuando: string) => `Último respaldo: ${cuando}`,

  secciones: 'Secciones de la revisión',
  propuestas: 'Propuestas',
  documentos: 'Documentos',
  traducciones: 'Traducciones',
};

const en: typeof es = {
  titulo: 'Review',
  paraQue: 'This is where proposals become official content, documents get published and translations are checked.',
  correo: 'Email',
  contrasena: 'Password',
  entrar: 'Sign in',
  conGoogle: 'Continue with Google',
  salir: 'Sign out',
  alDia: 'Published and up to date',
  respaldo: (cuando) => `Last backup: ${cuando}`,

  secciones: 'Review sections',
  propuestas: 'Proposals',
  documentos: 'Documents',
  traducciones: 'Translations',
};

export const TEXTOS = { es, en };
