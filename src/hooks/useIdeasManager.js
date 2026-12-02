// ==========================================================
// HOOK - BASE DE DATOS DE IDEAS (src/hooks/useIdeasManager.js)
//
// Maneja las ideas del backlog según el estado de sesión:
//   - Sin sesión (Modo Libre): muestra ideas de ejemplo desde
//     MOCK_DATA y guarda los cambios solo en memoria (con aviso).
//   - Con sesión (Firebase): escucha en tiempo real la colección
//     del usuario en Firestore y guarda/edita/borra con transacciones.
// ==========================================================

/* eslint-disable no-unused-vars */
import { useEffect, useState } from 'react';
import { db } from '../dbconfig/firebase';
import { collection, onSnapshot, doc, runTransaction } from 'firebase/firestore';
import { useAuth } from '../context/AuthContext';
import { MOCK_DATA } from '../data/mockAncla';
import { avisarModoDemo } from '../utils/demoHelper';
import Swal from 'sweetalert2';

// Categorías permitidas para validar una idea antes de guardarla
const CATEGORIAS_VALIDAS = [
  'Laboral',
  'Personal',
  'Estudio',
  'Entretenimiento',
  'Tengoku',
  'TrankiFlow',
  'Evento',
];

// Niveles de prioridad permitidos (1 = alta, 2 = media, 3 = baja)
const PRIORIDADES_VALIDAS = [1, 2, 3];

// Helper centralizado para mostrar alertas con SweetAlert2
const mostrarMensaje = (icono, titulo, texto) => {
  return Swal.fire({
    icon: icono,
    title: titulo,
    text: texto,
    confirmButtonText: 'Aceptar',
  });
};

// Quita tildes, espacios extra y pasa a minúsculas para comparar nombres
// y evitar duplicados por mayúsculas o acentos.
const normalizarNombre = (nombre) => {
  return nombre
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
    .replace(/\s+/g, ' ')
    .toLocaleLowerCase('es-AR');
};

// Valida que el título/nombre de la idea exista y no supere 100 caracteres
const validarNombre = (nombre) => {
  if (typeof nombre !== 'string' || !nombre.trim()) {
    return 'El nombre de la idea es obligatorio.';
  }
  if (nombre.trim().length > 100) {
    return 'El nombre no puede superar los 100 caracteres.';
  }
  return null;
};

// Valida categoría, prioridad y tipo del detalle antes de guardar
const validarIdea = (idea) => {
  if (!CATEGORIAS_VALIDAS.includes(idea.categoria)) {
    return 'Seleccioná una categoría válida.';
  }
  const prioridad = Number(idea.prioridad ?? 2);
  if (!PRIORIDADES_VALIDAS.includes(prioridad)) {
    return 'Seleccioná una prioridad válida.';
  }
  if (idea.detalle_idea !== undefined && typeof idea.detalle_idea !== 'string') {
    return 'El detalle debe ser un texto.';
  }
  return null;
};

// Arma la referencia al documento que reserva el nombre normalizado del usuario
// para impedir que se repita el mismo nombre entre proyectos e ideas.
const obtenerReferenciaNombre = (uid, nombre) => {
  const nombreNormalizado = normalizarNombre(nombre);
  const nombreId = encodeURIComponent(nombreNormalizado);
  return doc(db, 'usuario', uid, 'nombres', nombreId);
};

export const useIdeasManager = () => {
  const { usuario } = useAuth();

  // Ideas en memoria para el Modo Libre (cuando no hay sesión iniciada).
  // Se inicializan directo acá para no llamar setState de forma sincrónica
  // dentro de un useEffect.
  const [ideasDemo, setIdeasDemo] = useState(() => MOCK_DATA.ideas || []);

  // Ideas reales traídas desde Firestore cuando hay un usuario logueado
  const [ideasCloud, setIdeasCloud] = useState([]);

  // Indica si está cargando. Si no hay usuario, arranca en false porque
  // los datos de ejemplo ya están disponibles al instante.
  const [cargaIdeas, setCargaIdeas] = useState(() => Boolean(usuario?.uid));

  const esModoLibre = !usuario?.uid;

  // Exponemos siempre "dataIdeas" con la misma forma que espera la pantalla:
  // si no hay usuario, usa ideasDemo; si está logueada, usa ideasCloud.
  const dataIdeas = esModoLibre ? ideasDemo : ideasCloud;

  // Escucha en tiempo real las ideas del usuario en Firestore cuando hay sesión.
  // Si no hay usuario, no hace falta suscribirse ni llamar setState acá.
  useEffect(() => {
    if (!usuario?.uid) {
      return;
    }

    const rutaIdeas = collection(db, 'usuario', usuario.uid, 'ideas');

    const unsubscribe = onSnapshot(
      rutaIdeas,
      (snapshot) => {
        const ideas = snapshot.docs.map((documento) => ({
          id: documento.id,
          ...documento.data(),
        }));
        setIdeasCloud(ideas);
        setCargaIdeas(false);
      },
      (error) => {
        console.error('Error al leer ideas:', error);
        setCargaIdeas(false);
        mostrarMensaje(
          'error',
          'No se pudieron cargar las ideas',
          'Revisá tu conexión e intentá nuevamente.'
        );
      }
    );

    // Limpia la suscripción de Firestore al desmontar o cambiar de usuario
    return () => unsubscribe();
  }, [usuario?.uid]);

  // Crea una idea: en memoria si está en Modo Libre, o en Firestore si tiene sesión
  const agregarIdea = async (idea) => {
    const errorNombre = validarNombre(idea?.tarea);
    if (errorNombre) {
      await mostrarMensaje('warning', 'Revisá el nombre', errorNombre);
      return { exito: false, error: errorNombre };
    }

    const errorIdea = validarIdea(idea);
    if (errorIdea) {
      await mostrarMensaje('warning', 'Revisá los datos', errorIdea);
      return { exito: false, error: errorIdea };
    }

    const tarea = idea.tarea.trim();
    const nuevaIdeaNormalizada = {
      tarea,
      fecha_alta: idea.fecha_alta || new Date().toLocaleDateString('en-CA'),
      detalle_idea: idea.detalle_idea?.trim() || '',
      categoria: idea.categoria,
      prioridad: Number(idea.prioridad ?? 2),
      Convertir_a_tarea: idea.Convertir_a_tarea || false,
      etapas: idea.etapas || [],
    };

    // --- MODO LIBRE (sin sesión): guarda solo en memoria y avisa ---
    if (esModoLibre) {
      const yaExiste = dataIdeas.some(
        (item) => normalizarNombre(item.tarea || '') === normalizarNombre(tarea)
      );
      if (yaExiste) {
        const mensaje = 'Ya existe un proyecto o una idea con ese nombre.';
        await mostrarMensaje('warning', 'Nombre en uso', mensaje);
        return { exito: false, error: mensaje };
      }

      const idLocal = `demo-idea-${Date.now()}`;
      setIdeasDemo((prev) => [{ id: idLocal, ...nuevaIdeaNormalizada }, ...prev]);
      avisarModoDemo();
      return { exito: true, id: idLocal };
    }

    // --- USUARIO LOGUEADO: guarda en Firestore con transacción ---
    const referenciaIdeas = collection(db, 'usuario', usuario.uid, 'ideas');
    const referenciaIdea = doc(referenciaIdeas);
    const referenciaNombre = obtenerReferenciaNombre(usuario.uid, tarea);

    try {
      await runTransaction(db, async (transaccion) => {
        const nombreExistente = await transaccion.get(referenciaNombre);
        if (nombreExistente.exists()) throw new Error('NOMBRE_DUPLICADO');

        transaccion.set(referenciaIdea, nuevaIdeaNormalizada);

        transaccion.set(referenciaNombre, {
          tipo: 'idea',
          nombre: tarea,
          normalizado: normalizarNombre(tarea),
          referenciaId: referenciaIdea.id,
        });
      });

      await mostrarMensaje(
        'success',
        '¡Idea guardada!',
        'La idea se guardó correctamente en el backlog.'
      );
      return { exito: true, id: referenciaIdea.id };
    } catch (error) {
      const duplicado = error.message === 'NOMBRE_DUPLICADO';
      const mensaje = duplicado
        ? 'Ya existe un proyecto o una idea con ese nombre.'
        : 'No se pudo guardar la idea.';
      await mostrarMensaje(
        duplicado ? 'warning' : 'error',
        duplicado ? 'Nombre en uso' : 'Error al guardar',
        mensaje
      );
      return { exito: false, error: mensaje };
    }
  };

  // Edita una idea existente: en memoria si está en Modo Libre, o en Firestore con sesión
  const actualizarIdea = async (id, datosActualizados) => {
    const { id: idIgnorado, ...datos } = datosActualizados ?? {};
    const camposPermitidos = [
      'tarea',
      'detalle_idea',
      'categoria',
      'prioridad',
      'fecha_alta',
      'Convertir_a_tarea',
      'etapas',
    ];
    const camposRecibidos = Object.keys(datos);

    if (camposRecibidos.some((campo) => !camposPermitidos.includes(campo))) {
      await mostrarMensaje(
        'warning',
        'Datos no permitidos',
        'Se enviaron campos que no se pueden modificar.'
      );
      return { exito: false, error: 'Campos no permitidos' };
    }

    // Validamos el nombre si se está editando
    if (datos.tarea !== undefined) {
      const errorNombre = validarNombre(datos.tarea);
      if (errorNombre) {
        await mostrarMensaje('warning', 'Revisá el nombre', errorNombre);
        return { exito: false, error: errorNombre };
      }
      datos.tarea = datos.tarea.trim();
    }

    // Validamos categoría y prioridad si vienen en la actualización
    if (datos.categoria !== undefined && !CATEGORIAS_VALIDAS.includes(datos.categoria)) {
      await mostrarMensaje('warning', 'Revisá la categoría', 'Seleccioná una categoría válida.');
      return { exito: false, error: 'Categoría inválida' };
    }

    if (datos.prioridad !== undefined) {
      const prioNum = Number(datos.prioridad);
      if (!PRIORIDADES_VALIDAS.includes(prioNum)) {
        await mostrarMensaje('warning', 'Revisá la prioridad', 'Seleccioná una prioridad válida.');
        return { exito: false, error: 'Prioridad inválida' };
      }
      datos.prioridad = prioNum;
    }

    // --- MODO LIBRE: actualiza en memoria y avisa ---
    if (esModoLibre) {
      const ideaActual = ideasDemo.find((item) => item.id === id);
      if (!ideaActual) return { exito: false, error: 'IDEA_NO_EXISTE' };

      if (datos.tarea) {
        const nuevoNorm = normalizarNombre(datos.tarea);
        const duplicado = ideasDemo.some(
          (item) => item.id !== id && normalizarNombre(item.tarea || '') === nuevoNorm
        );
        if (duplicado) {
          const mensaje = 'Ya existe una idea con ese nombre.';
          await mostrarMensaje('warning', 'Nombre en uso', mensaje);
          return { exito: false, error: mensaje };
        }
      }

      setIdeasDemo((prev) =>
        prev.map((item) => (item.id === id ? { ...item, ...datos } : item))
      );
      avisarModoDemo();
      return { exito: true };
    }

    // --- USUARIO LOGUEADO: actualiza en Firestore y reasigna reserva de nombre si cambió ---
    const referenciaIdea = doc(db, 'usuario', usuario.uid, 'ideas', id);

    try {
      await runTransaction(db, async (transaccion) => {
        const ideaActual = await transaccion.get(referenciaIdea);
        if (!ideaActual.exists()) throw new Error('IDEA_NO_EXISTE');

        const nombreAnterior = ideaActual.data().tarea || '';
        const nombreNuevo = datos.tarea ?? nombreAnterior;
        const normAnterior = normalizarNombre(nombreAnterior);
        const normNuevo = normalizarNombre(nombreNuevo);

        // Si cambió el nombre normalizado, verificamos que el nuevo esté libre y movemos la reserva
        if (datos.tarea && normNuevo !== normAnterior) {
          const refNombreViejo = obtenerReferenciaNombre(usuario.uid, nombreAnterior);
          const refNombreNuevo = obtenerReferenciaNombre(usuario.uid, nombreNuevo);

          const docNombreNuevo = await transaccion.get(refNombreNuevo);
          if (docNombreNuevo.exists()) throw new Error('NOMBRE_DUPLICADO');

          const docNombreViejo = await transaccion.get(refNombreViejo);
          if (
            docNombreViejo.exists() &&
            docNombreViejo.data().tipo === 'idea' &&
            docNombreViejo.data().referenciaId === id
          ) {
            transaccion.delete(refNombreViejo);
          }

          transaccion.set(refNombreNuevo, {
            tipo: 'idea',
            nombre: nombreNuevo,
            normalizado: normNuevo,
            referenciaId: id,
          });
        }

        transaccion.update(referenciaIdea, datos);
      });

      await mostrarMensaje(
        'success',
        '¡Idea actualizada!',
        'Los cambios se guardaron correctamente.'
      );
      return { exito: true };
    } catch (error) {
      const duplicado = error.message === 'NOMBRE_DUPLICADO';
      await mostrarMensaje(
        duplicado ? 'warning' : 'error',
        duplicado ? 'Nombre en uso' : 'Error al actualizar',
        duplicado
          ? 'Ya existe un proyecto o una idea con ese nombre.'
          : 'No se pudieron guardar los cambios.'
      );
      return { exito: false, error: error.message };
    }
  };

  // Elimina una idea: en memoria si está en Modo Libre, o en Firestore con sesión
  const eliminarIdea = async (id) => {
    const idea = dataIdeas.find((item) => item.id === id);
    if (!idea) {
      await mostrarMensaje(
        'warning',
        'No encontrada',
        'No encontramos la idea seleccionada.'
      );
      return { exito: false, error: 'No encontrada' };
    }

    // --- MODO LIBRE: borra en memoria y avisa ---
    if (esModoLibre) {
      setIdeasDemo((prev) => prev.filter((item) => item.id !== id));
      avisarModoDemo();
      return { exito: true };
    }

    // --- USUARIO LOGUEADO: borra idea y reserva de nombre en Firestore ---
    const referenciaIdea = doc(db, 'usuario', usuario.uid, 'ideas', id);
    const referenciaNombre = obtenerReferenciaNombre(usuario.uid, idea.tarea);

    try {
      await runTransaction(db, async (transaccion) => {
        const ideaActual = await transaccion.get(referenciaIdea);
        const nombreActual = await transaccion.get(referenciaNombre);

        if (!ideaActual.exists()) throw new Error('IDEA_NO_EXISTE');

        if (
          nombreActual.exists() &&
          nombreActual.data().tipo === 'idea' &&
          nombreActual.data().referenciaId === id
        ) {
          transaccion.delete(referenciaNombre);
        }

        transaccion.delete(referenciaIdea);
      });

      await mostrarMensaje(
        'success',
        'Idea eliminada',
        'Se borró correctamente de tu backlog.'
      );
      return { exito: true };
    } catch (error) {
      await mostrarMensaje(
        'error',
        'Error al eliminar',
        'No se pudo eliminar la idea.'
      );
      return { exito: false, error: error.message };
    }
  };

  return {
    dataIdeas,
    cargaIdeas,
    agregarIdea,
    actualizarIdea,
    eliminarIdea,
  };
};