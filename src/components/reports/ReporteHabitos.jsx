// ==========================================================
// COMPONENTE: ReporteHabitos (src/components/reports/ReporteHabitos.jsx)
// ==========================================================
// Responsabilidad:
// - Renderizar el KPI de progreso diario de hábitos.
// - Listar las tarjetas de hábitos con ícono grande sin cajita
//   (estilo Home) y acciones rápidas con <Boton>.
// ==========================================================

import PropTypes from 'prop-types';
import {
  Plus,
  Check,
  Minus,
  Pencil,
  Eye,
  EyeOff,
} from 'lucide-react';
import { Boton } from '../ui/ButtonsBadge';
import { IconoHabito } from '../../utils/iconos';

export default function ReporteHabitos({
  habitos = [],
  cargaHabitos = false,
  resumenHabitos,
  mostrarOcultos = false,
  onToggleMostrarOcultos,
  onRegistrarAvance,
  onEditarHabito,
  onAlternarOcultar,
}) {
  return (
    <>
      {/* MINI KPI DE CUMPLIMIENTO DIARIO */}
      <div className="bg-body-bg border border-border-base/60 rounded-xl p-3.5 flex flex-col gap-2">
        <div className="flex items-center justify-between text-xs font-bold">
          <span>Progreso de hoy</span>
          <span className="px-2.5 py-0.5 rounded-full bg-(--tf-soft-lima) text-[#12211D]">
            {resumenHabitos.completadosHoy} / {resumenHabitos.totalVisibles} ({resumenHabitos.porcentajeHoy}%)
          </span>
        </div>
        <div className="w-full bg-border-base/40 h-2 rounded-full overflow-hidden">
          <div
            className="bg-primary h-full transition-all duration-300"
            style={{ width: `${resumenHabitos.porcentajeHoy}%` }}
          />
        </div>

        {resumenHabitos.habitosOcultosCount > 0 && (
          <div className="flex justify-end pt-1">
            <Boton
              type="button"
              variant="ghost"
              onClick={onToggleMostrarOcultos}
              className="p-1! text-[11px]! font-semibold! text-body-text/70! hover:text-primary! inline-flex items-center gap-1"
            >
              {mostrarOcultos ? (
                <>
                  <EyeOff size={12} /> Ocultar hábitos pausados ({resumenHabitos.habitosOcultosCount})
                </>
              ) : (
                <>
                  <Eye size={12} /> Ver hábitos ocultos ({resumenHabitos.habitosOcultosCount})
                </>
              )}
            </Boton>
          </div>
        )}
      </div>

      {/* LISTADO DE TARJETAS DE HÁBITOS */}
      {cargaHabitos ? (
        <p className="text-center text-xs opacity-70 py-6 m-0">
          Cargando hábitos...
        </p>
      ) : habitos.length === 0 ? (
        <div className="bg-body-bg border border-border-base rounded-xl p-5 text-center">
          <p className="text-sm font-semibold m-0">
            No hay hábitos visibles para mostrar
          </p>
          <p className="text-xs opacity-70 mt-1 mb-0">
            Creá uno nuevo con &ldquo;+ Nuevo hábito&rdquo; o revisá los ocultos.
          </p>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {habitos.map((habito) => {
            const esContador = habito.meta > 1;

            return (
              <article
                key={habito.id}
                className={`rounded-xl p-3.5 border transition-colors flex items-center justify-between gap-3 ${
                  habito.cumplidoHoy
                    ? 'bg-(--tf-soft-lima)/25 border-primary/50'
                    : 'bg-body-bg border-border-base'
                } ${habito.oculto ? 'opacity-65' : ''}`}
              >
                {/* Ícono grande sin cajita (estilo Home) + Nombre + Descripción / Meta */}
                <div className="flex items-start gap-3 min-w-0">
                  <Boton
                    type="button"
                    variant="ghost"
                    onClick={() => onRegistrarAvance(habito, 1)}
                    title={`Sumar avance hoy (${habito.nombre})`}
                    aria-label={`Sumar avance hoy para ${habito.nombre}`}
                    className="p-1! shrink-0 flex items-center justify-center rounded-lg!"
                  >
                    <IconoHabito
                      id={habito.icono}
                      size={34}
                      strokeWidth={2}
                      className={habito.cumplidoHoy ? 'text-success' : 'text-primary'}
                    />
                  </Boton>

                  <div className="min-w-0">
                    <h3 className="text-sm font-bold m-0 truncate">
                      {habito.nombre}
                    </h3>
                    {habito.descripcion && (
                      <p className="text-xs text-body-text/75 mt-0.5 mb-0">
                        {habito.descripcion}
                      </p>
                    )}
                    {esContador && (
                      <span className="inline-block text-[11px] font-bold mt-1 text-primary">
                        Hoy: {habito.valorHoy} / {habito.meta}{' '}
                        {habito.unidad || 'veces'}
                      </span>
                    )}
                  </div>
                </div>

                {/* Acciones de 1 clic + editar + ocultar usando <Boton> */}
                <div className="flex items-center gap-1.5 shrink-0">
                  {esContador ? (
                    <>
                      <Boton
                        type="button"
                        variant="ghost"
                        onClick={() => onRegistrarAvance(habito, -1)}
                        disabled={habito.valorHoy <= 0}
                        title="Restar 1"
                        aria-label={`Restar 1 a ${habito.nombre}`}
                        className="p-2! rounded-xl! border border-border-base bg-card! text-body-text! disabled:opacity-35!"
                      >
                        <Minus size={14} />
                      </Boton>
                      <Boton
                        type="button"
                        variant="primary"
                        onClick={() => onRegistrarAvance(habito, 1)}
                        title="Sumar 1 hoy"
                        aria-label={`Sumar 1 hoy a ${habito.nombre}`}
                        className="px-2.5! py-2! rounded-xl! font-bold! text-xs! inline-flex items-center gap-1"
                      >
                        <Plus size={14} /> 1
                      </Boton>
                    </>
                  ) : (
                    <Boton
                      type="button"
                      variant={habito.cumplidoHoy ? 'primary' : 'ghost'}
                      onClick={() => onRegistrarAvance(habito, 1)}
                      title={
                        habito.cumplidoHoy
                          ? 'Marcado hoy (clic para desmarcar)'
                          : 'Marcar como hecho hoy'
                      }
                      className={`px-3! py-2! rounded-xl! text-xs! font-bold! inline-flex items-center gap-1 transition-colors ${
                        habito.cumplidoHoy
                          ? 'bg-primary! text-[#12211D]!'
                          : 'bg-card! text-body-text! border border-border-base hover:border-primary'
                      }`}
                    >
                      <Check size={14} />
                      <span>{habito.cumplidoHoy ? 'Hoy lo hice' : 'Marcar'}</span>
                    </Boton>
                  )}

                  <Boton
                    type="button"
                    variant="ghost"
                    onClick={() => onEditarHabito(habito)}
                    title="Editar hábito"
                    aria-label={`Editar hábito ${habito.nombre}`}
                    className="p-2! rounded-xl! border border-border-base bg-card! text-primary! hover:opacity-80"
                  >
                    <Pencil size={14} />
                  </Boton>

                  <Boton
                    type="button"
                    variant="ghost"
                    onClick={() => onAlternarOcultar(habito.id, !habito.oculto)}
                    title={habito.oculto ? 'Mostrar hábito' : 'Ocultar hábito'}
                    aria-label={habito.oculto ? `Mostrar ${habito.nombre}` : `Ocultar ${habito.nombre}`}
                    className="p-2! rounded-xl! border border-border-base bg-card! text-body-text/70! hover:text-body-text!"
                  >
                    {habito.oculto ? <Eye size={14} /> : <EyeOff size={14} />}
                  </Boton>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </>
  );
}

ReporteHabitos.propTypes = {
  habitos: PropTypes.array,
  cargaHabitos: PropTypes.bool,
  resumenHabitos: PropTypes.object.isRequired,
  mostrarOcultos: PropTypes.bool,
  onToggleMostrarOcultos: PropTypes.func.isRequired,
  onRegistrarAvance: PropTypes.func.isRequired,
  onEditarHabito: PropTypes.func.isRequired,
  onAlternarOcultar: PropTypes.func.isRequired,
};