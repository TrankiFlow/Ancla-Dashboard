// ==========================================================
// HELPER DE MODO DEMO (src/utils/demoHelper.js)
// Avisa al visitante que sus cambios se guardan solo en memoria.
// ==========================================================
import Swal from 'sweetalert2';
import { auth } from '../dbconfig/firebase';

export const avisarModoDemo = () => {
  // Si hay un usuario logueado, no hace falta avisar nada
  if (auth.currentUser) return;

  Swal.fire({
    toast: true,
    position: 'top-end',
    icon: 'info',
    title: 'Guardado en memoria (Modo Libre)',
    text: 'Iniciá sesión desde el menú para conservar tus datos.',
    showConfirmButton: false,
    timer: 4000,
    timerProgressBar: true,
  });
};