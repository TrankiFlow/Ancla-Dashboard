// ==========================================================
// COMPONENTE: BARRA DE ACCIONES / NAVBAR (src/components/layout/NavBar.jsx)
// ==========================================================
// Descripción: Renderiza los botones de acción de los formularios
// (Buscar, Nuevo, Guardar/Actualizar, Borrar, Limpiar) utilizando el
// componente `Boton` de `ButtonsBadge.jsx` con la variante `menu`.
//
// Características:
// - En móvil apila el ícono arriba y el texto abajo sin cortar con `...`;
//   a partir de `sm` los alinea en fila.
// - Se renderiza dentro del flujo normal del contenedor/modal (sin fixed
//   ni absolute) para adaptarse al ancho disponible.
// - Mantiene exactamente la misma estructura de `items` y `PropTypes`
//   utilizada en todos los formularios de Ancla Dashboard.
// - Respeta el `label` original de cada botón, su ícono, color de acento
//   y el estado `desactivado` según si se está creando o editando.
//
// Props:
// - items (Array): Lista de objetos con la configuración de cada acción:
//   { id, label, accion, icon, desactivado, isMain, isActive, color }
// ==========================================================

import PropTypes from "prop-types";
import { Boton } from "../ui/ButtonsBadge";

export const NavBar = ({ items = [] }) => {
  return (
    <div
      role="toolbar"
      aria-label="Acciones del formulario"
      className="pt-3 mt-1 border-t border-border-base flex items-stretch justify-between gap-1 sm:gap-1.5"
    >
      {items.map((item) => {
        const IconComponent = item.icon;
        const estaDeshabilitado = Boolean(item.desactivado);

        return (
          <Boton
            key={item.id}
            type="button"
            variant="menu"
            onClick={item.accion}
            disabled={estaDeshabilitado}
            aria-label={item.label}
            title={item.label}
            className={`flex-1 min-w-0 flex-col sm:flex-row gap-0.5 sm:gap-1.5 py-1.5 px-1 sm:px-3 ${
              item.isMain ? "bg-(--tf-soft-celeste) font-extrabold" : ""
            } ${
              estaDeshabilitado
                ? "opacity-40 cursor-not-allowed pointer-events-none"
                : ""
            }`}
          >
            {IconComponent && (
              <IconComponent
                size={13}
                className="shrink-0"
                style={
                  item.color && !estaDeshabilitado
                    ? { color: item.color }
                    : undefined
                }
              />
            )}
            <span className="text-[10px] sm:text-xs leading-tight text-center wrap-break-word">
              {item.label}
            </span>
          </Boton>
        );
      })}
    </div>
  );
};

NavBar.propTypes = {
  items: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.string.isRequired,
      label: PropTypes.string.isRequired,
      accion: PropTypes.func.isRequired,
      icon: PropTypes.elementType.isRequired,
      desactivado: PropTypes.bool,
      isMain: PropTypes.bool,
      isActive: PropTypes.bool,
      color: PropTypes.string,
    })
  ),
};