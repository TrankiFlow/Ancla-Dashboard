
export const Boton = ({ children, onClick, type = "button", variant = "primary", className = "", ...props }) => {
  const variants = {
    primary: "bg-primary text-white hover:opacity-90",
    warning: "bg-warning text-body-text hover:opacity-90 font-bold",
    info: "bg-info text-body-text hover:opacity-90 font-bold",
    outline: "border border-gray-500 text-gray-300 hover:bg-gray-800",
    icono: "bg-body-text/30 hover:bg-body-text/60 text-body-bg w-12 h-12 !rounded-full shadow-none inline-flex items-center justify-center shrink-0 select-none overflow-hidden !py-0 !px-0",
    menu: "border border-border-base bg-body-bg text-body-text hover:bg-(--tf-soft-celeste)/50 text-[11px] leading-tight font-semibold shadow-none flex-1 min-w-0 !py-1.5 !px-2 !rounded-lg",
    ghost: "bg-transparent! border-0! shadow-none! text-[#111111]! hover:bg-black/5!",
  };

  return (
    <button
      type={type}
      onClick={onClick}
      className={`py-3 px-3 rounded-xl shadow-md transition-all active:scale-95 flex items-center justify-center gap-2 cursor-pointer ${variants[variant] || variants.primary} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
};

export const Badge = ({ children, variant = "info", className = "", ...props }) => {
  const variants = {
    info: "bg-info !text-[var(--tf-on-info)]",
    warning: "bg-warning !text-[var(--tf-on-warning)]",
    success: "bg-success !text-[var(--tf-on-success)]",
    danger: "bg-danger !text-[var(--tf-on-danger)]",
    secondary: "bg-black/10 dark:bg-white/10 !text-body-text"
  };

  return (
    <span 
      className={`text-xs text-body-bg font-bold uppercase px-2.5 py-1 rounded-full inline-flex items-center gap-1 ${variants[variant] || variants.info} ${className}`}
      {...props}
    >
      {children}
    </span>
  );
};

/*
  --- CÓMO UTILIZAR BUTTONS & BADGES ---

  import { Boton, Badge } from './ButtonsBadge';

  // 1. Botones (con sus variantes)
  <Boton variant="primary" onClick={handleClick}>Guardar</Boton>
  <Boton variant="warning">+ Añadir tarea</Boton>
  <Boton variant="info">Finalizar Jornada</Boton>
  <Boton variant="outline">Cancelar</Boton>

  // 2. Badges / Etiquetas de colores
  <Badge variant="info">Hoy</Badge>
  <Badge variant="warning">P1 - Urgente</Badge>
  <Badge variant="success">Activo</Badge>
  <Badge variant="secondary">Laboral</Badge>
*/
