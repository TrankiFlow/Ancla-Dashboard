// <!-- ========================================================== -->
// <!-- VARIABLES CONSTANTES DE LA APP (src/utils/constantes.js) -->
// <!-- ========================================================== -->

import {
  Droplets,
  Footprints,
  Coffee,
  BookOpen,
  Moon,
  Sun,
  Heart,
  Sparkles,
  Utensils,
  Brain,
  Home,
  Dumbbell,
} from 'lucide-react';
import IconoMate from '../components/ui/IconoMate';

export const CATEGORIAS = [
  'Laboral', 
  'Personal', 
  'Estudio', 
  'Entretenimiento', 
  'Cumpleaños', 
  'Evento', 
  'Cita'
];

export const PRIORIDADES = [
  { valor: '1', etiqueta: 'Prioridad 1 (Urgente)' },
  { valor: '2', etiqueta: 'Prioridad 2 (Media)' },
  { valor: '3', etiqueta: 'Prioridad 3 (Baja)' }
];

export const OPCIONES_ANIMO = [
  { valor: 'Con energía', etiqueta: '🔋🔥 Con energía' },
  { valor: 'Desarrollo tranqui', etiqueta: '☕💻 Desarrollo tranqui' },
  { valor: 'Lluvia y relax', etiqueta: '🌧☕ Lluvia y relax' },
  { valor: 'Caos mental', etiqueta: '🌪️😵💫 Caos mental' }
];

export const OPCIONES_AVANCE = [
  { valor: 'Iniciada', etiqueta: '🚀 Iniciada' },
  { valor: 'En curso', etiqueta: '⚙️ En curso' },
  { valor: 'Pausada', etiqueta: '⏸️ Pausada' },
  { valor: 'Completada', etiqueta: '✅ Completada' },
  { valor: 'Cancelada', etiqueta: '❌ Cancelada' }
];

// ==========================================================
// CATÁLOGO ÚNICO DE ÍCONOS DE HÁBITOS  (ÚNICA FUENTE DE VERDAD)
// ==========================================================
// Cada ítem tiene:
//   - id:       texto que se guarda en Firestore (campo `icono` del hábito)
//   - etiqueta: nombre amigable que ve la persona en el selector
//   - Icono:    el COMPONENTE de React que se dibuja (Lucide o `IconoMate`)
//
// Para AGREGAR un ícono nuevo: importalo arriba y sumá UNA línea acá.
// No hay que tocar ningún otro archivo.
//
// Para DIBUJARLO en cualquier pantalla se usa <IconoHabito id="..." />
// que vive en `src/utils/iconos.jsx`.
export const CATALOGO_ICONOS_HABITOS = [
  { id: 'mate', etiqueta: 'Mate / Charla', Icono: IconoMate },
  { id: 'droplets', etiqueta: 'Agua / Hidratación', Icono: Droplets },
  { id: 'footprints', etiqueta: 'Caminar / Movimiento', Icono: Footprints },
  { id: 'book-open', etiqueta: 'Lectura / Estudio', Icono: BookOpen },
  { id: 'moon', etiqueta: 'Descanso / Dormir temprano', Icono: Moon },
  { id: 'sun', etiqueta: 'Mañana / Energía', Icono: Sun },
  { id: 'heart', etiqueta: 'Salud / Familia', Icono: Heart },
  { id: 'sparkles', etiqueta: 'Cuidado personal', Icono: Sparkles },
  { id: 'utensils', etiqueta: 'Alimentación', Icono: Utensils },
  { id: 'brain', etiqueta: 'Meditación / Calma', Icono: Brain },
  { id: 'home', etiqueta: 'Orden / Casa', Icono: Home },
  { id: 'dumbbell', etiqueta: 'Ejercicio', Icono: Dumbbell },
  { id: 'coffee', etiqueta: 'Café / Pausa', Icono: Coffee },
];

// Alias que ya usaba `useHabitosManager` (lo dejamos para no romper nada)
export const ICONOS_HABITOS = CATALOGO_ICONOS_HABITOS;

export const CATEGORIAS_AGENDA = [
  'Cita',
  'Cumpleaños',
  'Evento',
  'Laboral',
  'Personal',
  'Estudio',
  'Entretenimiento',
];

export const FRASES_RITMO_DIA = [
  'Viento suave, ideal para crear',
  'Hoy es un buen día para avanzar tranqui pero firme',
  'Un paso a la vez también es avanzar',
  'Ritmo calmo, cabeza clara, paso firme',
];

export const FRASES_ENFOQUE_CALMA = [
  'Tres bloques claros para hoy. Sin prisa, con intención. Termina el día con calma, no agotada. Tu sistema te sostiene.',
  'Hoy tenemos: enfocarnos y avanzar sin apuro.',
  'Menos presión, más dirección: elegí un frente y disfrutalo.',
  'Cuidar tu energía también es parte del avance.',
];
