export const profe = {
  apodo: 'Profe Danytto',
  nombre: 'Daniel',
  ramo: 'Historia, Geografía y Ciencias Sociales',
  colegio: 'Colegio Los Copihues',
  ciudad: 'Santiago de Chile',
  lema: 'La historia se aprende caminando',
}

export const fichas = {
  sobre: {
    titulo: 'Sobre mí',
    intro: 'Hola, me llamo Daniel, pero en el colegio todos me dicen Profe Danytto.',
    parrafos: [
      'Hago clases de Historia, Geografía y Ciencias Sociales desde 2014. Me gusta que mis alumnos entiendan el presente mirando el pasado, con mapas, debates y salidas a terreno.',
      'Fuera de la sala juego fútbol los sábados, colecciono mapas antiguos de Chile y nunca digo que no a una sopaipilla con pebre.',
    ],
  },
  ramos: {
    titulo: 'Mis cursos',
    intro: 'Este año hago clases en estos cursos:',
    filas: [
      { a: '7° básico A y B', b: 'Historia, Geografía y Ciencias Sociales' },
      { a: '8° básico A', b: 'Historia, Geografía y Ciencias Sociales' },
      { a: '1° medio B', b: 'Historia, Geografía y Ciencias Sociales' },
      { a: '3° y 4° medio', b: 'Electivo de Geografía' },
    ],
    nota: 'También soy profesor jefe del 8° básico A.',
  },
  formacion: {
    titulo: 'Formación',
    intro: 'Mis estudios y perfeccionamiento:',
    filas: [
      { a: '2013', b: 'Pedagogía en Historia y Geografía, Universidad de Chile' },
      { a: '2018', b: 'Magíster en Educación' },
      { a: '2022', b: 'Diplomado en Evaluación para el Aprendizaje' },
    ],
  },
  avisos: {
    titulo: 'Diario mural',
    intro: 'Lo que viene en las próximas semanas:',
    filas: [
      { a: 'Lunes 30 nov', b: 'Entrega del trabajo de mapas, 7° básico' },
      { a: 'Jueves 3 dic', b: 'Prueba final de la unidad 4, 8° básico' },
      { a: 'Viernes 11 dic', b: 'Salida al Museo Histórico Nacional' },
    ],
    nota: 'Los detalles de cada actividad están en Classroom.',
  },
  horario: {
    titulo: 'Horario de atención',
    intro: 'Apoderados y estudiantes pueden pedir hora en estos bloques:',
    filas: [
      { a: 'Martes', b: '15:30 a 16:30, sala 12' },
      { a: 'Jueves', b: '08:00 a 08:45, biblioteca' },
    ],
    nota: 'Pide tu hora por correo con al menos un día de anticipación.',
  },
  contacto: {
    titulo: 'Contacto',
    intro: 'Escríbeme y te respondo dentro de dos días hábiles.',
    filas: [
      { a: 'Correo', b: 'profe.danytto@colegiocopihues.cl' },
      { a: 'Classroom', b: 'Código de clase: hist7ab' },
      { a: 'Secretaría', b: '+56 2 2345 6789' },
    ],
    correo: 'profe.danytto@colegiocopihues.cl',
  },
  logros: {
    titulo: 'Vitrina de logros',
    intro: 'Algunos momentos de los que estoy orgulloso:',
    filas: [
      { a: '2019', b: 'Primer lugar regional en el Concurso de Historia Local, con el 8° B' },
      { a: '2023', b: 'Profesor destacado por el Centro de Padres' },
      { a: '2025', b: 'Creador del club de geografía Explora Chile' },
    ],
  },
}

export const objetos = [
  { id: 'credencial', nombre: 'Credencial de visita', ficha: 'ayuda', texto: 'Tu pase para recorrer el colegio.' },
  { id: 'taza', nombre: 'Taza del profe', ficha: 'sobre', texto: 'Siempre con café de grano.' },
  { id: 'tiza', nombre: 'Tiza', ficha: 'ramos', texto: 'Recogida junto a la pizarra.' },
  { id: 'libro', nombre: 'Libro de historia', ficha: 'formacion', texto: 'Sacado del estante.' },
  { id: 'aviso', nombre: 'Aviso del diario mural', ficha: 'avisos', texto: 'No te olvides de las fechas.' },
  { id: 'reloj', nombre: 'Reloj de bolsillo', ficha: 'horario', texto: 'Para llegar puntual a la atención.' },
  { id: 'carta', nombre: 'Carta', ficha: 'contacto', texto: 'Para escribirle al profe.' },
  { id: 'medalla', nombre: 'Medalla', ficha: 'logros', texto: 'Brilla como el primer lugar de 2019.' },
]

export const respuestas = [
  { claves: ['hola', 'buenas', 'wena', 'holi'], texto: '¡Hola! Qué bueno verte por aquí.' },
  { claves: ['horario', 'atencion', 'atención', 'hora'], texto: 'Atiendo martes y jueves. Mira el reloj de la pared.', ficha: 'horario' },
  { claves: ['correo', 'contacto', 'mail', 'escribir'], texto: 'Déjame un mensaje en el buzón rojo.', ficha: 'contacto' },
  { claves: ['prueba', 'aviso', 'tarea', 'trabajo'], texto: 'Todo está en el diario mural.', ficha: 'avisos' },
  { claves: ['curso', 'ramo', 'clase', 'asignatura'], texto: 'Mis cursos están en la pizarra.', ficha: 'ramos' },
  { claves: ['gracias', 'chao', 'adios', 'adiós'], texto: '¡De nada! Vuelve cuando quieras.' },
]
