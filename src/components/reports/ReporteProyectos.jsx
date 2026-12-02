// ==========================================================
// REPORTE: PROYECTOS (src/components/reports/ReporteProyectos.jsx)
// ==========================================================
// Responsabilidad:
// - Renderizar los proyectos recibidos por prop (`proyectos`) o, si
//   no se pasan, los proyectos filtrados a 'Laboral', 'TrankiFlow' y
//   'Tengoku' desde `useProyectosManager`.
// - Priorizar las acciones recibidas por props desde la página
//   padre (`onEliminarProyecto`, `onToggleEtapaProyecto`) para que
//   el Modo Libre refresque todo al instante.
// ==========================================================

import { useState } from 'react';
import PropTypes from 'prop-types';
import {
  ListTodo,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  Pencil,
  Trash2,
  CheckCircle2,
  Circle,
  Calendar as CalendarIcon,
} from 'lucide-react';
import Swal from 'sweetalert2';

import { useProyectosManager } from '../../hooks/useProyectosManager';
import {
  filtrarProyectosActivos,
  ordenarProyectos,
  calcularProgresoEtapas,
} from '../../utils/calculos';

export default function ReporteProyectos({
  proyectos = null,
  loadingExterno = false,
  onEditarProyecto,
  onEliminarProyecto = null,
  onToggleEtapaProyecto = null,
}) {
  const manager = useProyectosManager();

  const borrarProyecto = onEliminarProyecto || manager.eliminarProyecto;
  const alternarEtapa = onToggleEtapaProyecto || manager.toggleEtapaProyecto;

  const [direccionOrden, setDireccionOrden] = useState('asc');

  const estaCargando = Array.isArray(proyectos)
    ? Boolean(loadingExterno)
    : manager.cargaProyectos || loadingExterno;

  const baseProyectos = Array.isArray(proyectos)
    ? proyectos
    : filtrarProyectosActivos(manager.dataProyectos);

  const proyectosOrdenados = ordenarProyectos(baseProyectos, direccionOrden);

  const alternarOrden = () => {
    setDireccionOrden((prev) => (prev === 'asc' ? 'desc' : 'asc'));
  };

  const handleEliminar = async (id) => {
    const confirmacion = await Swal.fire({
      icon: 'warning',
      title: '¿Eliminar proyecto?',
      text: 'Esta acción no se puede deshacer.',
      showCancelButton: true,
      confirmButtonColor: '#A93A44',
      cancelButtonColor: '#6c757d',
      confirmButtonText: 'Sí, eliminar',
      cancelButtonText: 'Cancelar',
    });

    if (confirmacion.isConfirmed) {
      await borrarProyecto(id);
    }
  };

  const estiloBadgePrioridad = (prio) => {
    const val = String(prio || '2');
    if (val === '1') return 'bg-danger text-white';
    if (val === '2') return 'bg-warning text-[#12211D]';
    return 'bg-(--tf-soft-celeste) text-primary';
  };

  if (estaCargando) {
    return (
      <div className="bg-card text-body-text border border-border-base rounded-2xl p-5 shadow-sm">
        <p className="text-center py-4 opacity-70 text-sm m-0">
          Cargando proyectos...
        </p>
      </div>
    );
  }

  return (
    <div className="bg-card text-body-text border border-border-base rounded-2xl p-5 shadow-sm">
      <div className="flex items-center justify-between flex-wrap gap-2 mb-4">
        <div className="flex items-center gap-2">
          <h2 className="flex items-center gap-2 text-lg font-bold m-0">
            <ListTodo size={20} className="text-warning shrink-0" />
            <span>Listado General de Proyectos</span>
          </h2>

          <button
            type="button"
            onClick={alternarOrden}
            title={
              direccionOrden === 'asc'
                ? 'Orden: Prioridad alta primero (clic para invertir)'
                : 'Orden invertido (clic para volver a prioridad alta primero)'
            }
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-body-bg border border-border-base text-xs font-semibold text-body-text hover:bg-(--tf-soft-celeste)/50 cursor-pointer transition-colors"
          >
            <ArrowUpDown size={13} className="text-primary" />
            {direccionOrden === 'asc' ? (
              <>
                <span>P1 → P3</span>
                <ArrowUp size={13} />
              </>
            ) : (
              <>
                <span>P3 → P1</span>
                <ArrowDown size={13} />
              </>
            )}
          </button>
        </div>

        <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-(--tf-soft-lima) text-[#12211D]">
          {proyectosOrdenados.length}{' '}
          {proyectosOrdenados.length === 1 ? 'proyecto' : 'proyectos'}
        </span>
      </div>

      {proyectosOrdenados.length === 0 ? (
        <div className="bg-body-bg border border-border-base rounded-xl p-6 text-center">
          <p className="font-semibold text-sm m-0">Sin proyectos en este filtro 🌿</p>
          <p className="text-xs text-body-text/70 mt-1 mb-0">
            Probá otra categoría o creá uno nuevo con &ldquo;+ Nuevo proyecto&rdquo;.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3.5">
          {proyectosOrdenados.map((proj) => {
            const etapas = Array.isArray(proj.etapas) ? proj.etapas : [];
            const { total, completadas, porcentaje } = calcularProgresoEtapas(etapas);

            return (
              <article
                key={proj.id}
                className="bg-body-bg border border-border-base rounded-xl p-4 flex flex-col justify-between gap-3"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-base font-bold m-0 text-body-text">
                      {proj.tarea}
                    </h3>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-(--tf-soft-celeste) text-primary">
                        {proj.categoria}
                      </span>
                      <span
                        className={`text-[11px] font-extrabold px-2 py-0.5 rounded-full ${estiloBadgePrioridad(
                          proj.prioridad
                        )}`}
                      >
                        P{proj.prioridad || 2}
                      </span>
                    </div>
                  </div>

                  {proj.detalle && (
                    <p className="text-xs text-body-text/80 mt-1.5 mb-0">
                      {proj.detalle}
                    </p>
                  )}

                  <div className="mt-3">
                    <div className="flex justify-between items-center text-xs font-bold mb-1">
                      <span className="text-body-text/80">Avance del proyecto</span>
                      <span>
                        {porcentaje}%{' '}
                        <span className="text-[11px] font-normal opacity-70">
                          ({completadas}/{total})
                        </span>
                      </span>
                    </div>
                    <div className="w-full bg-border-base/40 h-2 rounded-full overflow-hidden">
                      <div
                        className="bg-primary h-full transition-all duration-300"
                        style={{ width: `${porcentaje}%` }}
                      />
                    </div>
                  </div>

                  {etapas.length > 0 && (
                    <ul className="flex flex-col gap-1.5 mt-3 pt-2.5 border-t border-border-base/60">
                      {etapas.map((etapa, idx) => {
                        const etapaId = etapa.id || String(idx);
                        return (
                          <li key={etapaId}>
                            <button
                              type="button"
                              onClick={() => alternarEtapa(proj.id, etapa.id)}
                              disabled={!etapa.id}
                              className="w-full text-left flex items-center gap-2 text-xs py-0.5 cursor-pointer hover:opacity-80 disabled:cursor-default"
                            >
                              {etapa.completada ? (
                                <CheckCircle2
                                  size={15}
                                  className="text-primary shrink-0"
                                />
                              ) : (
                                <Circle
                                  size={15}
                                  className="text-body-text/40 shrink-0"
                                />
                              )}
                              <span
                                className={
                                  etapa.completada
                                    ? 'line-through opacity-60'
                                    : 'text-body-text'
                                }
                              >
                                {etapa.nombre || 'Etapa sin nombre'}
                              </span>
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </div>

                <div className="flex items-center justify-between flex-wrap gap-2 pt-2.5 border-t border-border-base/60">
                  <span className="text-[11px] text-body-text/65 inline-flex items-center gap-1">
                    <CalendarIcon size={12} />
                    {proj.fecha_actualizacion || proj.fecha_alta || 'Sin fecha'}
                  </span>

                  <div className="flex items-center gap-2">
                    {onEditarProyecto && (
                      <button
                        type="button"
                        onClick={() => onEditarProyecto(proj)}
                        className="text-xs px-3 py-1 rounded-full border border-border-base bg-card text-primary font-semibold inline-flex items-center gap-1 cursor-pointer hover:opacity-80 transition-opacity"
                      >
                        <Pencil size={12} /> Editar
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => handleEliminar(proj.id)}
                      className="text-xs px-3 py-1 rounded-full border border-border-base bg-card text-danger inline-flex items-center gap-1 cursor-pointer hover:opacity-80 transition-opacity"
                    >
                      <Trash2 size={12} /> Eliminar
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}

ReporteProyectos.propTypes = {
  proyectos: PropTypes.arrayOf(PropTypes.object),
  loadingExterno: PropTypes.bool,
  onEditarProyecto: PropTypes.func,
  onEliminarProyecto: PropTypes.func,
  onToggleEtapaProyecto: PropTypes.func,
};