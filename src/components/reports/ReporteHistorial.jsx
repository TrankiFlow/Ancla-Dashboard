// ==========================================================
// REPORTE: DIARIO Y RENDIMIENTO (src/components/reports/ReporteHistorial.jsx)
// ==========================================================
import { useDiarioManager } from '../../hooks/useDiarioManager';
import { useProyectosManager } from '../../hooks/useProyectosManager';
import { Smile } from 'lucide-react';

export default function ReporteHistorial() {
  const { dataDiario, cargaDiario } = useDiarioManager();
  const { dataProyectos } = useProyectosManager();

  if (cargaDiario) {
    return <p className="text-muted text-center py-4">Cargando registros del diario...</p>;
  }

  if (dataDiario.length === 0) {
    return <p className="text-muted text-center py-4 italic">No hay registros en el diario de rendimiento todavía.</p>;
  }

  return (
    <div className="bg-body-bg rounded-[2vw] overflow-hidden p-6 shadow-sm text-body-text">
      <h3 className="flex items-center gap-2 text-lg font-bold mb-4">
        <Smile size={20} className="text-success" /> Historial de Rendimiento & Estado de Ánimo
      </h3>
      <div className="overflow-x-auto w-full">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-gray-200/20 text-xs uppercase tracking-wider opacity-70">
              <th className="py-3 px-4 font-semibold">Fecha</th>
              <th className="py-3 px-4 font-semibold">Estado de Ánimo</th>
              <th className="py-3 px-4 font-semibold">Proyecto / Etapa</th>
              <th className="py-3 px-4 font-semibold">Avance</th>
              <th className="py-3 px-4 font-semibold">Resumen del Día</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200/10">
            {dataDiario.map((reg) => {
              // Buscamos el proyecto y la etapa correspondiente para cada registro
              const proyecto = dataProyectos.find(p => p.id === reg.id_tarea);
              const etapa = proyecto?.etapas?.find(e => e.id === reg.id_etapa);
              const nombreProyecto = proyecto ? proyecto.tarea : 'Proyecto general';
              const nombreEtapa = etapa ? etapa.nombre : null;

              return (
                <tr key={reg.id} className="hover:bg-black/5 transition-colors align-top">
                  <td className="py-3 px-4 text-xs opacity-80 whitespace-nowrap">
                    {reg.fecha ? new Date(reg.fecha).toLocaleDateString('es-AR') : '-'}
                  </td>

                  <td className="py-3 px-4">
                    <span className="inline-block px-2.5 py-1 rounded-full text-xs font-medium bg-success/20 text-success">
                      {reg.estado_animo || 'No especificado'}
                    </span>
                  </td>

                  {/* COLUMNA PROYECTO / ETAPA */}
                  <td className="py-3 px-4 text-xs">
                    <div className="font-semibold">📁 {nombreProyecto}</div>
                    {nombreEtapa && (
                      <div className="opacity-70 text-[11px] mt-0.5 ms-2">└─ 🎯 {nombreEtapa}</div>
                    )}
                  </td>

                  <td className="py-3 px-4">
                    <span className="inline-block px-2.5 py-1 rounded-full text-xs font-medium bg-info/20 text-info">
                      {reg.estado_avance || 'En curso'}
                    </span>
                  </td>

                  <td className="py-3 px-4 text-xs opacity-80">
                    {reg.resumen_dia || 'Sin resumen registrado.'}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}