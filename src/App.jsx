// ==========================================================
// ARCHIVO PRINCIPAL DE LA APP (src/App.jsx)
// Acceso libre directo al Layout y manejo de sesión desde el Sidebar.
// ==========================================================
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Layout from './components/layout/Layout';
import { ActividadProvider } from './context/ActividadContext';

// Páginas principales de Ancla
import Home from './pages/Home';
import Projects from './pages/Projects';
import HabitsPersonal from './pages/Habits';
import IdeasBacklog from './pages/IdeasBacklog';
import Calendar from './pages/Calendar';
import Faq from './pages/Faq';
import Donaciones from './pages/Donaciones';

function App() {
  return (
    <ActividadProvider>
      <BrowserRouter>
        <Routes>
          {/* Rutas públicas: cualquier visitante entra directo sin loguearse */}
          <Route
            path="/*"
            element={
              <Layout>
                <Routes>
                  <Route path="/" element={<Home />} />
                  <Route path="/projects" element={<Projects />} />
                  <Route path="/habits" element={<HabitsPersonal />} />
                  <Route path="/ideas-backlog" element={<IdeasBacklog />} />
                  <Route path="/calendar" element={<Calendar />} />
                  <Route path="/faq" element={<Faq />} />
                  <Route path="/donaciones" element={<Donaciones />} />
                </Routes>
              </Layout>
            }
          />
        </Routes>
      </BrowserRouter>
    </ActividadProvider>
  );
}

export default App;