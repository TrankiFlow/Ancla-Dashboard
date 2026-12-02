// ==========================================================
// PUNTO DE ENTRADA DE LA APP (src/main.jsx)
// Envuelve la app en AuthProvider para compartir el estado de sesión,
// sin ProtectedRoute para permitir acceso libre en Modo Demo.
// ==========================================================
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

import './Trankiflow-Theme.css';

// 2. Después el archivo de Tailwind (si lo activás)
// import './index.css'

import App from './App.jsx';
import { AuthProvider } from './context/AuthContext.jsx';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <AuthProvider>
      <App />
    </AuthProvider>
  </StrictMode>
);