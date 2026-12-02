// ==========================================================
// CONTEXTO GLOBAL (src/context/AuthContext.jsx)
// Provee el estado del usuario de Firebase y si está cargando.
// ==========================================================

/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from '../dbconfig/firebase';

// Creamos el contexto global de autenticación
const AuthContext = createContext();

// Proveedor que envuelve la aplicación para compartir usuario y estado de carga
export const AuthProvider = ({ children }) => {
  const [usuario, setUsuario] = useState(null);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    // Escucha en tiempo real si hay sesión iniciada o cerrada en Firebase Auth
    const unsubscribe = onAuthStateChanged(auth, (userFirebase) => {
      setUsuario(userFirebase);
      setCargando(false);
    });

    // Limpia la suscripción al desmontar el proveedor
    return () => unsubscribe();
  }, []);

  return (
    <AuthContext.Provider value={{ usuario, cargando }}>
      {children}
    </AuthContext.Provider>
  );
};

// Hook personalizado para acceder a { usuario, cargando } desde cualquier componente
export const useAuth = () => useContext(AuthContext);