// <!-- ========================================================== -->
// <!-- HOOK - BASE DATOS DIARIO (src/hooks/useDiarioManager.jsx) -->
// <!-- ========================================================== -->

/* eslint-disable no-unused-vars */
import { useEffect, useState } from 'react';
import { db } from '../dbconfig/firebase';
import { collection, onSnapshot, doc, addDoc, updateDoc, deleteDoc } from 'firebase/firestore';
import { useAuth } from '../context/AuthContext';
import Swal from 'sweetalert2';

// Constantes extraídas de tu server.js original
const ESTADOS_ANIMO = ['Con energía', 'Desarrollo tranqui', 'Lluvia y relax', 'Caos mental'];
const ESTADOS_AVANCE = ['Iniciada', 'En curso', 'Pausada', 'Completada', 'Cancelada'];

const mostrarMensaje = (icono, titulo, texto) => {
  return Swal.fire({ icon: icono, title: titulo, text: texto, confirmButtonText: 'Aceptar' });
};

const validarDiario = (registro) => {
  if (!registro.id_tarea) return 'Es obligatorio seleccionar un proyecto o tarea.';
  if (!registro.id_etapa) return 'Es obligatorio seleccionar una etapa del proyecto.'; // <-- NUEVO
  if (registro.estado_animo && !ESTADOS_ANIMO.includes(registro.estado_animo)) return 'Seleccioná un estado de ánimo válido.';
  if (registro.estado_avance && !ESTADOS_AVANCE.includes(registro.estado_avance)) return 'Seleccioná un estado de avance válido.';
  if (registro.resumen_dia !== undefined && typeof registro.resumen_dia !== 'string') return 'El resumen debe ser un texto.';
  return null;
};

export const useDiarioManager = () => {
  const { usuario } = useAuth();
  const [dataDiario, setDataDiario] = useState([]);
  const [cargaDiario, setCargaDiario] = useState(true);

  // READ: Escuchamos el diario en tiempo real
  useEffect(() => {
    if (!usuario?.uid) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setDataDiario([]);
      setCargaDiario(false);
      return;
    }

    const rutaDiario = collection(db, 'usuario', usuario.uid, 'diario');
    
    const unsubscribe = onSnapshot(rutaDiario, (snapshot) => {
      const registros = snapshot.docs.map((documento) => ({
        id: documento.id,
        ...documento.data(),
      }));
      
      // Opcional: ordenar por fecha descendente si querés ver lo más nuevo primero
      const registrosOrdenados = registros.sort((a, b) => new Date(b.fecha) - new Date(a.fecha));
      
      setDataDiario(registrosOrdenados);
      setCargaDiario(false);
    }, (error) => {
      console.error('Error al leer el diario:', error);
      setCargaDiario(false);
      mostrarMensaje('error', 'No se pudo cargar el diario', 'Revisá tu conexión e intentá nuevamente.');
    });

    return () => unsubscribe();
  }, [usuario?.uid]);

  // CREATE: Guardar un nuevo registro en el diario
  const agregarDiario = async (registro) => {
    if (!usuario?.uid) {
      await mostrarMensaje('warning', 'Sesión no disponible', 'Iniciá sesión para guardar en el diario.');
      return { exito: false, error: 'No autenticado' };
    }

    const errorValidacion = validarDiario(registro);
    if (errorValidacion) {
      await mostrarMensaje('warning', 'Revisá los datos', errorValidacion);
      return { exito: false, error: errorValidacion };
    }

    const referenciaDiario = collection(db, 'usuario', usuario.uid, 'diario');

    try {
      const docRef = await addDoc(referenciaDiario, {
        id_tarea: registro.id_tarea,
        id_etapa: registro.id_etapa,
        fecha: registro.fecha || new Date().toISOString(),
        estado_animo: registro.estado_animo || '',
        estado_avance: registro.estado_avance || '',
        resumen_dia: registro.resumen_dia?.trim() || ''
      });

      await mostrarMensaje('success', '¡Registro guardado!', 'Tu avance de hoy se guardó correctamente.');
      return { exito: true, id: docRef.id };
    } catch (error) {
      console.error('Error al guardar en el diario:', error);
      await mostrarMensaje('error', 'Error al guardar', 'No se pudo guardar tu registro.');
      return { exito: false, error: error.message };
    }
  };

  // UPDATE: Actualizar un registro existente
  const actualizarDiario = async (id, datosActualizados) => {
    if (!usuario?.uid) return { exito: false, error: 'No autenticado' };

    // Evitamos que modifiquen el ID foráneo accidentalmente por acá
    const {id: idIgnorado2, ...datos } = datosActualizados ?? {};
    
    const camposPermitidos = ['id_tarea', 'id_etapa', 'estado_animo', 'estado_avance', 'resumen_dia', 'fecha'];
    const camposRecibidos = Object.keys(datos);

    if (camposRecibidos.some((campo) => !camposPermitidos.includes(campo))) {
      await mostrarMensaje('warning', 'Datos no permitidos', 'Se enviaron campos que no se pueden modificar.');
      return { exito: false, error: 'Campos no permitidos' };
    }

    try {
      const referenciaRegistro = doc(db, 'usuario', usuario.uid, 'diario', id);
      await updateDoc(referenciaRegistro, datos);

      await mostrarMensaje('success', '¡Actualizado!', 'El registro fue modificado correctamente.');
      return { exito: true };
    } catch (error) {
      console.error('Error al actualizar el diario:', error);
      await mostrarMensaje('error', 'Error al actualizar', 'No se pudieron guardar los cambios.');
      return { exito: false, error: error.message };
    }
  };

  // DELETE: Eliminar un registro
  const eliminarDiario = async (id) => {
    if (!usuario?.uid) return { exito: false, error: 'No autenticado' };

    const resultado = await Swal.fire({
      icon: 'warning',
      title: '¿Borrar registro?',
      text: 'Esta acción no se puede deshacer.',
      showCancelButton: true,
      confirmButtonColor: '#FC4A1A',
      cancelButtonColor: '#6c757d',
      confirmButtonText: 'Sí, borrar',
      cancelButtonText: 'Cancelar'
    });

    if (!resultado.isConfirmed) return { exito: false, error: 'Cancelado por el usuario' };

    try {
      const referenciaRegistro = doc(db, 'usuario', usuario.uid, 'diario', id);
      await deleteDoc(referenciaRegistro);

      await mostrarMensaje('success', 'Borrado', 'El registro se eliminó de tu diario.');
      return { exito: true };
    } catch (error) {
      console.error('Error al eliminar del diario:', error);
      await mostrarMensaje('error', 'Error al eliminar', 'No se pudo borrar el registro.');
      return { exito: false, error: error.message };
    }
  };

  return {
    dataDiario,
    cargaDiario,
    agregarDiario,
    actualizarDiario,
    eliminarDiario,
  };
};