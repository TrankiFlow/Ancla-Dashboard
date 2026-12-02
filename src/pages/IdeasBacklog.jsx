// ==========================================================
// PÁGINA DE IDEAS (src/pages/Ideas.jsx)
// ==========================================================
// Responsabilidad:
// - Centralizar `useIdeasManager` y `useProyectosManager` para que
//   captura rápida, listado de *sticky notes* y formulario completo
//   compartan exactamente el mismo estado en Modo Libre y en Firestore.
// - Gestionar el modal del formulario completo y bloquear el scroll
//   del fondo mientras esté abierto.
// ==========================================================

import { useState, useEffect } from 'react';
import { Plus, Lightbulb, Sparkles, X } from 'lucide-react';
import { BannerCard } from '../components/ui/Cards';
import { Boton } from '../components/ui/ButtonsBadge';
import FormIdeasRapidas from '../components/form/FormIdeasRapidas';
import FormIdeas from '../components/form/FormIdeas';
import ReporteIdeas from '../components/reports/ReporteIdeas';
import { useIdeasManager } from '../hooks/useIdeasManager';
import { useProyectosManager } from '../hooks/useProyectosManager';
import { bloquearScrollPagina, liberarScrollPagina } from '../utils/scrollLock';

export default function IdeasBacklog() {
  const {
    dataIdeas,
    cargaIdeas,
    agregarIdea,
    actualizarIdea,
    eliminarIdea,
  } = useIdeasManager();

  const { dataProyectos, agregarProyecto } = useProyectosManager();

  // null = modal cerrado | {} = crear nueva idea completa | objeto idea = editar/convertir
  const [ideaEnModal, setIdeaEnModal] = useState(null);

  const modalAbierto = ideaEnModal !== null;

  // Bloquea el scroll del fondo mientras el modal está abierto
  useEffect(() => {
    if (!modalAbierto) return;
    bloquearScrollPagina();
    return () => {
      liberarScrollPagina();
    };
  }, [modalAbierto]);

  const abrirNuevaIdeaCompleta = () => {
    setIdeaEnModal({});
  };

  const abrirEditarIdea = (idea) => {
    setIdeaEnModal(idea);
  };

  const cerrarModal = () => {
    setIdeaEnModal(null);
  };

  return (
    <div className="w-full flex flex-col gap-5">
      <BannerCard
        badgeText="Ideas & Backlog"
        title="Que ninguna idea se pierda 💡"
        subtitle="Anotalas al vuelo sin frenarte y maduralas a proyecto cuando tengan forma."
        icon="💡"
      />

      {/* LAYOUT EN 2 COLUMNAS: CAPTURA RÁPIDA (IZQ) / STICKY NOTES (DER) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* COLUMNA IZQUIERDA: CAPTURA RÁPIDA */}
        <section className="lg:col-span-4 bg-card text-body-text border border-border-base rounded-2xl p-5 shadow-sm flex flex-col gap-3">
          <div>
            <h2 className="text-lg font-bold m-0 flex items-center gap-2">
              <Sparkles size={19} className="text-primary shrink-0" />
              <span>Captura rápida</span>
            </h2>
            <p className="text-xs text-body-text/75 mt-1 mb-0">
              Escribí la idea como te venga y guardala al toque.
            </p>
          </div>

          <FormIdeasRapidas
            ideasExistentes={dataIdeas}
            proyectosExistentes={dataProyectos}
            onAgregarIdea={agregarIdea}
          />
        </section>

        {/* COLUMNA DERECHA: BOTÓN + NUEVA IDEA Y STICKY NOTES */}
        <section className="lg:col-span-8 bg-card text-body-text border border-border-base rounded-2xl p-5 shadow-sm flex flex-col gap-4">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div className="flex items-center gap-2">
              <Lightbulb size={20} className="text-primary shrink-0" />
              <h2 className="text-lg font-bold m-0">Tus ideas</h2>
            </div>

            <Boton
              type="button"
              variant="primary"
              onClick={abrirNuevaIdeaCompleta}
              className="px-3.5 py-2 text-xs font-bold inline-flex items-center gap-1.5"
            >
              <Plus size={15} />
              <span>Nueva idea</span>
            </Boton>
          </div>

          <ReporteIdeas
            ideasExternas={dataIdeas}
            loadingExterno={cargaIdeas}
            onEditarIdea={abrirEditarIdea}
            onEliminarIdea={eliminarIdea}
          />
        </section>
      </div>

      {/* MODAL PARA FORMULARIO COMPLETO DE IDEAS (CREAR / EDITAR / CONVERTIR) */}
      {modalAbierto && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs overscroll-none"
          onClick={cerrarModal}
        >
          <div
            className="bg-card text-body-text border border-border-base/40 rounded-2xl w-full max-w-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-4 border-b border-border-base/30 flex justify-between items-center shrink-0">
              <span className="font-bold text-sm">
                {ideaEnModal?.id ? 'Editar / Madurar Idea' : 'Nueva Idea Completa'}
              </span>
              <Boton
                type="button"
                variant="secondary"
                onClick={cerrarModal}
                className="p-1.5"
                title="Cerrar ventana"
              >
                <X size={18} />
              </Boton>
            </div>

            <div className="p-5 overflow-y-auto overscroll-contain">
              <FormIdeas
                key={ideaEnModal?.id || 'nueva-idea'}
                ideaInicial={ideaEnModal?.id ? ideaEnModal : null}
                ideasExistentes={dataIdeas}
                proyectosExistentes={dataProyectos}
                onAgregarIdea={agregarIdea}
                onActualizarIdea={actualizarIdea}
                onEliminarIdea={eliminarIdea}
                onAgregarProyecto={agregarProyecto}
                onSuccess={cerrarModal}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
