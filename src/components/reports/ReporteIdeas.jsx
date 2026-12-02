// ==========================================================
// REPORTE: STICKY NOTES DE IDEAS (src/components/reports/ReporteIdeas.jsx)
// ==========================================================
// Responsabilidad:
// - Renderizar las ideas ordenadas alfabéticamente en grilla de
//   notas (`CardPostStick`) y confirmar antes de eliminar.
// - Usar `ideasExternas`, `loadingExterno` y `onEliminarIdea`
//   cuando vienen desde `IdeasBacklog`, con `useIdeasManager` solo
//   como respaldo si se monta de forma independiente.
// ==========================================================

import PropTypes from 'prop-types';
import Swal from 'sweetalert2';
import { CardPostStick } from '../ui/Cards';
import { useIdeasManager } from '../../hooks/useIdeasManager';

export default function ReporteIdeas({
  onEditarIdea = null,
  ideasExternas = null,
  loadingExterno = false,
  onEliminarIdea = null,
}) {
  const manager = useIdeasManager();

  const listaBase = Array.isArray(ideasExternas) ? ideasExternas : manager.dataIdeas;
  const cargando = Array.isArray(ideasExternas) ? loadingExterno : manager.cargaIdeas;
  const borrarIdea = onEliminarIdea || manager.eliminarIdea;

  // Ordenamos alfabéticamente sin mutar el array original
  const ideasOrdenadas = [...listaBase].sort((a, b) =>
    String(a.tarea || '').localeCompare(String(b.tarea || ''), 'es', {
      sensitivity: 'base',
    })
  );

  // Pide confirmación y borra la idea seleccionada
  const handleConfirmarEliminar = async (idea) => {
    const confirmacion = await Swal.fire({
      icon: 'warning',
      title: '¿Eliminar esta idea?',
      text: `Se va a borrar "${idea.tarea}" de tu tablero de ideas.`,
      showCancelButton: true,
      confirmButtonColor: '#FC4A1A',
      cancelButtonColor: '#6c757d',
      confirmButtonText: 'Sí, eliminar',
      cancelButtonText: 'Cancelar',
    });

    if (confirmacion.isConfirmed) {
      await borrarIdea(idea.id);
    }
  };

  if (cargando) {
    return (
      <p className="text-center py-6 opacity-70 text-sm m-0">
        Cargando ideas...
      </p>
    );
  }

  if (ideasOrdenadas.length === 0) {
    return (
      <div className="bg-body-bg border border-border-base rounded-2xl p-6 text-center text-body-text">
        <p className="text-sm font-semibold m-0">
          Todavía no hay ideas en el tablero 💡
        </p>
        <p className="text-xs opacity-75 mt-1 mb-0">
          Capturá una al vuelo desde la izquierda o creá una completa con &ldquo;+ Nueva idea&rdquo;.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5 pt-2">
      {ideasOrdenadas.map((idea, index) => (
        <CardPostStick
          key={idea.id}
          titulo={idea.tarea}
          detalle={idea.detalle_idea}
          indice={index}
          onEditar={() => onEditarIdea && onEditarIdea(idea)}
          onEliminar={() => handleConfirmarEliminar(idea)}
        />
      ))}
    </div>
  );
}

ReporteIdeas.propTypes = {
  onEditarIdea: PropTypes.func,
  ideasExternas: PropTypes.array,
  loadingExterno: PropTypes.bool,
  onEliminarIdea: PropTypes.func,
};