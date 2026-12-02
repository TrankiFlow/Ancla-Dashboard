// ==========================================================
// SECCIÓN: THEME TOGGLE (src/components/ThemeToggle.jsx)
// ==========================================================

import { useEffect, useState } from 'react';
import { Sun, Moon } from 'lucide-react';
import { Boton } from '../ui/ButtonsBadge'; // 👈 Asegurate de ajustar la ruta según dónde tengas guardado Boton.jsx

export function ThemeToggle() {
  const [darkMode, setDarkMode] = useState(() => {
    if (typeof window !== 'undefined') {
      const savedTheme = localStorage.getItem('theme');
      if (savedTheme) {
        return savedTheme === 'dark';
      }
      return window.matchMedia('(prefers-color-scheme: dark)').matches;
    }
    return false;
  });

  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      root.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [darkMode]);

  return (
    <Boton
      variant="icono"
      onClick={() => setDarkMode(!darkMode)}
      title={darkMode ? 'Cambiar a tema claro' : 'Cambiar a tema oscuro'}
      className="!hover:text-[#ffffff]"
    >
      {darkMode ? (
        <Sun size={26} strokeWidth={3} color="#ffffff" />
      ) : (
        <Moon size={26} strokeWidth={3} color="#ffffff" />
      )}
    </Boton>
  );
}

export default ThemeToggle;