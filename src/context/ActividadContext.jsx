// ==========================================================
// CONTEXTO DE ACTIVIDAD Y FOCO (src/context/ActividadContext.jsx)
// ==========================================================
// Responsabilidad:
// - Guardar `focoActivo` en `localStorage` para que no se pierda
//   al cambiar de pestaña ni al recargar con F5.
// - Incluye la fecha ("YYYY-MM-DD") para saber si la tarea es de
//   hoy ("Ahora estás trabajando en...") o de un día anterior
//   ("Ayer trabajaste en...").
// - Guardar `ultimaActividad` en memoria (solo el último movimiento
//   del día, ej: "Actualizaste el proyecto Tengoku").
// ==========================================================

import { createContext, useContext, useState } from 'react';
import PropTypes from 'prop-types';
import { toDateKey } from '../utils/calculos';

const ActividadContext = createContext(null);

// Clave única para guardar el foco en el navegador
const STORAGE_KEY_FOCO = 'ancla_foco_activo';

// Lee el foco guardado en localStorage de forma segura
const leerFocoGuardado = () => {
  try {
    const guardado = localStorage.getItem(STORAGE_KEY_FOCO);
    return guardado ? JSON.parse(guardado) : null;
  } catch (error) {
    console.error('No se pudo leer el foco desde localStorage:', error);
    return null;
  }
};

export function ActividadProvider({ children }) {
  // Estado persistente: { proyecto: string, etapa: string, fecha: 'YYYY-MM-DD' }
  const [focoActivo, setFocoActivo] = useState(() => leerFocoGuardado());

  // Estado en memoria: { mensaje: string, hora: string }
  const [ultimaActividad, setUltimaActividad] = useState(null);

  /**
   * Fija la tarea/etapa en la que estás trabajando hoy
   * y la guarda en localStorage.
   */
  const fijarFoco = (proyecto, etapa = '') => {
    if (!proyecto) return;

    const nuevoFoco = {
      proyecto: String(proyecto).trim(),
      etapa: String(etapa || '').trim(),
      fecha: toDateKey(new Date()),
    };

    setFocoActivo(nuevoFoco);
    try {
      localStorage.setItem(STORAGE_KEY_FOCO, JSON.stringify(nuevoFoco));
    } catch (error) {
      console.error('No se pudo guardar el foco en localStorage:', error);
    }
  };

  /**
   * Limpia el foco activo (ideal para llamar al hacer clic en "Finalizar Jornada").
   */
  const limpiarFoco = () => {
    setFocoActivo(null);
    try {
      localStorage.removeItem(STORAGE_KEY_FOCO);
    } catch (error) {
      console.error('No se pudo limpiar el foco en localStorage:', error);
    }
  };

  /**
   * Pisa el cartelito de "última actividad" con lo último que hiciste.
   */
  const registrarActividad = (mensaje) => {
    if (!mensaje) return;
    const horaActual = new Date().toLocaleTimeString('es-AR', {
      hour: '2-digit',
      minute: '2-digit',
    });

    setUltimaActividad({
      mensaje,
      hora: horaActual,
    });
  };

  return (
    <ActividadContext.Provider
      value={{
        focoActivo,
        ultimaActividad,
        fijarFoco,
        limpiarFoco,
        registrarActividad,
      }}
    >
      {children}
    </ActividadContext.Provider>
  );
}

ActividadProvider.propTypes = {
  children: PropTypes.node.isRequired,
};

/**
  -  Hook personalizado para consumir el contexto desde cualquier componente.
 */
// eslint-disable-next-line react-refresh/only-export-components
export function useActividad() {
  const context = useContext(ActividadContext);
  if (!context) {
    throw new Error('useActividad debe usarse dentro de un ActividadProvider');
  }
  return context;
}