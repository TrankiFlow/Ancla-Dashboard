// --------------------------------------------------------------------------
// COMPONENTES DE TARJETAS (Cards.jsx)
// --------------------------------------------------------------------------
// Responsabilidad:
// - Reunir los componentes visuales de tarjetas de Ancla:
//   1. `Cards`: caja contenedora principal por tema/columna.
//   2. `BannerCard`: cabecera/banner superior de sección.
//   3. `CardPostStick`: nota adhesiva tipo post-it con chincheta,
//      corazoncito, tipografía amigable, sombra y botones compactos
//      con `Boton` para el tablero de Ideas.
// --------------------------------------------------------------------------
import { Pencil, Trash2 } from 'lucide-react';
import { Boton } from './ButtonsBadge';
import PropTypes from 'prop-types';

// 1. Caja contenedora principal para las columnas (Citas, Proyectos, etc.)
export const Cards = ({
  icon: Icon,
  iconColor = 'text-primary',
  title,
  badgeText,
  badgeColor = '',
  children,
  className = '',
  tone = 'celeste',
}) => {
  const tones = {
    celeste: 'bg-(--tf-soft-celeste)',
    lima: 'bg-(--tf-soft-lima)',
    amarillo: 'bg-(--tf-soft-yellow)',
    bordo: 'bg-(--tf-soft-bordo)',
  };

  return (
    <div
      className={`bg-card text-body-text border border-border-base h-full shadow-[0_2px_16px_rgba(18,33,29,0.06)] rounded-2xl overflow-hidden flex flex-col ${className}`}
    >
      {title && (
        <div
          className={`${tones[tone] || tones.celeste} px-5 py-4 flex justify-between items-center`}
        >
          <h3 className="text-base font-bold m-0 flex items-center gap-2">
            {Icon && <Icon size={18} className={iconColor} />} {title}
          </h3>
          {badgeText && (
            <span
              className={`text-xs font-bold uppercase px-2.5 py-1 rounded-full bg-white/80 dark:bg-black/20 ${badgeColor}`}
            >
              {badgeText}
            </span>
          )}
        </div>
      )}
      <div className="p-5 flex flex-col gap-3 flex-1">{children}</div>
    </div>
  );
};

// 2. Banner / Hero Card genérico y reutilizable (Con prop de ícono separada)
export const BannerCard = ({
  title,
  subtitle,
  badgeText,
  icon = '',
  children,
  className = '',
}) => {
  return (
    <div
      className={`border-0 rounded-2xl shadow-sm bg-gradient p-6 mb-4 text-body-text ${className}`}
    >
      {badgeText && (
        <span className="inline-block px-2.5 py-1 mb-2 rounded-full text-xs font-bold bg-(--bs-primary)/20 text-primary">
          {badgeText}
        </span>
      )}
      {title && <h3 className="font-texto-home font-bold text-2xl mb-1">{title}</h3>}
      {subtitle && (
        <p className="font-nota mb-0 font-medium text-xs opacity-90">
          {subtitle} {icon && <span className="ml-1">{icon}</span>}
        </p>
      )}
      {children}
    </div>
  );
};

// ==========================================================
// MINICOMPONENTE POST-IT / STICKY NOTE (dentro de Cards.jsx)
// ==========================================================
// Responsabilidad:
// - Replicar el estilo de `Sticky-Notes-Cards.html` con:
//   * Fuentes `Caveat` (título) y `Patrick Hand` (detalle).
//   * SVG de corazoncito en trazo oscuro (`#1a1a1a`).
//   * Paleta clara rotativa para que no salgan todas iguales,
//     sombra marcada y rotación suave con hover.
//   * Botones compactos de Editar y Eliminar usando `Boton`.
// ==========================================================


const COLORES_STICKY = [
  { fondo: '#FFF3A3', rotacion: '-rotate-2' },
  { fondo: '#D8F8E1', rotacion: 'rotate-[1.5deg]' },
  { fondo: '#DCEEFF', rotacion: '-rotate-1' },
  { fondo: '#FFE0EA', rotacion: 'rotate-1' },
];

const CorazonSvg = ({ className = 'w-6 h-6' }) => (
  <svg
    aria-hidden="true"
    viewBox="0 0 24 24"
    fill="none"
    className={className}
  >
    <path
      d="M12 21C12 21 3 14.5 3 8.8C3 5.4 5.6 3 8.5 3C10 3 11.2 3.7 12 5C12.8 3.7 14 3 15.5 3C18.4 3 21 5.4 21 8.8C21 14.5 12 21 12 21Z"
      stroke="#1a1a1a"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

CorazonSvg.propTypes = {
  className: PropTypes.string,
};

export const CardPostStick = ({
  titulo,
  detalle = '',
  indice = 0,
  onEditar = null,
  onEliminar = null,
  className = '',
}) => {
  const nota = COLORES_STICKY[indice % COLORES_STICKY.length];

  return (
    <article
      style={{
        backgroundColor: nota.fondo,
        color: '#111111',
        borderRadius: '3px 3px 8px 8px',
        boxShadow:
          '0 10px 22px rgba(0, 0, 0, 0.45), 0 2px 0 rgba(0, 0, 0, 0.08)',
        fontFamily:
          "'Patrick Hand', 'Segoe Print', 'Comic Sans MS', cursive",
      }}
      className={`w-full min-h-52.5 p-4.5 pb-5 relative flex flex-col justify-between transition-transform duration-200 hover:rotate-0 hover:-translate-y-1 ${nota.rotacion} ${className}`}
    >
      <div>
        <CorazonSvg className="w-6.5 h-6.5 block mb-0.5" />

        <h3
          style={{
            fontFamily: "'Caveat', cursive",
            fontSize: '34px',
            lineHeight: 0.95,
          }}
          className="font-bold text-center text-[#111111] my-2 line-clamp-2"
        >
          {titulo} <CorazonSvg className="w-4.5 h-4.5 inline-block align-[-2px]" />
        </h3>

        <p
          style={{
            fontFamily: "'Patrick Hand', 'Segoe Print', cursive",
            fontSize: '18px',
            lineHeight: 1.25,
          }}
          className="text-center text-[#111111] mt-2.5 mb-0 line-clamp-2"
        >
          {detalle?.trim() ? detalle : 'Idea al vuelo...'}
        </p>
      </div>

      {/* Botones compactos abajo con Boton */}
      <div className="flex items-center justify-center gap-2 pt-2.5 mt-3">
        {onEditar && (
          <Boton
            type="button"
            variant="ghost"
            onClick={onEditar}
            title="Editar o madurar idea"
            aria-label="Editar idea"
            className="p-2 text-xs font-bold inline-flex items-center justify-center"
          >
            <Pencil size={24} />
          </Boton>
        )}

        {onEliminar && (
          <Boton
            type="button"
            variant="ghost"
            onClick={onEliminar}
            title="Eliminar idea"
            aria-label="Eliminar idea"
            className="p-2 text-xs font-bold inline-flex items-center justify-center"
          >
            <Trash2 size={24} />
          </Boton>
        )}
      </div>
    </article>
  );
};

CardPostStick.propTypes = {
  titulo: PropTypes.string.isRequired,
  detalle: PropTypes.string,
  indice: PropTypes.number,
  onEditar: PropTypes.func,
  onEliminar: PropTypes.func,
  className: PropTypes.string,
};