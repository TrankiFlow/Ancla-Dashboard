// ==========================================================
// HOOK DE DATOS POR SECCIÓN (src/hooks/useAnclaSection.js)
//
// Centraliza la lectura y escritura de cualquier sección de Ancla
// (Proyectos, Hábitos, Agenda o Ideas) según el estado de sesión:
//   - Sin sesión (Modo Libre): carga datos locales desde MOCK_DATA
//     y guarda los cambios en memoria con un aviso suave (toast).
//   - Con sesión (Firebase): lee y escribe en Firestore bajo el UID
//     del usuario autenticado.
// ==========================================================
import { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { MOCK_DATA } from '../data/mockAncla';
import { avisarModoDemo } from '../utils/demoHelper';

/**
 * Hook personalizado para manejar datos en Modo Libre o en Firebase.
 *
 * @param {'projects' | 'habits' | 'events' | 'ideas'} sectionKey - Clave de la sección en MOCK_DATA.
 * @param {object} firebaseOps - Operaciones de Firestore para esa sección:
 *   - fetchItems: async (userId) => array de ítems
 *   - createItem: async (userId, newItem) => ítem creado con su ID de Firestore
 *   - updateItem: async (userId, id, updatedFields) => void
 *   - deleteItem: async (userId, id) => void
 */
export const useAnclaSection = (sectionKey, firebaseOps = {}) => {
  // Obtenemos el usuario actual y si Firebase todavía está verificando la sesión
  const { usuario, cargando: authCargando } = useAuth();

const firebaseOpsRef = useRef(firebaseOps);

  // Actualizamos la referencia dentro de un useEffect para cumplir
  // con las reglas de React y no modificar refs durante el render.
  useEffect(() => {
    firebaseOpsRef.current = firebaseOps;
  }, [firebaseOps]);

  // Estado local en memoria para el Modo Libre (visitantes sin login)
  const [demoItems, setDemoItems] = useState(MOCK_DATA[sectionKey] || []);
  // Estado para los datos reales traídos desde Firebase (usuario logueado)
  const [cloudItems, setCloudItems] = useState([]);
  // Estado de carga propio de la sección
  const [loading, setLoading] = useState(true);

  // Bandera rápida para saber si estamos en Modo Libre
  const isDemo = !usuario;

  // Efecto principal: decide de dónde cargar los datos cada vez que cambia
  // el usuario, el estado de carga de Auth o la sección.
  useEffect(() => {
    let active = true; // Evita actualizar el estado si el componente se desmontó

    const cargarDatos = async () => {
      // Esperamos a que Firebase termine de confirmar si hay sesión o no
      if (authCargando) return;

      // CASO 1: No hay usuario -> cargamos los datos locales de ejemplo
      if (!usuario) {
        if (active) {
          setDemoItems(MOCK_DATA[sectionKey] || []);
          setCloudItems([]);
          setLoading(false);
        }
        return;
      }

      // CASO 2: Hay usuario logueado -> traemos sus datos reales de Firebase
      setLoading(true);
      try {
        if (firebaseOpsRef.current.fetchItems) {
          const realItems = await firebaseOpsRef.current.fetchItems(usuario.uid);
          if (active) setCloudItems(realItems || []);
        }
      } catch (error) {
        console.error(`Error cargando sección "${sectionKey}" en Firebase:`, error);
      } finally {
        if (active) setLoading(false);
      }
    };

    cargarDatos();

    // Limpieza al desmontar el componente
    return () => {
      active = false;
    };
  }, [usuario, authCargando, sectionKey]);

  // ----------------------------------------------------------
  // CREAR ÍTEM
  // En Modo Libre lo guarda en memoria y muestra el toast de aviso.
  // Con sesión lo envía a Firebase y actualiza la lista local.
  // ----------------------------------------------------------
  const addItem = async (newItem) => {
    if (isDemo) {
      const itemLocal = { ...newItem, id: `demo-${Date.now()}` };
      setDemoItems((prev) => [itemLocal, ...prev]);
      avisarModoDemo();
      return itemLocal;
    }

    if (firebaseOpsRef.current.createItem) {
      const creado = await firebaseOpsRef.current.createItem(usuario.uid, newItem);
      setCloudItems((prev) => [creado, ...prev]);
      return creado;
    }
  };

  // ----------------------------------------------------------
  // EDITAR ÍTEM
  // En Modo Libre actualiza solo en memoria y avisa con el toast.
  // Con sesión actualiza en Firestore y luego en el estado local.
  // ----------------------------------------------------------
  const editItem = async (id, updatedFields) => {
    if (isDemo) {
      setDemoItems((prev) =>
        prev.map((item) => (item.id === id ? { ...item, ...updatedFields } : item))
      );
      avisarModoDemo();
      return;
    }

    if (firebaseOpsRef.current.updateItem) {
      await firebaseOpsRef.current.updateItem(usuario.uid, id, updatedFields);
      setCloudItems((prev) =>
        prev.map((item) => (item.id === id ? { ...item, ...updatedFields } : item))
      );
    }
  };

  // ----------------------------------------------------------
  // BORRAR ÍTEM
  // En Modo Libre lo quita de memoria y avisa con el toast.
  // Con sesión lo elimina de Firestore y lo saca del estado local.
  // ----------------------------------------------------------
  const removeItem = async (id) => {
    if (isDemo) {
      setDemoItems((prev) => prev.filter((item) => item.id !== id));
      avisarModoDemo();
      return;
    }

    if (firebaseOpsRef.current.deleteItem) {
      await firebaseOpsRef.current.deleteItem(usuario.uid, id);
      setCloudItems((prev) => prev.filter((item) => item.id !== id));
    }
  };

  // Exponemos siempre una única lista (`items`) para que la vista no tenga
  // que preocuparse por si viene de MOCK_DATA o de Firebase.
  return {
    items: isDemo ? demoItems : cloudItems,
    loading: authCargando || loading,
    isDemo,
    usuario,
    addItem,
    editItem,
    removeItem,
  };
};