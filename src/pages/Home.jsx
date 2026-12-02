// ============================================================
// COMPONENTE: Home (Vista Principal del Dashboard - Ancla)
// Estructura:
// - Izquierda: FormTareaDiaria (carga y cierre de jornada)
// - Derecha (3 tarjetas sin presión):
//     1) Agenda y radar de mañana
//     2) En foco (avance logrado + última etapa registrada en diario)
//     3) Sugerencias para hoy (continuar envión + rescatar por prioridad y días sin ver)
// - Abajo: ReporteHome (franja de hábitos + 3 columnas: Trabajo, Personal, Ideas)
// ============================================================

import { useMemo } from 'react';
import TareaDiaria from '../components/form/FormTareaDiaria';
import { ReporteHome } from '../components/reports/ReporteHome';

import { useProyectosManager } from '../hooks/useProyectosManager';
import { useIdeasManager } from '../hooks/useIdeasManager';

export default function Home() {
  const { dataProyectos = [] } = useProyectosManager();
  const { dataIdeas = [] } = useIdeasManager();

  // Proyectos separados por foco (Trabajo/Marca vs Personal) y ordenados por prioridad
  const proyectosBacklog = useMemo(
    () =>
      dataProyectos
        .filter((p) => ['Laboral', 'Tengoku', 'TrankiFlow'].includes(p.categoria))
        .sort((a, b) => (a.prioridad || 2) - (b.prioridad || 2)),
    [dataProyectos]
  );

  const proyectosCasa = useMemo(
    () =>
      dataProyectos
        .filter((p) => ['Personal', 'Estudio', 'Entretenimiento'].includes(p.categoria))
        .sort((a, b) => (a.prioridad || 2) - (b.prioridad || 2)),
    [dataProyectos]
  );

  return (
    <div className="w-full px-0">
      {/* ========================================================== */}
      {/* ARRIBA: BLOQUE PRINCIPAL DE JORNADA + KPIs A ANCHO COMPLETO */}
      {/* ========================================================== */}
      <div className="w-full">
        <TareaDiaria />
      </div>
    

      {/* ========================================================== */}
      {/* ABAJO: HÁBITOS + 3 COLUMNAS (TRABAJO | PERSONAL | IDEAS) */}
      {/* ========================================================== */}
      <ReporteHome
        proyectosBacklog={proyectosBacklog}
        proyectosCasa={proyectosCasa}
        ideas={dataIdeas}
      />
    </div>
  );
}