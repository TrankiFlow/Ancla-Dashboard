// ==========================================================
// HOOK - BASE DE DATOS HÁBITOS (src/hooks/useHabitosManager.js)
//
// Soporta dos modos:
//   - Sin sesión (Modo Libre): carga hábitos de ejemplo desde
//     MOCK_DATA.habits y guarda cambios en memoria con aviso.
//   - Con sesión (Firebase): administra `usuario/{uid}/habitos`
//     en Firestore, siembra hábitos por defecto la primera vez
//     y guarda el avance diario por clave "YYYY-MM-DD" en `registros`.
// ==========================================================

import { useEffect, useRef, useState } from 'react';
import { db } from '../dbconfig/firebase';
import {
  collection,
  onSnapshot,
  doc,
  addDoc,
  updateDoc,
  deleteDoc,
  writeBatch,
} from 'firebase/firestore';
import { useAuth } from '../context/AuthContext';
import { MOCK_DATA } from '../data/mockAncla';
import { avisarModoDemo } from '../utils/demoHelper';
import Swal from 'sweetalert2';
import { toDateKey } from '../utils/calculos';
import { ICONOS_HABITOS } from '../utils/constantes';

export { ICONOS_HABITOS };

// Hábitos sugeridos por defecto para usuarios nuevos en Firestore
const HABITOS_POR_DEFECTO = [
  {
    nombre: 'Tomar agua',
    descripcion: 'Meta: 6 vasos al día',
    icono: 'droplets',
    tipo: 'contador',
    meta: 6,
    unidad: 'vasos',
    oculto: false,
    esPorDefecto: true,
  },
  {
    nombre: 'Mate con mamá',
    descripcion: 'A las 9, pausa linda para charlar',
    icono: 'mate',
    tipo: 'tilde',
    meta: 1,
    unidad: '',
    oculto: false,
    esPorDefecto: true,
  },
  {
    nombre: 'Caminar 20 min',
    descripcion: 'Tranqui, sin exigencia',
    icono: 'footprints',
    tipo: 'tilde',
    meta: 1,
    unidad: '',
    oculto: false,
    esPorDefecto: true,
  },
  {
    nombre: 'Acostarme temprano',
    descripcion: 'Descansar bien para arrancar con pila',
    icono: 'moon',
    tipo: 'tilde',
    meta: 1,
    unidad: '',
    oculto: false,
    esPorDefecto: true,
  },
];

// Normaliza un hábito de ejemplo para que siempre tenga fecha_alta y registros
const normalizarHabitoDemo = (habito, fechaHoy) => {
  const metaNum = Math.max(1, Number(habito.meta ?? 1));
  const tipo = habito.tipo || (metaNum > 1 ? 'contador' : 'tilde');

  return {
    id: habito.id,
    nombre: habito.nombre || 'Hábito de ejemplo',
    descripcion: habito.descripcion || '',
    icono: habito.icono || habito.iconKey || 'sparkles',
    tipo,
    meta: metaNum,
    unidad: tipo === 'contador' ? (habito.unidad || 'veces') : '',
    oculto: Boolean(habito.oculto),
    esPorDefecto: habito.esPorDefecto ?? true,
    fecha_alta: habito.fecha_alta || fechaHoy,
    registros: habito.registros && typeof habito.registros === 'object' ? habito.registros : {},
  };
};

// Mensaje uniforme con SweetAlert2
const mostrarMensaje = (icono, titulo, texto) => {
  return Swal.fire({
    icon: icono,
    title: titulo,
    text: texto,
    confirmButtonText: 'Aceptar',
  });
};

// Valida los campos obligatorios antes de guardar o actualizar
const validarHabito = (habito) => {
  if (!habito?.nombre || typeof habito.nombre !== 'string' || !habito.nombre.trim()) {
    return 'El nombre del hábito es obligatorio.';
  }
  if (habito.nombre.trim().length > 80) {
    return 'El nombre no puede superar los 80 caracteres.';
  }
  const metaNum = Number(habito.meta ?? 1);
  if (Number.isNaN(metaNum) || metaNum < 1 || metaNum > 50) {
    return 'La meta diaria debe ser un número entre 1 y 50.';
  }
  return null;
};

export const useHabitosManager = () => {
  const { usuario } = useAuth();
  const fechaHoyInicial = toDateKey(new Date());

  // Hábitos en memoria para el Modo Libre (sin iniciar sesión)
  const [habitosDemo, setHabitosDemo] = useState(() =>
    (MOCK_DATA.habits || []).map((h) => normalizarHabitoDemo(h, fechaHoyInicial))
  );

  // Hábitos reales traídos desde Firestore cuando hay sesión iniciada
  const [habitosCloud, setHabitosCloud] = useState([]);

  // Solo muestra carga activa si hay usuario logueado esperando datos de Firestore
  const [cargaHabitos, setCargaHabitos] = useState(() => Boolean(usuario?.uid));

  // Evita sembrar hábitos por defecto más de una vez por sesión
  const semillaEjecutadaRef = useRef(false);

  const esModoLibre = !usuario?.uid;
  const dataHabitos = esModoLibre ? habitosDemo : habitosCloud;

  // READ: escucha en tiempo real `usuario/{uid}/habitos` cuando hay sesión
  useEffect(() => {
    if (!usuario?.uid) {
      semillaEjecutadaRef.current = false;
      return;
    }

    const rutaHabitos = collection(db, 'usuario', usuario.uid, 'habitos');

    const unsubscribe = onSnapshot(
      rutaHabitos,
      async (snapshot) => {
        // Si la colección está vacía la primera vez, sembramos los hábitos por defecto
        if (snapshot.empty && !semillaEjecutadaRef.current) {
          semillaEjecutadaRef.current = true;
          try {
            const batch = writeBatch(db);
            const fechaAlta = toDateKey(new Date());

            HABITOS_POR_DEFECTO.forEach((item) => {
              const nuevoDoc = doc(rutaHabitos);
              batch.set(nuevoDoc, {
                ...item,
                fecha_alta: fechaAlta,
                registros: {},
              });
            });

            await batch.commit();
            return;
          } catch (error) {
            console.error('Error al crear hábitos iniciales:', error);
          }
        }

        const lista = snapshot.docs.map((documento) => ({
          id: documento.id,
          ...documento.data(),
        }));

        setHabitosCloud(lista);
        setCargaHabitos(false);
      },
      (error) => {
        console.error('Error al leer hábitos:', error);
        setCargaHabitos(false);
        mostrarMensaje(
          'error',
          'No se pudieron cargar los hábitos',
          'Revisá tu conexión e intentá nuevamente.'
        );
      }
    );

    return () => unsubscribe();
  }, [usuario?.uid]);

  // CREATE: crea un hábito en memoria (Modo Libre) o en Firestore (con sesión)
  const agregarHabito = async (habito) => {
    const errorValidacion = validarHabito(habito);
    if (errorValidacion) {
      await mostrarMensaje('warning', 'Revisá los datos', errorValidacion);
      return { exito: false, error: errorValidacion };
    }

    const meta = Number(habito.meta ?? 1);
    const tipo = meta > 1 ? 'contador' : 'tilde';
    const nuevoHabito = {
      nombre: habito.nombre.trim(),
      descripcion: habito.descripcion?.trim() || '',
      icono: habito.icono || 'sparkles',
      tipo,
      meta,
      unidad: tipo === 'contador' ? (habito.unidad?.trim() || 'veces') : '',
      oculto: false,
      esPorDefecto: false,
      fecha_alta: toDateKey(new Date()),
      registros: {},
    };

    if (esModoLibre) {
      const idLocal = `demo-hab-${Date.now()}`;
      setHabitosDemo((prev) => [{ id: idLocal, ...nuevoHabito }, ...prev]);
      avisarModoDemo();
      return { exito: true, id: idLocal };
    }

    try {
      const rutaHabitos = collection(db, 'usuario', usuario.uid, 'habitos');
      const docRef = await addDoc(rutaHabitos, nuevoHabito);

      await mostrarMensaje('success', '¡Hábito creado!', 'Ya lo tenés listo en tu panel diario.');
      return { exito: true, id: docRef.id };
    } catch (error) {
      console.error('Error al agregar hábito:', error);
      await mostrarMensaje('error', 'Error al guardar', 'No se pudo crear el hábito.');
      return { exito: false, error: 'Error al guardar' };
    }
  };

  // UPDATE: actualiza un hábito en memoria (Modo Libre) o en Firestore (con sesión)
  const actualizarHabito = async (id, datosActualizados) => {
    const errorValidacion = validarHabito(datosActualizados);
    if (errorValidacion) {
      await mostrarMensaje('warning', 'Revisá los datos', errorValidacion);
      return { exito: false, error: errorValidacion };
    }

    const meta = Number(datosActualizados.meta ?? 1);
    const tipo = meta > 1 ? 'contador' : 'tilde';
    const camposEditados = {
      nombre: datosActualizados.nombre.trim(),
      descripcion: datosActualizados.descripcion?.trim() || '',
      icono: datosActualizados.icono || 'sparkles',
      tipo,
      meta,
      unidad: tipo === 'contador' ? (datosActualizados.unidad?.trim() || 'veces') : '',
    };

    if (esModoLibre) {
      setHabitosDemo((prev) =>
        prev.map((item) => (item.id === id ? { ...item, ...camposEditados } : item))
      );
      avisarModoDemo();
      return { exito: true };
    }

    try {
      const refHabito = doc(db, 'usuario', usuario.uid, 'habitos', id);
      await updateDoc(refHabito, camposEditados);

      await mostrarMensaje('success', '¡Hábito actualizado!', 'Los cambios se guardaron correctamente.');
      return { exito: true };
    } catch (error) {
      console.error('Error al actualizar hábito:', error);
      await mostrarMensaje('error', 'Error al actualizar', 'No se pudieron guardar los cambios.');
      return { exito: false, error: 'Error al actualizar' };
    }
  };

  // TOGGLE / CONTADOR DIARIO: registra el avance de hoy en memoria o en Firestore
  const registrarAvanceHoy = async (habito, delta = 1) => {
    if (!habito?.id) return { exito: false };

    const claveHoy = toDateKey(new Date());
    const registrosActuales = habito.registros || {};
    const valorActual = Number(registrosActuales[claveHoy] || 0);
    const meta = Math.max(1, Number(habito.meta || 1));

    const nuevoValor =
      meta <= 1
        ? valorActual >= 1
          ? 0
          : 1
        : Math.max(0, Math.min(meta, valorActual + delta));

    if (esModoLibre) {
      setHabitosDemo((prev) =>
        prev.map((item) =>
          item.id === habito.id
            ? {
                ...item,
                registros: {
                  ...(item.registros || {}),
                  [claveHoy]: nuevoValor,
                },
              }
            : item
        )
      );
      avisarModoDemo();
      return { exito: true, valor: nuevoValor };
    }

    try {
      const refHabito = doc(db, 'usuario', usuario.uid, 'habitos', habito.id);
      await updateDoc(refHabito, {
        [`registros.${claveHoy}`]: nuevoValor,
      });
      return { exito: true, valor: nuevoValor };
    } catch (error) {
      console.error('Error al registrar avance del hábito:', error);
      return { exito: false };
    }
  };

  // OCULTAR / MOSTRAR: cambia visibilidad en memoria o en Firestore
  const alternarOcultarHabito = async (id, ocultar) => {
    const estadoOculto = Boolean(ocultar);

    if (esModoLibre) {
      setHabitosDemo((prev) =>
        prev.map((item) => (item.id === id ? { ...item, oculto: estadoOculto } : item))
      );
      avisarModoDemo();
      return { exito: true };
    }

    try {
      const refHabito = doc(db, 'usuario', usuario.uid, 'habitos', id);
      await updateDoc(refHabito, { oculto: estadoOculto });
      return { exito: true };
    } catch (error) {
      console.error('Error al cambiar visibilidad del hábito:', error);
      return { exito: false };
    }
  };

  // DELETE: elimina un hábito en memoria (Modo Libre) o en Firestore (con sesión)
  const eliminarHabito = async (id) => {
    if (esModoLibre) {
      setHabitosDemo((prev) => prev.filter((item) => item.id !== id));
      avisarModoDemo();
      return { exito: true };
    }

    try {
      const refHabito = doc(db, 'usuario', usuario.uid, 'habitos', id);
      await deleteDoc(refHabito);
      await mostrarMensaje('success', 'Hábito eliminado', 'El hábito se eliminó correctamente.');
      return { exito: true };
    } catch (error) {
      console.error('Error al eliminar hábito:', error);
      await mostrarMensaje('error', 'Error al eliminar', 'No se pudo eliminar el hábito.');
      return { exito: false, error: 'Error al eliminar' };
    }
  };

  return {
    dataHabitos,
    cargaHabitos,
    agregarHabito,
    actualizarHabito,
    registrarAvanceHoy,
    alternarOcultarHabito,
    eliminarHabito,
  };
};