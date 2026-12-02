// ==========================================================
// DATOS LOCALES DE EJEMPLO PARA MODO LIBRE (src/data/mockAncla.js)
//
// Se cargan cuando un visitante entra a Ancla sin iniciar sesión.
// Están pensados para mostrar la app viva con datos de ejemplo
// y permitir probar crear, editar o borrar en memoria.
// ==========================================================

export const MOCK_DATA = {
  // Proyectos de ejemplo con categorías y etapas de Ancla
  proyectos: [
    {
      id: 'demo-proj-1',
      tarea: 'Rediseño prototipo',
      categoria: 'Laboral',
      prioridad: 2,
      detalle: 'Probar vistas y animaciones del menú principal.',
      etapas: [
      {
        id: 'et-101',
        nombre: 'Revisar vista de administración',
        completada: false,
      },
    ],
    },
    {
      id: 'demo-proj-2',
      tarea: 'Portafolio y guías',
      categoria: 'Laboral',
      prioridad: 1,
      detalle: 'Ordenar recursos y contenidos para la comunidad.',
      etapas: [
      {
        id: 'et-102',
        nombre: 'Publicar nueva guía rápida',
        completada: false,
      },
    ],
    },
    {
      id: 'demo-proj-3',
      tarea: 'Dashboard de métricas mensuales',
      categoria: 'Estudio',
      prioridad: 2,
      detalle: 'Limpiar datos de ejemplo y armar gráficos claros.',
      etapas: [
      {
        id: 'et-103',
        nombre: 'Definir indicadores principales',
        completada: false,
      },
    ],
    }
  ],

  // Hábitos de ejemplo (sin presión de rachas, alineados a TrankiFlow)
  habits: [
    {
      id: 'demo-hab-1',
      nombre: 'Hacer ejercicio',
      descripcion: 'ni bien me levanto, para agilizarme',
      icono: 'dumbbell',
      tipo: 'tilde',
      meta: 1,
      unidad: '',
      oculto: false,
      esPorDefecto: true,
    },
    {
      id: 'demo-hab-2',
      nombre: 'Pausa activa y estirar',
      descripcion: 'Tempranito, para comenzar bien el día',
      icono: 'heart',
      tipo: 'tilde',
      meta: 1,
      unidad: '',
      oculto: false,
      esPorDefecto: true,
    },
    {
     id: 'demo-hab-3',
      nombre: 'Revisar pendientes del día',
      descripcion: 'Para estar organizada',
      icono: 'book-open',
      tipo: 'tilde',
      meta: 1,
      unidad: '',
      oculto: false,
      esPorDefecto: true,
    },
    {
      id: 'demo-hab-4',
      nombre: 'Tomar agua',
      descripcion: 'Meta: 6 vasos al día',
      icono: 'droplets',
      tipo: 'contador',
      meta: 6,
      unidad: 'vasos',
      oculto: false,
      esPorDefecto: true,
  }
  ],

  // Eventos de ejemplo para la Agenda
  events: [
    {
      id: 'demo-ev-1',
      titulo: 'Revisión general de proyecto',
      fecha_inicio: '2026-12-01T16:00',
      fecha_fin: '',
      categoria: 'Laboral',
      ubicacion: '',
      detalle: 'Chequear flujo en modo libre y con sesión iniciada.'
    },
    {
      id: 'demo-ev-2',
      titulo: 'Coordinar con Animador',
      fecha_inicio: '2026-12-02T16:00',
      fecha_fin: '',
      categoria: 'Evento',
      ubicacion: '',
      detalle: 'Repasar distribución y detalles.'
    }
  ],

  // Ideas y backlog estilo post-it
  ideas: [
    {
      id: 'demo-idea-1',
      tarea: 'Filtro rápido',
      fecha_alta: '2026-12-01',
      detalle_idea: 'Poder filtrar por categoría o buscar por palabra clave.',
      categoria: 'Laboral',
      prioridad: 2,
      Convertir_a_tarea: false,
      etapas: []
    },
    {
      id: 'demo-idea-2',
      tarea: 'Mini tour de App para redes',
      fecha_alta: '2026-12-01',
      detalle_idea: 'Grabar un recorrido corto mostrando cómo funciona.',
      categoria: 'Estudio',
      prioridad: 3,
      Convertir_a_tarea: false,
      etapas: []
    }
  ]
};