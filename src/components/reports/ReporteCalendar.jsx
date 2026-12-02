// ==========================================================
// REPORTE: CALENDARIO / AGENDA (src/components/reports/ReporteCalendar.jsx)
//
// Muestra el listado de citas o eventos del día/selección y permite
// completar/desmarcar, editar o eliminar. Usa las funciones recibidas
// desde Calendar.jsx cuando existen para que Modo Libre y Firestore
// actualicen todos el mismo estado en vivo.
// ==========================================================

import PropTypes from 'prop-types';
import { Calendar as CalendarIcon, Clock, MapPin, Pencil, Trash2, CheckCircle2 } from 'lucide-react';
import Swal from 'sweetalert2';
import { useCitasManager } from '../../hooks/useCitasManager';

export default function ReporteCalendar({
  citas = null,
  loadingExterno = false,
  titulo = 'Detalle del día',
  onEditarCita,
  onActualizarCita = null,
  onEliminarCita = null,
}) {
  // Respaldo del hook si el componente se usa de forma independiente;
  // si Calendar.jsx pasa las funciones por props, priorizamos esas.
  const manager = useCitasManager();
  const actualizar = onActualizarCita || manager.actualizarCita;
  const eliminar = onEliminarCita || manager.eliminarCita;

  const estaCargando = loadingExterno || (!Array.isArray(citas) && manager.loading);
  const listado = Array.isArray(citas) ? citas : manager.dataCitas;

  // Alterna el estado completada de una cita
  const handleCompletar = async (cita) => {
    await actualizar(cita.id, { completada: !cita.completada });
  };

  // Solicita confirmación con SweetAlert2 y elimina la cita
  const handleEliminar = async (id) => {
    const confirmacion = await Swal.fire({
      icon: 'warning',
      title: '¿Eliminar cita?',
      text: 'Esta acción no se puede deshacer.',
      showCancelButton: true,
      confirmButtonColor: '#A93A44',
      cancelButtonColor: '#6c757d',
      confirmButtonText: 'Sí, eliminar',
      cancelButtonText: 'Cancelar',
    });

    if (confirmacion.isConfirmed) {
      await eliminar(id);
    }
  };

  // Formatea fechas ISO o datetime-local de manera amigable para lectura rápida
  const formatearFechaHora = (valor) => {
    if (!valor) return '';
    const fecha = new Date(valor);
    if (Number.isNaN(fecha.getTime())) return String(valor).replace('T', ' ');
    return fecha.toLocaleString('es-AR', {
      dateStyle: 'short',
      timeStyle: 'short',
    });
  };

  if (estaCargando) {
    return (
      <div className="bg-card text-body-text border border-border-base rounded-2xl p-5 shadow-sm">
        <p className="text-sm text-body-text/70 py-4 text-center m-0">
          Cargando agenda...
        </p>
      </div>
    );
  }

  return (
    <div className="bg-card text-body-text border border-border-base rounded-2xl p-5 shadow-sm">
      <div className="flex items-center justify-between gap-2 mb-3">
        <h2 className="font-bold text-lg m-0 flex items-center gap-2">
          <CalendarIcon size={19} className="text-primary shrink-0" />
          <span>{titulo}</span>
        </h2>
        <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-(--tf-soft-lima) text-[#12211D] shrink-0">
          {listado.length} {listado.length === 1 ? 'registro' : 'registros'}
        </span>
      </div>

      {listado.length === 0 ? (
        <div className="bg-body-bg border border-border-base rounded-xl p-4 text-center">
          <p className="font-semibold text-sm m-0">Día despejado 🌿</p>
          <p className="text-xs text-body-text/70 mt-1 mb-0">
            No hay citas ni eventos cargados para esta selección.
          </p>
        </div>
      ) : (
        <div className="flex flex-col gap-2.5">
          {listado.map((cita) => (
            <article
              key={cita.id}
              className="bg-body-bg border border-border-base rounded-xl p-3.5 transition-colors"
            >
              <div className="flex items-start justify-between gap-2">
                <h3 className="text-sm font-bold m-0 flex items-center gap-1.5">
                  <CheckCircle2
                    size={15}
                    className={`shrink-0 ${
                      cita.completada ? 'text-success' : 'text-body-text/35'
                    }`}
                  />
                  <span className={cita.completada ? 'line-through opacity-60' : ''}>
                    {cita.titulo}
                  </span>
                </h3>

                {cita.categoria && (
                  <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-(--tf-soft-celeste) text-primary shrink-0">
                    {cita.categoria}
                  </span>
                )}
              </div>

              {cita.detalle && (
                <p className="text-xs text-body-text/80 mt-1.5 mb-0">
                  {cita.detalle}
                </p>
              )}

              {(cita.fecha_inicio || cita.ubicacion) && (
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-body-text/70 mt-2">
                  {cita.fecha_inicio && (
                    <span className="inline-flex items-center gap-1">
                      <Clock size={12} className="shrink-0" />
                      {formatearFechaHora(cita.fecha_inicio)}
                      {cita.fecha_fin ? ` → ${formatearFechaHora(cita.fecha_fin)}` : ''}
                    </span>
                  )}
                  {cita.ubicacion && (
                    <span className="inline-flex items-center gap-1">
                      <MapPin size={12} className="shrink-0" />
                      {cita.ubicacion}
                    </span>
                  )}
                </div>
              )}

              <div className="flex gap-2 flex-wrap mt-3 pt-2.5 border-t border-border-base/60">
                <button
                  type="button"
                  onClick={() => handleCompletar(cita)}
                  className="text-xs px-3 py-1 rounded-full border border-border-base bg-card text-body-text cursor-pointer hover:opacity-80 transition-opacity"
                >
                  {cita.completada ? 'Desmarcar' : 'Completar'}
                </button>

                {onEditarCita && (
                  <button
                    type="button"
                    onClick={() => onEditarCita(cita)}
                    className="text-xs px-3 py-1 rounded-full border border-border-base bg-card text-primary font-semibold inline-flex items-center gap-1 cursor-pointer hover:opacity-80 transition-opacity"
                  >
                    <Pencil size={12} /> Editar
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => handleEliminar(cita.id)}
                  className="text-xs px-3 py-1 rounded-full border border-border-base bg-card text-danger inline-flex items-center gap-1 cursor-pointer hover:opacity-80 transition-opacity"
                >
                  <Trash2 size={12} /> Eliminar
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

ReporteCalendar.propTypes = {
  citas: PropTypes.arrayOf(PropTypes.object),
  loadingExterno: PropTypes.bool,
  titulo: PropTypes.string,
  onEditarCita: PropTypes.func,
  onActualizarCita: PropTypes.func,
  onEliminarCita: PropTypes.func,
};

