// ==========================================================
// COMPONENTE HEADER SUPERIOR (src/components/layout/Headers.jsx)
// Muestra el logo en Home o el título de la ruta actual usando
// `useLocation`, y navega a `/donaciones` al tocar el matecito
// usando `useNavigate`.
// ==========================================================

import { useLocation, useNavigate } from 'react-router-dom';
import cactus from '../../assets/cactus.webp';
import { Boton } from '../ui/ButtonsBadge';
import { ThemeToggle } from '../ui/ThemeToggle';
import IconoMate from '../ui/IconoMate';

// Títulos de las páginas según la ruta actual
const TITULOS = {
  '/': null, // Home usa el logo sticker, no un título normal
  '/agenda': { titulo: 'Agenda', subtitulo: 'Tus citas y eventos' },
  '/proyectos': { titulo: 'Proyectos', subtitulo: 'Tu avance, paso a paso' },
  '/personal': { titulo: 'Personal / Hábitos', subtitulo: 'Tu bienestar, en flow' },
  '/ideas': { titulo: 'Ideas & Backlog', subtitulo: 'Que ninguna idea se pierda' },
  '/donaciones': { titulo: 'Apoyo & Matecito', subtitulo: 'Gracias por acompañar Ancla' },
};

export default function Headers() {
  // Lee la URL actual para saber en qué sección estamos
  const { pathname } = useLocation();
  // Permite redirigir a otra vista de la app al hacer clic
  const navigate = useNavigate();

  const esHome = pathname === '/';
  const info = TITULOS[pathname] || { titulo: 'Ancla Dashboard', subtitulo: '' };

  return (
    <div className="w-full mb-4 flex items-start justify-between gap-3">
      {/* LADO IZQUIERDO - cambia según la página */}
      {esHome ? (
        // HOME: Logo sticker + cactus
        <div className="flex items-center gap-1 min-w-0">
          <div className="logo-sticker-sombra flex items-center">
            <div className="logo-sticker">
              <span className="text-[#4ABDAC]">Ancla</span>
              <span className="text-[#A5F861]">Dashboard</span>
            </div>
            <img src={cactus} alt="cactus tranki" className="w-9 md:w-12 -ml-1 shrink-0" />
          </div>
        </div>
      ) : (
        // DEMÁS PÁGINAS: Título simple, sin sticker
        <div className="flex flex-col min-w-0">
          <h1 className="font-marca text-2xl md:text-3xl font-bold text-primary leading-none m-0">
            {info.titulo}
          </h1>
          {info.subtitulo && (
            <p className="text-sm text-body-text/60 m-0 mt-1">{info.subtitulo}</p>
          )}
        </div>
      )}

      {/* LADO DERECHO - igual en todas las páginas */}
      {/* Mate y ThemeToggle */}
      <div className="flex items-center gap-3 shrink-0 pr-16">
        <Boton
          type="button"
          onClick={() => navigate('/donaciones')}
          title="¡Invitame un matecito... tranki!"
          aria-label="Invitar un matecito o apoyar el proyecto"
          variant="icono"
        >
          <IconoMate
            size={36}
            strokeWidth={1.8}
            color="#ffffff"
          />
        </Boton>
        <ThemeToggle />
      </div>
    </div>
  );
}