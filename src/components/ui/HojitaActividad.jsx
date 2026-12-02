// ==========================================================
// COMPONENTE: HojitaActividad (src/components/ui/HojitaActividad.jsx)
// ==========================================================
// Responsabilidad:
// - Mostrar una franja discreta debajo del formulario diario.
// - Si hay un foco guardado de HOY: muestra en qué estás trabajando
//   y te recuerda cerrar la jornada al final del día.
// - Si el foco guardado es de un día ANTERIOR: te avisa qué
//   trabajaste ayer para retomar sin perder el hilo.
// - Si no hay foco activo: muestra el mensaje cálido por defecto.
// - Si hubo una acción reciente (`ultimaActividad`), la suma en chiquito.
// ==========================================================

import { useActividad } from '../../context/ActividadContext';
import { toDateKey } from '../../utils/calculos';

export function HojitaActividad() {
  const { focoActivo, ultimaActividad } = useActividad();
  const hoyKey = toDateKey(new Date());

  // Verificamos si el foco guardado corresponde al día de hoy
  const esDeHoy = focoActivo?.fecha === hoyKey;

  return (
    <div className="mt-4 px-4 py-2.5 rounded-xl border border-border-base/30 bg-body-bg/40 text-center text-xs text-body-text/80 font-nota flex flex-col gap-1">
      {focoActivo ? (
        esDeHoy ? (
          <p className="m-0 leading-relaxed">
            🌿 Ahora estás trabajando en{' '}
            <strong className="text-primary font-semibold">
              {focoActivo.proyecto}
            </strong>
            {focoActivo.etapa ? (
              <>
                {' '}
                — <span className="italic">{focoActivo.etapa}</span>
              </>
            ) : null}
            . Recordá cerrar la jornada al final del día.
          </p>
        ) : (
          <p className="m-0 leading-relaxed">
            🌿 Ayer trabajaste en{' '}
            <strong className="text-warning font-semibold">
              {focoActivo.proyecto}
            </strong>
            {focoActivo.etapa ? (
              <>
                {' '}
                — <span className="italic">{focoActivo.etapa}</span>
              </>
            ) : null}
            . ¿Seguimos con esto o arrancamos algo nuevo?
          </p>
        )
      ) : (
        <p className="m-0 leading-relaxed">
          🌿 Tus ideas, proyectos y citas se guardan para que no se pierdan. 🌿
        </p>
      )}

      {ultimaActividad && (
        <p className="m-0 text-[11px] text-body-text/60">
          Último movimiento ({ultimaActividad.hora}): {ultimaActividad.mensaje}
        </p>
      )}
    </div>
  );
}