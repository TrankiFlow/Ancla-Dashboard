// ==========================================================
// ÍCONOS DE HÁBITOS (src/utils/iconos.jsx)
// ==========================================================
// Responsabilidad:
// - Exponer UN solo componente, <IconoHabito id="droplets" />, que
//   dibuja el ícono correcto a partir del `id` guardado en el hábito.
// - Lo usan `Habits.jsx`, `FormHabitos.jsx` y `ReporteHome.jsx`, así
//   ninguno necesita importar íconos ni armar su propio mapa.
// - La lista de íconos disponibles NO está acá: vive en
//   `constantes.js` (CATALOGO_ICONOS_HABITOS). Este archivo solo la usa.
// ==========================================================

import PropTypes from 'prop-types';
import { Sparkles } from 'lucide-react';
import { CATALOGO_ICONOS_HABITOS } from './constantes';

// Se arma UNA sola vez (al cargar el módulo), no en cada render.
// Convierte la lista del catálogo en un objeto de búsqueda rápida:
// { mate: IconoMate, droplets: Droplets, ... }
const MAPA_ICONOS = Object.fromEntries(
  CATALOGO_ICONOS_HABITOS.map(({ id, Icono }) => [id, Icono])
);

export const IconoHabito = ({ id, size = 18, strokeWidth, className = '' }) => {
  // Si el id no existe (hábito viejo, dato roto o vacío) mostramos Sparkles
  // en vez de romper la pantalla.
  const Icono = MAPA_ICONOS[id] || Sparkles;

  // Solo pasamos strokeWidth si realmente nos lo dieron
  const propsIcono = {
    size,
    ...(strokeWidth !== undefined ? { strokeWidth } : {}),
    className,
  };

  return <Icono {...propsIcono} />;
};

IconoHabito.propTypes = {
  id: PropTypes.string,
  size: PropTypes.number,
  strokeWidth: PropTypes.number,
  className: PropTypes.string,
};
