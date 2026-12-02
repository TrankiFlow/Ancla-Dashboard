// ==========================================================
// MINICOMPONENTE: MODAL REUTILIZABLE (src/components/ui/ModalTf.jsx)
// ==========================================================
// Descripción: Contenedor modal dinámico y genérico para Ancla Dashboard.
// Permite mostrar cualquier contenido (formularios, vistas rápidas, etc.)
// encima de la pantalla actual sin estirar el layout ni depender de una
// vista específica.
//
// Props:
// - isOpen (boolean): Controla si el modal está visible.
// - onClose (function): Función que se ejecuta al cerrar el modal.
// - title (string): Título opcional en la cabecera del modal.
// - maxWidth (string): Clase de ancho máximo de Tailwind (ej: "max-w-lg", "max-w-2xl").
// - children (node): Contenido interno del modal.
// ==========================================================

import { X } from 'lucide-react';
import { useEffect } from 'react';
import { bloquearScrollPagina, liberarScrollPagina } from '../../utils/scrollLock';

export function ModalTf({
  isOpen,
  onClose,
  title = '',
  maxWidth = 'max-w-2xl',
  children,
}) {
  // Bloquea el scroll de la página de atrás mientras el modal está abierto
  useEffect(() => {
    if (!isOpen) return;

    bloquearScrollPagina();
    return () => {
      liberarScrollPagina();
    };
  }, [isOpen]);

  // Si no está abierto, no renderiza nada en el DOM
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs overscroll-none"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      {/* Caja del modal: detenemos la propagación para que un clic adentro no lo cierre */}
      <div
        className={`bg-card text-body-text border border-border-base rounded-2xl w-full ${maxWidth} shadow-2xl overflow-hidden flex flex-col max-h-[88vh]`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Cabecera del modal (solo se muestra si hay título o botón de cierre) */}
        <div className="px-5 py-4 border-b border-border-base flex items-center justify-between gap-3 shrink-0">
          <h3 className="font-bold text-lg m-0 text-body-text">
            {title}
          </h3>

          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar modal"
            className="p-1.5 rounded-full hover:bg-(--bs-border-color)/25 text-body-text cursor-pointer transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {/* Cuerpo scrolleable con scroll aislado (`overscroll-contain`) */}
        <div className="p-5 overflow-y-auto overscroll-contain flex-1">
          {children}
        </div>
      </div>
    </div>
  );
}