// ==========================================================
// HOOK - BASE DE DATOS DE PROYECTOS (src/hooks/useProyectosManager.js)
//
// Maneja los proyectos según el estado de sesión:
//   - Sin sesión (Modo Libre): muestra proyectos de ejemplo desde
//     MOCK_DATA y guarda los cambios solo en memoria (con aviso).
//   - Con sesión (Firebase): escucha en tiempo real la colección
//     del usuario en Firestore y guarda/edita/borra con transacciones.
// ==========================================================

/* eslint-disable no-unused-vars */
import { useEffect, useState } from 'react';
import { db } from '../dbconfig/firebase';
import {
  collection,
  query,
  where,
  getDocs,
  onSnapshot,
  doc,
  runTransaction,
} from 'firebase/firestore';
import { useAuth } from '../context/AuthContext';
import { MOCK_DATA } from '../data/mockAncla';
import { avisarModoDemo } from '../utils/demoHelper';
import Swal from 'sweetalert2';

const CATEGORIAS_VALIDAS = [
  'Laboral',
  'Tengoku',
  'TrankiFlow',
  'Personal',
  'Estudio',
  'Entretenimiento',
  'Evento',
];

const PRIORIDADES_VALIDAS = [1, 2, 3];

const mostrarMensaje = (icono, titulo, texto) => {
  return Swal.fire({
    icon: icono,
    title: titulo,
    text: texto,
    confirmButtonText: 'Aceptar',
  });
};

const normalizarNombre = (nombre) => {
  return nombre
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
    .replace(/\s+/g, ' ')
    .toLocaleLowerCase('es-AR');
};

const validarNombre = (nombre) => {
  if (typeof nombre !== 'string' || !nombre.trim()) {
    return 'El nombre del proyecto es obligatorio.';
  }

  if (nombre.trim().length > 100) {
    return 'El nombre no puede superar los 100 caracteres.';
  }

  return null;
};

const validarProyecto = (proyecto) => {
  if (!CATEGORIAS_VALIDAS.includes(proyecto.categoria)) {
    return 'Seleccioná una categoría válida.';
  }

  const prioridad = Number(proyecto.prioridad ?? 2);

  if (!PRIORIDADES_VALIDAS.includes(prioridad)) {
    return 'Seleccioná una prioridad válida.';
  }

  if (
    proyecto.detalle !== undefined &&
    typeof proyecto.detalle !== 'string'
  ) {
    return 'El detalle debe ser un texto.';
  }

  if (!Array.isArray(proyecto.etapas) || proyecto.etapas.length === 0) {
    return 'El proyecto debe tener al menos una etapa.';
  }

  return null;
};

const obtenerReferenciaNombre = (uid, nombre) => {
  const nombreNormalizado = normalizarNombre(nombre);
  const nombreId = encodeURIComponent(nombreNormalizado);
  return doc(db, 'usuario', uid, 'nombres', nombreId);
};

export const useProyectosManager = () => {
  const { usuario } = useAuth();

  // Proyectos en memoria para el Modo Libre (cuando no hay sesión iniciada)
  const [proyectosDemo, setProyectosDemo] = useState(
    () => MOCK_DATA.proyectos || []
  );

  // Proyectos reales traídos desde Firestore cuando hay sesión iniciada
  const [proyectosCloud, setProyectosCloud] = useState([]);

  // Si no hay usuario, los datos demo ya están listos sin esperar lectura
  const [cargaProyectos, setCargaProyectos] = useState(() =>
    Boolean(usuario?.uid)
  );

  const esModoLibre = !usuario?.uid;
  const dataProyectos = esModoLibre ? proyectosDemo : proyectosCloud;

  // READ: escucha en tiempo real los proyectos del usuario en Firestore
  useEffect(() => {
    if (!usuario?.uid) {
      return;
    }

    const rutaProyectos = collection(
      db,
      'usuario',
      usuario.uid,
      'proyectos'
    );

    const unsubscribe = onSnapshot(
      rutaProyectos,
      (snapshot) => {
        const proyectos = snapshot.docs.map((documento) => ({
          id: documento.id,
          ...documento.data(),
        }));

        setProyectosCloud(proyectos);
        setCargaProyectos(false);
      },
      (error) => {
        console.error('Error al leer proyectos:', error);
        setCargaProyectos(false);
        mostrarMensaje(
          'error',
          'No se pudieron cargar los proyectos',
          'Revisá tu conexión e intentá nuevamente.'
        );
      }
    );

    return () => unsubscribe();
  }, [usuario?.uid]);

  // CREATE: guarda en memoria si está en Modo Libre, o en Firestore si tiene sesión
  const agregarProyecto = async (proyecto) => {
    const errorNombre = validarNombre(proyecto?.tarea);
    if (errorNombre) {
      await mostrarMensaje('warning', 'Revisá el nombre', errorNombre);
      return { exito: false, error: errorNombre };
    }

    const errorProyecto = validarProyecto(proyecto);
    if (errorProyecto) {
      await mostrarMensaje('warning', 'Revisá los datos', errorProyecto);
      return { exito: false, error: errorProyecto };
    }

    const tarea = proyecto.tarea.trim();
    const nuevoProyectoNormalizado = {
      tarea,
      fecha_alta:
        proyecto.fecha_alta || new Date().toLocaleDateString('en-CA'),
      detalle: proyecto.detalle?.trim() || '',
      categoria: proyecto.categoria,
      prioridad: Number(proyecto.prioridad ?? 2),
      etapas: Array.isArray(proyecto.etapas)
        ? proyecto.etapas.map((etapa, index) => ({
            id: etapa.id || `${Date.now()}-${index}`,
            nombre: String(etapa.nombre || '').trim(),
            completada: Boolean(etapa.completada),
          }))
        : [],
    };

    // --- MODO LIBRE ---
    if (esModoLibre) {
      const yaExiste = dataProyectos.some(
        (p) =>
          normalizarNombre(p.tarea || '') === normalizarNombre(tarea)
      );
      if (yaExiste) {
        const mensaje = 'Ya existe un proyecto o una idea con ese nombre.';
        await mostrarMensaje('warning', 'Nombre en uso', mensaje);
        return { exito: false, error: mensaje };
      }

      const idLocal = `demo-proy-${Date.now()}`;
      setProyectosDemo((prev) => [
        { id: idLocal, ...nuevoProyectoNormalizado },
        ...prev,
      ]);
      avisarModoDemo();
      return { exito: true, id: idLocal };
    }

    // --- USUARIO LOGUEADO ---
    const referenciaProyectos = collection(
      db,
      'usuario',
      usuario.uid,
      'proyectos'
    );
    const referenciaProyecto = doc(referenciaProyectos);
    const referenciaNombre = obtenerReferenciaNombre(usuario.uid, tarea);

    try {
      await runTransaction(db, async (transaccion) => {
        const nombreExistente = await transaccion.get(referenciaNombre);
        if (nombreExistente.exists()) {
          throw new Error('NOMBRE_DUPLICADO');
        }

        transaccion.set(referenciaProyecto, nuevoProyectoNormalizado);

        transaccion.set(referenciaNombre, {
          tipo: 'proyecto',
          nombre: tarea,
          normalizado: normalizarNombre(tarea),
          referenciaId: referenciaProyecto.id,
        });
      });

      await mostrarMensaje(
        'success',
        '¡Proyecto creado!',
        'El proyecto se guardó correctamente.'
      );

      return { exito: true, id: referenciaProyecto.id };
    } catch (error) {
      console.error('Error al agregar proyecto:', error);
      const duplicado = error.message === 'NOMBRE_DUPLICADO';
      const mensaje = duplicado
        ? 'Ya existe un proyecto o una idea con ese nombre.'
        : 'No se pudo guardar el proyecto. Revisá la conexión y los permisos.';

      await mostrarMensaje(
        duplicado ? 'warning' : 'error',
        duplicado ? 'Nombre en uso' : 'Error al guardar',
        mensaje
      );

      return { exito: false, error: mensaje };
    }
  };

  // UPDATE: modifica un proyecto en memoria (Modo Libre) o en Firestore
  const actualizarProyecto = async (id, datosActualizados) => {
    const {
      tarea: nombreIgnorado,
      id: idIgnorado,
      ...datos
    } = datosActualizados ?? {};

    const camposPermitidos = [
      'detalle',
      'categoria',
      'prioridad',
      'fecha_alta',
      'etapas',
    ];

    const camposRecibidos = Object.keys(datos);

    if (camposRecibidos.some((campo) => !camposPermitidos.includes(campo))) {
      const mensaje = 'Se enviaron campos que no se pueden modificar.';
      await mostrarMensaje('warning', 'Datos no permitidos', mensaje);
      return { exito: false, error: mensaje };
    }

    if (
      datos.categoria !== undefined &&
      !CATEGORIAS_VALIDAS.includes(datos.categoria)
    ) {
      const mensaje = 'Seleccioná una categoría válida.';
      await mostrarMensaje('warning', 'Categoría inválida', mensaje);
      return { exito: false, error: mensaje };
    }

    if (datos.prioridad !== undefined) {
      datos.prioridad = Number(datos.prioridad);

      if (!PRIORIDADES_VALIDAS.includes(datos.prioridad)) {
        const mensaje = 'Seleccioná una prioridad válida.';
        await mostrarMensaje('warning', 'Prioridad inválida', mensaje);
        return { exito: false, error: mensaje };
      }
    }

    if (datos.detalle !== undefined && typeof datos.detalle !== 'string') {
      const mensaje = 'El detalle debe ser un texto.';
      await mostrarMensaje('warning', 'Detalle inválido', mensaje);
      return { exito: false, error: mensaje };
    }

    if (datos.etapas !== undefined && !Array.isArray(datos.etapas)) {
      const mensaje = 'Las etapas deben ser una lista válida.';
      await mostrarMensaje('warning', 'Etapas inválidas', mensaje);
      return { exito: false, error: mensaje };
    }

    if (Object.keys(datos).length === 0) {
      const mensaje = 'No hay cambios para guardar.';
      await mostrarMensaje('info', 'Sin cambios', mensaje);
      return { exito: false, error: mensaje };
    }

    // --- MODO LIBRE ---
    if (esModoLibre) {
      const existe = proyectosDemo.some((item) => item.id === id);
      if (!existe) {
        return { exito: false, error: 'PROYECTO_NO_EXISTE' };
      }

      setProyectosDemo((prev) =>
        prev.map((item) => (item.id === id ? { ...item, ...datos } : item))
      );
      avisarModoDemo();
      return { exito: true };
    }

    // --- USUARIO LOGUEADO ---
    const referenciaProyecto = doc(
      db,
      'usuario',
      usuario.uid,
      'proyectos',
      id
    );

    try {
      await runTransaction(db, async (transaccion) => {
        const proyectoActual = await transaccion.get(referenciaProyecto);
        if (!proyectoActual.exists()) {
          throw new Error('PROYECTO_NO_EXISTE');
        }
        transaccion.update(referenciaProyecto, datos);
      });

      await mostrarMensaje(
        'success',
        '¡Proyecto actualizado!',
        'Los cambios se guardaron correctamente.'
      );

      return { exito: true };
    } catch (error) {
      console.error('Error al actualizar proyecto:', error);
      const mensaje =
        error.message === 'PROYECTO_NO_EXISTE'
          ? 'El proyecto ya no existe o fue eliminado.'
          : 'No se pudieron guardar los cambios.';

      await mostrarMensaje('error', 'Error al actualizar', mensaje);
      return { exito: false, error: mensaje };
    }
  };

  // DELETE: elimina un proyecto en memoria (Modo Libre) o en Firestore (si no tiene historial)
  const eliminarProyecto = async (id) => {
    const proyecto = dataProyectos.find((item) => item.id === id);
    if (!proyecto) {
      const mensaje = 'No encontramos el proyecto seleccionado.';
      await mostrarMensaje('warning', 'Proyecto no encontrado', mensaje);
      return { exito: false, error: mensaje };
    }

    // --- MODO LIBRE ---
    if (esModoLibre) {
      setProyectosDemo((prev) => prev.filter((item) => item.id !== id));
      avisarModoDemo();
      return { exito: true };
    }

    // --- USUARIO LOGUEADO ---
    try {
      const rutaDiario = collection(db, 'usuario', usuario.uid, 'diario');
      const consultaPorId = query(rutaDiario, where('id_tarea', '==', id));
      const consultaPorNombre = query(
        rutaDiario,
        where('id_tarea', '==', proyecto.tarea)
      );

      const [registrosPorId, registrosPorNombre] = await Promise.all([
        getDocs(consultaPorId),
        getDocs(consultaPorNombre),
      ]);

      if (!registrosPorId.empty || !registrosPorNombre.empty) {
        const mensaje =
          'No se puede eliminar: el proyecto tiene registros asociados en el diario.';
        await mostrarMensaje(
          'warning',
          'El proyecto tiene historial',
          mensaje
        );
        return { exito: false, error: mensaje };
      }

      const referenciaProyecto = doc(
        db,
        'usuario',
        usuario.uid,
        'proyectos',
        id
      );
      const referenciaNombre = obtenerReferenciaNombre(
        usuario.uid,
        proyecto.tarea
      );

      await runTransaction(db, async (transaccion) => {
        const proyectoActual = await transaccion.get(referenciaProyecto);
        const nombreActual = await transaccion.get(referenciaNombre);

        if (!proyectoActual.exists()) {
          throw new Error('PROYECTO_NO_EXISTE');
        }

        if (
          nombreActual.exists() &&
          nombreActual.data().tipo === 'proyecto' &&
          nombreActual.data().referenciaId === id
        ) {
          transaccion.delete(referenciaNombre);
        }

        transaccion.delete(referenciaProyecto);
      });

      await mostrarMensaje(
        'success',
        'Proyecto eliminado',
        'El proyecto se eliminó correctamente.'
      );

      return { exito: true };
    } catch (error) {
      console.error('Error al eliminar proyecto:', error);
      const mensaje =
        error.message === 'PROYECTO_NO_EXISTE'
          ? 'El proyecto ya fue eliminado.'
          : 'No se pudo eliminar el proyecto. Intentá nuevamente.';

      await mostrarMensaje('error', 'Error al eliminar', mensaje);
      return { exito: false, error: mensaje };
    }
  };

  // Alterna el estado completada de una etapa en el proyecto indicado
  const toggleEtapaProyecto = async (proyectoId, etapaId) => {
    const proyecto = dataProyectos.find((p) => p.id === proyectoId);
    if (!proyecto) return { exito: false, error: 'Proyecto no encontrado' };

    const etapasActualizadas = (proyecto.etapas || []).map((etapa) => {
      if (etapa.id === etapaId) {
        return { ...etapa, completada: !etapa.completada };
      }
      return etapa;
    });

    return await actualizarProyecto(proyectoId, { etapas: etapasActualizadas });
  };

  return {
    dataProyectos,
    cargaProyectos,
    agregarProyecto,
    actualizarProyecto,
    eliminarProyecto,
    toggleEtapaProyecto,
  };
};