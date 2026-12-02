// ==========================================================
// BLOQUEO GLOBAL DE SCROLL (src/utils/scrollLock.js)
// ==========================================================
// Descripción:
// - Administra un contador de bloqueos activos para que múltiples
//   capas superpuestas (ej. ModalTf + modal de búsqueda o Sidebar
//   en móvil) no pisen ni liberen el scroll del <body> antes de
//   que se cierren todas.
// ==========================================================

let bloqueosActivos = 0;
let overflowAnterior = '';

/**
 * Bloquea el scroll de la página principal mientras haya al menos
 * un modal o menú superpuesto abierto.
 */
export function bloquearScrollPagina() {
  if (typeof document === 'undefined') return;

  if (bloqueosActivos === 0) {
    overflowAnterior = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
  }

  bloqueosActivos += 1;
}

/**
 * Libera un bloqueo de scroll y restaura el estilo original del
 * <body> únicamente cuando ya no quedan capas bloqueando.
 */
export function liberarScrollPagina() {
  if (typeof document === 'undefined') return;

  bloqueosActivos = Math.max(0, bloqueosActivos - 1);

  if (bloqueosActivos === 0) {
    document.body.style.overflow = overflowAnterior;
    overflowAnterior = '';
  }
}