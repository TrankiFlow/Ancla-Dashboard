// ==========================================================
// UTILIDADES DE CÁLCULO DE AGENDA (src/utils/calculos.js)
// ==========================================================
// Funciones puras para formatear fechas, generar días de la
// cuadrícula (mes o semana) y agrupar citas por día ("YYYY-MM-DD").
// Mantener esto acá descarga de lógica pesada a `Calendar.jsx`.
// ==========================================================

/**
 * Convierte un objeto Date a clave local "YYYY-MM-DD".
 * @param {Date} dateObj
 * @returns {string}
 */
export function toDateKey(dateObj) {
  const y = dateObj.getFullYear();
  const m = String(dateObj.getMonth() + 1).padStart(2, '0');
  const d = String(dateObj.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/**
 * Extrae la clave "YYYY-MM-DD" desde `cita.fecha_inicio`.
 * Soporta strings tipo "2026-11-19T10:00" o instancias de Date.
 * @param {object} cita
 * @returns {string}
 */
export function getDateKeyFromCita(cita) {
  if (!cita?.fecha_inicio) return '';
  if (typeof cita.fecha_inicio === 'string' && cita.fecha_inicio.length >= 10) {
    return cita.fecha_inicio.slice(0, 10);
  }
  const parsed = new Date(cita.fecha_inicio);
  return Number.isNaN(parsed.getTime()) ? '' : toDateKey(parsed);
}

/**
 * Genera el arreglo de días para la cuadrícula de 7 columnas:
 * - Si `vista === 'semana'`: 7 días corridos arrancando el lunes.
 * - Si `vista === 'mes'`: 42 días (6 semanas) empezando el lunes anterior
 *   o igual al primer día del mes.
 * @param {'mes' | 'semana'} vista
 * @param {Date} fechaBase
 * @returns {Array<{ fecha: Date, key: string, esMesActual: boolean }>}
 */
export function generarDiasCuadricula(vista, fechaBase) {
  const anioActual = fechaBase.getFullYear();
  const mesActual = fechaBase.getMonth();

  if (vista === 'semana') {
    const inicioSemana = new Date(fechaBase);
    const diaSemana = inicioSemana.getDay(); // 0 = Dom, 1 = Lun ...
    const diffLunes = diaSemana === 0 ? -6 : 1 - diaSemana;
    inicioSemana.setDate(inicioSemana.getDate() + diffLunes);

    return Array.from({ length: 7 }, (_, idx) => {
      const d = new Date(inicioSemana);
      d.setDate(inicioSemana.getDate() + idx);
      return {
        fecha: d,
        key: toDateKey(d),
        esMesActual: d.getMonth() === mesActual,
      };
    });
  }

  const primerDiaMes = new Date(anioActual, mesActual, 1);
  const offsetInicio = primerDiaMes.getDay() === 0 ? 6 : primerDiaMes.getDay() - 1;
  const fechaInicioGrilla = new Date(anioActual, mesActual, 1 - offsetInicio);

  return Array.from({ length: 42 }, (_, idx) => {
    const d = new Date(fechaInicioGrilla);
    d.setDate(fechaInicioGrilla.getDate() + idx);
    return {
      fecha: d,
      key: toDateKey(d),
      esMesActual: d.getMonth() === mesActual,
    };
  });
}

/**
 * Agrupa un arreglo de citas en un diccionario `{ "YYYY-MM-DD": cita[] }`.
 * @param {Array<object>} dataCitas
 * @returns {Record<string, Array<object>>}
 */
export function agruparCitasPorDia(dataCitas = []) {
  return dataCitas.reduce((acc, cita) => {
    const key = getDateKeyFromCita(cita);
    if (!key) return acc;
    if (!acc[key]) acc[key] = [];
    acc[key].push(cita);
    return acc;
  }, {});
}


// ==========================================================
// UTILIDADES DE CÁLCULO DE PROYECTOS (src/utils/calculos.js)
// ==========================================================

export const CATEGORIAS_PROYECTOS = ['Laboral'];

export const CATEGORIAS_PERSONALES = [
  'Personal',
  'Estudio',
  'Entretenimiento',
  'Evento',
];

/**
 * Filtra los proyectos para quedarse solo con las categorías
 * laborales y de marca ('Laboral', 'TrankiFlow', 'Tengoku').
 * @param {Array<object>} dataProyectos
 * @returns {Array<object>}
 */
export function filtrarProyectosActivos(dataProyectos = []) {
  return dataProyectos.filter((p) =>
    CATEGORIAS_PROYECTOS.includes(p.categoria)
  );
}

/**
 * Filtra los proyectos correspondientes a la sección Hábitos / Personal.
 * @param {Array<object>} dataProyectos
 * @returns {Array<object>}
 */
export function filtrarProyectosPersonales(dataProyectos = []) {
  return dataProyectos.filter((p) =>
    CATEGORIAS_PERSONALES.includes(p.categoria)
  );
}

/**
 * Calcula el progreso de etapas de un proyecto.
 * @param {Array<object>} etapas
 * @returns {{ total: number, completadas: number, porcentaje: number }}
 */
export function calcularProgresoEtapas(etapas = []) {
  const lista = Array.isArray(etapas) ? etapas : [];
  const total = lista.length;
  const completadas = lista.filter((e) => Boolean(e.completada)).length;
  const porcentaje = total > 0 ? Math.round((completadas / total) * 100) : 0;
  return { total, completadas, porcentaje };
}

/**
 * Ordena proyectos por prioridad y fecha (fecha_actualizacion o fecha_alta).
 * - direccion === 'asc': Prioridad 1 primero, y dentro de igual prioridad
 *   los actualizados hace más tiempo primero (para detectar abandonados).
 * - direccion === 'desc': Invierte el orden al tocar la flechita.
 * @param {Array<object>} proyectos
 * @param {'asc' | 'desc'} direccion
 * @returns {Array<object>}
 */
export function ordenarProyectos(proyectos = [], direccion = 'asc') {
  const factor = direccion === 'asc' ? 1 : -1;

  return [...proyectos].sort((a, b) => {
    const prioA = Number(a.prioridad || 2);
    const prioB = Number(b.prioridad || 2);

    if (prioA !== prioB) {
      return (prioA - prioB) * factor;
    }

    const fechaA = String(a.fecha_actualizacion || a.fecha_alta || '');
    const fechaB = String(b.fecha_actualizacion || b.fecha_alta || '');
    if (fechaA !== fechaB) {
      return fechaA.localeCompare(fechaB) * factor;
    }

    return String(a.tarea || '').localeCompare(String(b.tarea || '')) * factor;
  });
}

/**
 * Calcula el resumen total y por categoría de proyectos,
 * devolviendo solo las categorías con cantidad > 0.
 * @param {Array<object>} proyectos
 * @param {Array<string>} categoriasPermitidas
 * @returns {{ total: number, desglose: Array<{ categoria: string, cantidad: number }> }}
 */
export function resumirProyectosPorCategoria(
  proyectos = [],
  categoriasPermitidas = CATEGORIAS_PROYECTOS
) {
  const desglose = categoriasPermitidas.reduce((acc, categoria) => {
    const cantidad = proyectos.filter((p) => p.categoria === categoria).length;
    if (cantidad > 0) {
      acc.push({ categoria, cantidad });
    }
    return acc;
  }, []);

  return {
    total: proyectos.length,
    desglose,
  };
}


// ==========================================================
// UTILIDADES DE HÁBITOS DIARIOS & KPI (src/utils/calculos.js)
// ==========================================================

/**
 * Evalúa el estado diario de los hábitos visibles (sin ocultos) para
 * una fecha dada (por defecto hoy), calcula el KPI de cumplimiento
 * y genera un mensaje de ánimo sin exigencias.
 * @param {Array<object>} dataHabitos
 * @param {Date} fechaBase
 * @returns {{
 *   claveHoy: string,
 *   habitosVisibles: Array<object>,
 *   habitosOcultosCount: number,
 *   completadosHoy: number,
 *   totalVisibles: number,
 *   porcentajeHoy: number,
 *   mensajeAnimo: string
 * }}
 */
export function evaluarHabitosDelDia(dataHabitos = [], fechaBase = new Date()) {
  const claveHoy = toDateKey(fechaBase);
  const lista = Array.isArray(dataHabitos) ? dataHabitos : [];

  const habitosOcultosCount = lista.filter((h) => Boolean(h.oculto)).length;

  const habitosVisibles = lista
    .filter((h) => !h.oculto)
    .map((h) => {
      const meta = Math.max(1, Number(h.meta || 1));
      const valorHoy = Number(h.registros?.[claveHoy] || 0);
      const cumplidoHoy = meta > 1 ? valorHoy >= meta : valorHoy >= 1;

      return {
        ...h,
        meta,
        valorHoy,
        cumplidoHoy,
      };
    });

  const totalVisibles = habitosVisibles.length;
  const completadosHoy = habitosVisibles.filter((h) => h.cumplidoHoy).length;
  const porcentajeHoy =
    totalVisibles > 0 ? Math.round((completadosHoy / totalVisibles) * 100) : 0;

  let mensajeAnimo = 'Arrancá con un solo paso tranqui, cuidarte también suma. 🌿';
  if (totalVisibles === 0) {
    mensajeAnimo = 'Todavía no tenés hábitos visibles hoy; sumá uno cuando quieras. ✨';
  } else if (completadosHoy === totalVisibles) {
    mensajeAnimo = '¡Completaste todos tus hábitos de hoy! Qué lindo cuidado te diste. 🧉✨';
  } else if (completadosHoy > 0) {
    mensajeAnimo = `Ya sumaste ${completadosHoy} de ${totalVisibles} hoy. Vas re bien, sin apuro. 🌿`;
  }

  return {
    claveHoy,
    habitosVisibles,
    habitosOcultosCount,
    completadosHoy,
    totalVisibles,
    porcentajeHoy,
    mensajeAnimo,
  };

  
}

// ==========================================================
// HELPER: Elige una frase al azar de una lista (con respaldo seguro)
// ==========================================================
export const fraseAleatoria = (lista = [], respaldo = '') => {
  if (!Array.isArray(lista) || lista.length === 0) return respaldo;
  const indice = Math.floor(Math.random() * lista.length);
  return lista[indice] ?? respaldo;
};

// ==========================================================
// HELPER: Formatea el aviso de mañana según la categoría de la cita
// ==========================================================
export const formatearAvisoManana = (cita) => {
  const titulo = String(cita?.titulo || 'tu actividad').trim();
  const categoria = String(cita?.categoria || '').trim();

  switch (categoria) {
    case 'Cumpleaños':
      return `¡Atenti! Mañana es el cumple de ${titulo} 🎂`;
    case 'Cita':
      return `Recordá: mañana tenés cita por ${titulo} 📌`;
    case 'Evento':
      return `¡Atenti! Mañana tenés el evento ${titulo} ✨`;
    case 'Laboral':
      return `Mañana tenés ${titulo} en lo laboral 💼`;
    case 'Estudio':
      return `Mañana tenés ${titulo} de estudio 📚`;
    case 'Personal':
    case 'Entretenimiento':
      return `Mañana tenés ${titulo} para disfrutar 💫`;
    default:
      return `Mañana tenés agendado: ${titulo}`;
  }
};