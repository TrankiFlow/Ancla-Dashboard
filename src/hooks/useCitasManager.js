// ==========================================================
// SECCIÓN: HOOK GESTOR DE CITAS Y EVENTOS (src/hooks/useCitasManager.js)
//
// Soporta dos modos:
//   - Sin sesión (Modo Libre): muestra eventos de ejemplo desde
//     MOCK_DATA.events y guarda cambios solo en memoria con aviso.
//   - Con sesión (Firebase): escucha en tiempo real la subcolección
//     `usuario/{uid}/citas` ordenada por `fecha_inicio` y guarda,
//     edita o borra en Firestore.
// ==========================================================
import { useState, useEffect } from 'react';
import {
  collection,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  orderBy,
} from 'firebase/firestore';
import { db } from '../dbconfig/firebase';
import { useAuth } from '../context/AuthContext';
import { MOCK_DATA } from '../data/mockAncla';
import Swal from 'sweetalert2';

// Aviso suave cuando el visitante modifica datos sin sesión iniciada
const avisarModoDemo = () => {
  Swal.fire({
    icon: 'info',
    title: 'Modo Libre (en memoria)',
    text: 'Los cambios se aplican solo mientras navegás. Iniciá sesión para guardar en la nube.',
    timer: 1800,
    showConfirmButton: false,
  });
};

// Ordena citas por fecha_inicio ascendente (útil para carga inicial y altas)
const ordenarPorFechaInicio = (lista = []) => {
  return [...lista].sort((a, b) =>
    String(a?.fecha_inicio || '').localeCompare(String(b?.fecha_inicio || ''))
  );
};

export function useCitasManager() {
  const { usuario } = useAuth();

  // Eventos de ejemplo en memoria para el Modo Libre (sin iniciar sesión)
  const [citasDemo, setCitasDemo] = useState(() =>
    ordenarPorFechaInicio(MOCK_DATA.events || [])
  );

  // Citas reales de Firestore cuando hay sesión iniciada
  const [citasCloud, setCitasCloud] = useState([]);

  // Solo muestra carga activa si hay usuario logueado esperando Firestore
  const [loading, setLoading] = useState(() => Boolean(usuario?.uid));

  const esModoLibre = !usuario?.uid;
  const dataCitas = esModoLibre ? citasDemo : citasCloud;

  // Escucha en tiempo real la subcolección 'citas' del usuario cuando hay sesión
  useEffect(() => {
    if (!usuario?.uid) {
      return;
    }

    const rutaCitas = collection(db, 'usuario', usuario.uid, 'citas');
    const q = query(rutaCitas, orderBy('fecha_inicio', 'asc'));

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const citas = snapshot.docs.map((documento) => ({
          id: documento.id,
          ...documento.data(),
        }));
        setCitasCloud(citas);
        setLoading(false);
      },
      (error) => {
        console.error('Error al obtener citas: ', error);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [usuario?.uid]);

  // Agregar una nueva cita: en memoria (Modo Libre) o en Firestore (con sesión)
  const agregarCita = async (nuevaCita) => {
    const citaConFecha = {
      ...nuevaCita,
      createdAt: new Date().toISOString(),
    };

    if (esModoLibre) {
      const idLocal = `demo-ev-${Date.now()}`;
      setCitasDemo((prev) =>
        ordenarPorFechaInicio([{ id: idLocal, ...citaConFecha }, ...prev])
      );
      avisarModoDemo();
      return { exito: true, id: idLocal };
    }

    try {
      const rutaCitas = collection(db, 'usuario', usuario.uid, 'citas');
      const docRef = await addDoc(rutaCitas, citaConFecha);
      Swal.fire({
        icon: 'success',
        title: '¡Cita guardada!',
        text: 'El evento se registró correctamente.',
        timer: 1500,
        showConfirmButton: false,
      });
      return { exito: true, id: docRef.id };
    } catch (error) {
      console.error('Error al agregar cita: ', error);
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: 'No se pudo guardar la cita.',
      });
      return { exito: false };
    }
  };

  // Actualizar una cita existente: mantiene el orden en Modo Libre para no saltar la tarjeta
  const actualizarCita = async (id, datosActualizados) => {
    if (esModoLibre) {
      setCitasDemo((prev) =>
        prev.map((cita) => (cita.id === id ? { ...cita, ...datosActualizados } : cita))
      );
      avisarModoDemo();
      return { exito: true };
    }

    try {
      const citaRef = doc(db, 'usuario', usuario.uid, 'citas', id);
      await updateDoc(citaRef, datosActualizados);
      Swal.fire({
        icon: 'success',
        title: '¡Actualizado!',
        text: 'La cita se modificó correctamente.',
        timer: 1500,
        showConfirmButton: false,
      });
      return { exito: true };
    } catch (error) {
      console.error('Error al actualizar cita: ', error);
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: 'No se pudo actualizar la cita.',
      });
      return { exito: false };
    }
  };

  // Eliminar una cita: en memoria (Modo Libre) o en Firestore (con sesión)
  const eliminarCita = async (id) => {
    if (esModoLibre) {
      setCitasDemo((prev) => prev.filter((cita) => cita.id !== id));
      avisarModoDemo();
      return { exito: true };
    }

    try {
      const citaRef = doc(db, 'usuario', usuario.uid, 'citas', id);
      await deleteDoc(citaRef);
      Swal.fire({
        icon: 'success',
        title: 'Eliminado',
        text: 'La cita fue borrada.',
        timer: 1500,
        showConfirmButton: false,
      });
      return { exito: true };
    } catch (error) {
      console.error('Error al eliminar cita: ', error);
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: 'No se pudo eliminar la cita.',
      });
      return { exito: false };
    }
  };

  return {
    dataCitas,
    loading,
    agregarCita,
    actualizarCita,
    eliminarCita,
  };
}