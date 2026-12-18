/* =========================================================
   CISNAL Clínica Dental — Datos editables de la web
   ---------------------------------------------------------
   Todo lo que puede cambiar (nota de Google, reseñas, horario,
   teléfono, financiación…) está aquí. Edita solo los valores
   entre comillas y respeta las comas.
   El HTML ya trae estos mismos datos escritos (por si el JS no
   carga); al arrancar, js/main.js los vuelve a pintar desde aquí.
   ========================================================= */
window.CISNAL = {
  // Demo de venta: el formulario no envía nada y muestra un aviso.
  // En la web definitiva: false (y configurar el envío en js/main.js).
  modoDemo: true,

  // Dirección pública de la web (Open Graph, enlaces absolutos).
  // Si cambia, buscar también "cisnal.pages.dev" en los HTML, robots.txt y sitemap.xml.
  urlSitio: 'https://cisnal.pages.dev/',

  nombre: 'CISNAL Clínica Dental',

  // Teléfono y WhatsApp son el mismo número.
  telefono: {
    visible: '665 95 80 64',
    enlace: '+34665958064',
  },
  whatsapp: {
    numero: '34665958064',
    // Mensaje que se abre ya escrito en WhatsApp
    mensajeCita: 'Hola, me gustaría pedir cita en CISNAL Clínica Dental.',
    mensajeCarillas: 'Hola, me gustaría información sobre las carillas sin tallado.',
    mensajeBruxismo: 'Hola, me gustaría información sobre el tratamiento del bruxismo.',
  },

  // ⚠️ Lo primero que hay que actualizar si la demo se enseña más tarde.
  // Nota y número de reseñas copiados de Google el 18/12/2026.
  google: {
    nota: '4,6',
    resenas: 45,
    fecha: '18/12/2026',
    enlace: 'https://search.google.com/local/reviews?placeid=ChIJS2n6NENTYA0RcfZnnpxRw1c',
  },

  // Horario por día (0 = domingo … 6 = sábado). null = cerrado.
  // El aviso "Abierto ahora / Cerrado" del inicio se calcula con esto (hora de Madrid).
  // No contempla festivos ni vacaciones.
  horario: [
    { dia: 'Domingo', abre: null, cierra: null },
    { dia: 'Lunes', abre: '9:30', cierra: '19:00' },
    { dia: 'Martes', abre: '9:30', cierra: '19:00' },
    { dia: 'Miércoles', abre: '9:30', cierra: '19:00' },
    { dia: 'Jueves', abre: null, cierra: null },
    { dia: 'Viernes', abre: '9:30', cierra: '16:00' },
    { dia: 'Sábado', abre: null, cierra: null },
  ],

  // Financiación: sale en el bloque "Pedir cita" si visible es true.
  // Texto copiado del vinilo de la fachada (foto de marzo de 2026).
  // CONFIRMAR CON LA CLÍNICA que sigue vigente antes de publicar.
  financiacionVisible: true,
  financiacion: 'Financiación a tu medida: hasta 60 meses sin intereses.',

  redes: {
    instagram: 'https://instagram.com/cisnalclinicadental',
    facebook: 'https://www.facebook.com/cisnalclinicadental/',
  },

  // Reseñas de Google copiadas LITERALMENTE (sin corregir la ortografía).
  // fecha: tal como la muestra Google el 18/12/2026.
  resenas: [
    {
      nombre: 'Andrea Ferrer',
      fecha: 'hace una semana',
      texto: 'Mi experiencia con la Dra. Cisnal ha sido excelente. Destacaría especialmente su trato humano, su delicadeza y su gran profesionalidad. Transmite muchísima confianza, dedica todo el tiempo necesario a explicar los tratamientos y resolver dudas, y se preocupa de que el paciente esté cómodo en todo momento. Tiene unas manos expertas, especialmente en cirugías y extracciones, y una paciencia admirable. Gracias a ella he perdido el miedo al dentista o mejor dicho he ganado confianza. También destaca por su formación continua y su visión integral de la salud bucodental. Los resultados de los tratamientos son excelentes, naturales y muy cuidados. Todo el equipo es cercano, atento y profesional. Sin duda, una gran profesional a la que recomiendo plenamente.',
    },
    {
      nombre: 'Miguel Angel Perez',
      fecha: 'hace 1 día',
      texto: 'La Dra. Cisnal fue una gran profesional en mi cita, me respondió todas mi dudas con calma y me generó una gran confianza.',
    },
    {
      nombre: 'Manuel Nebot',
      fecha: 'hace 1 día',
      texto: 'Estoy muy satisfecho con la atención recibida. Muchas gracias por su delicadeza y profesionalidad. Encontrar una clínica dental donde te sientas tan bien atendido es un lujo. Lo recomiendo cien por cien.',
    },
    {
      nombre: 'Ramón Sabater',
      fecha: 'hace 4 meses',
      texto: 'Atención de 10! Fui en pleno mes de agosto por una urgencia sin ser cliente habitual y la doctora me atendió sin problema. Y eso que era una extracción un pelín complicada. Recomendable al 100%',
    },
    {
      nombre: 'Amparo Pareja Benedito',
      fecha: 'hace 2 meses',
      texto: 'Profesionalidad y cuidado excepcional. Encontramos un dentista y nos atendieron en servicio de urgencia por un dolor de muelas y nos atendio rapido y muy amable y posteriormente pedi cita y todo salio perfecto y sin dolor. Recomiendo la clinica Cisnal. Gracias',
    },
    {
      nombre: 'Carlos Moreno',
      fecha: 'hace 9 meses',
      texto: 'Muy profesionales te explican al detalle todo lo que te van a hacer y la verdad estupendamente ni dolor ni nada lo recomiendo',
    },
    {
      nombre: 'Cesar Cruz',
      fecha: 'hace 7 meses',
      texto: 'La doctora Cisnal tiene una mano de santo muy suave y muy profesional , la recomiendo para cualquier tratamiento',
    },
    {
      nombre: 'Miguel Lopez Cardete',
      fecha: 'hace 5 meses',
      texto: 'Excelente trato, flexibilidad para concretar la cita, y grandes profesionales. Totalmente recomendable,',
    },
  ],

  // Mapa (MapLibre + OpenFreeMap: sin claves ni cookies)
  mapa: {
    lat: 39.3620875,
    lng: -0.4600041,
    comoLlegar: 'https://www.google.com/maps/dir/?api=1&destination=CISNAL+Cl%C3%ADnica+Dental+Picassent',
  },
};
