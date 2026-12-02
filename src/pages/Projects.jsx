// ==========================================================
// PÁGINA: PROYECTOS (src/pages/Projects.jsx)
// ==========================================================
// Responsabilidad:
// - Coordinar la vista principal de Proyectos (/projects) y
//   centralizar `useProyectosManager` para que `ReporteProyectos`
//   y `FormProyectos` compartan el mismo estado en Modo Libre y
//   en Firestore.
// - Filtrar los datos del hook a las categorías laborales y de marca
//   ('Laboral', 'TrankiFlow', 'Tengoku'), dejando 'Personal' para la
//   sección Hábitos/Personal.
// ==========================================================

import { useMemo, useState } from 'react';
import { Plus } from 'lucide-react';

import { useProyectosManager } from '../hooks/useProyectosManager';
import {
  CATEGORIAS_PROYECTOS,
  filtrarProyectosActivos,
  resumirProyectosPorCategoria,
} from '../utils/calculos';
import { ModalTf } from '../components/ui/ModalTf';
import FormProyectos from '../components/form/FormProyectos';
import ReporteProyectos from '../components/reports/ReporteProyectos';
import { BannerCard } from '../components/ui/Cards';

export default function Projects() {
  const {
    dataProyectos,
    cargaProyectos,
    agregarProyecto,
    actualizarProyecto,
    eliminarProyecto,
    toggleEtapaProyecto,
  } = useProyectosManager();

  const [modalAbierto, setModalAbierto] = useState(false);
  const [proyectoEnEdicion, setProyectoEnEdicion] = useState(null);
  const [categoriaFiltro, setCategoriaFiltro] = useState('Todas');

  const proyectosSeccion = useMemo(
    () => filtrarProyectosActivos(dataProyectos),
    [dataProyectos]
  );

  const resumen = useMemo(
    () => resumirProyectosPorCategoria(proyectosSeccion),
    [proyectosSeccion]
  );

  const proyectosVisibles = useMemo(() => {
    if (categoriaFiltro === 'Todas') return proyectosSeccion;
    return proyectosSeccion.filter((p) => p.categoria === categoriaFiltro);
  }, [proyectosSeccion, categoriaFiltro]);

  const handleAbrirNuevo = () => {
    setProyectoEnEdicion(null);
    setModalAbierto(true);
  };

  const handleAbrirEditar = (proyecto) => {
    setProyectoEnEdicion(proyecto);
    setModalAbierto(true);
  };

  const handleCerrarModal = () => {
    setModalAbierto(false);
    setProyectoEnEdicion(null);
  };

  const textoDesglose = resumen.desglose
    .map(({ categoria, cantidad }) => `${cantidad} ${categoria}`)
    .join(', ');

  return (
    <section id="proyectos" className="w-full pb-12">
      <BannerCard
        badgeText="Proyectos"
        title="Proyectos & etapas en marcha"
        subtitle={
          <>
            Tenés <strong>{resumen.total}</strong>{' '}
            {resumen.total === 1 ? 'proyecto activo' : 'proyectos activos'}
            {textoDesglose ? ` — ${textoDesglose}.` : '.'}
          </>
        }
        icon="🚀"
      />

      <div className="flex justify-between items-start md:items-end flex-wrap gap-3 mb-4">
        <div>
        {['Todas', ...CATEGORIAS_PROYECTOS].map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setCategoriaFiltro(cat)}
            className={`px-3 py-1.5 rounded-full text-xs font-bold border transition-colors cursor-pointer ${
              categoriaFiltro === cat
                ? 'bg-primary text-[#12211D] border-primary'
                : 'bg-card text-body-text/80 border-border-base hover:text-body-text'
            }`}
          >
            {cat}
          </button>
        ))}
        </div>

        <button
          type="button"
          onClick={handleAbrirNuevo}
          className="px-4 py-2.5 rounded-xl bg-primary text-[#12211D] font-extrabold flex items-center gap-2 cursor-pointer shadow-sm hover:opacity-95 transition-opacity"
        >
          <Plus size={18} /> Nuevo proyecto
        </button>
      </div>

      <ReporteProyectos
        proyectos={proyectosVisibles}
        loadingExterno={cargaProyectos}
        onEditarProyecto={handleAbrirEditar}
        onEliminarProyecto={eliminarProyecto}
        onToggleEtapaProyecto={toggleEtapaProyecto}
      />

      <ModalTf
        isOpen={modalAbierto}
        onClose={handleCerrarModal}
        title={proyectoEnEdicion ? 'Editar proyecto' : 'Nuevo proyecto'}
        maxWidth="max-w-2xl"
      >
        <FormProyectos
          key={proyectoEnEdicion?.id || 'nuevo-proyecto'}
          proyectoInicial={proyectoEnEdicion}
          proyectosExistentes={dataProyectos}
          onAgregarProyecto={agregarProyecto}
          onActualizarProyecto={actualizarProyecto}
          onEliminarProyecto={eliminarProyecto}
          onSuccess={handleCerrarModal}
        />
      </ModalTf>
    </section>
  );
}