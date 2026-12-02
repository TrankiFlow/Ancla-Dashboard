/*
 * ==============================================================================
 * SISTEMA DE MINICOMPONENTES - TRANKIFLOW
 * ==============================================================================
 * Este archivo contiene los componentes de formularios reutilizables con 
 * estética unificada y efecto "Floating Label" basado en Tailwind CSS (peer).
 **/


/*
 * Componente InputTf: Input de texto con Floating Label integrado.
 * 
 * @param {string} label - Texto flotante del input.
 * @param {string} id - Identificador único requerido para asociar label e input.
 * @param {string} type - Tipo de input (text, number, email, password, etc.).
 * @param {any} value - Valor actual del estado.
 * @param {function} onChange - Función manejadora del evento change.
 * @param {string} placeholder - Texto interno de guía (por defecto espacio vacío para el peer).
 * @param {string} className - Clases adicionales de Tailwind para contenedor opcionales.
 * @param {object} props - Atributos nativos adicionales (required, disabled, min, max, etc.).
 **/

export const InputTf = ({ 
  label, 
  id, 
  type = "text", 
  value, 
  onChange, 
  placeholder = " ", 
  className = "", 
  ...props 
}) => {
  return (
    <div className={`relative w-full ${className}`}>
      <input
        id={id}
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className="block px-4 pb-2.5 pt-5 w-full text-sm text-body-text bg-body-bg rounded-xl border border-(--bs-border-color)/40 appearance-none focus:outline-none focus:border-primary focus:ring-4 focus:ring-(--bs-primary)/25 peer shadow-sm"
        {...props}
      />
      {label && (
        <label 
          htmlFor={id} 
          className="absolute text-sm text-body-text/60 duration-300 transform -translate-y-4 scale-75 top-4 z-10 origin-left left-4 peer-placeholder-shown:scale-100 peer-placeholder-shown:translate-y-0 peer-focus:scale-75 peer-focus:-translate-y-4 pointer-events-none"
        >
          {label}
        </label>
      )}
    </div>
  );
};

/**
 * Componente SelectTf: Selector desplegable con Floating Label integrado y soporte para deshabilitar opciones (headers).
 * 
 * @param {string} label - Texto flotante del select.
 * @param {string} id - Identificador único para el select.
 * @param {any} value - Valor seleccionado actualmente.
 * @param {function} onChange - Función manejadora del evento change.
 * @param {Array} options - Array de opciones (puede ser de strings o de objetos { value, label, disabled }).
 * @param {string} placeholder - Texto por defecto deshabilitado cuando no hay selección.
 * @param {string} className - Clases adicionales para el contenedor.
 * @param {object} props - Atributos nativos adicionales (required, disabled, etc.).
 */
export const SelectTf = ({ 
  label, 
  id, 
  value, 
  onChange, 
  options = [], 
  placeholder = "Seleccione...", 
  className = "", 
  ...props 
}) => {
  return (
    <div className={`relative w-full ${className}`}>
      <select
        id={id}
        value={value}
        onChange={onChange}
        className="block px-4 pb-2.5 pt-5 w-full text-sm text-body-text bg-body-bg rounded-xl border border-(--bs-border-color)/40 appearance-none focus:outline-none focus:border-primary focus:ring-4 focus:ring-(--bs-primary)/25 peer shadow-sm cursor-pointer"
        {...props}
      >
        <option value="" disabled>{placeholder}</option>
        {options.map((opt, idx) => (
          <option 
            key={idx} 
            value={opt.value ?? opt}
            disabled={opt.disabled}
          >
            {opt.label ?? opt}
          </option>
        ))}
      </select>
      {label && (
        <label 
          htmlFor={id} 
          className="absolute text-sm text-body-text/60 duration-300 transform -translate-y-4 scale-75 top-4 z-10 origin-left left-4 peer-placeholder-shown:scale-100 peer-placeholder-shown:translate-y-0 peer-focus:scale-75 peer-focus:-translate-y-4 pointer-events-none"
        >
          {label}
        </label>
      )}
    </div>
  );
};

/**
 * Componente TextareaTf: Área de texto multilínea con Floating Label integrado.
 * 
 * @param {string} label - Texto flotante del textarea.
 * @param {string} id - Identificador único.
 * @param {string} value - Contenido actual del texto.
 * @param {function} onChange - Función manejadora del evento change.
 * @param {string} placeholder - Guía interna (por defecto espacio vacío).
 * @param {number} rows - Cantidad de filas visibles iniciales.
 * @param {string} className - Clases adicionales.
 * @param {object} props - Atributos nativos adicionales (required, disabled, maxLength, etc.).
 */
export const TextareaTf = ({ 
  label, 
  id, 
  value, 
  onChange, 
  placeholder = " ", 
  rows = 3, 
  className = "", 
  ...props 
}) => {
  return (
    <div className={`relative w-full ${className}`}>
      <textarea
        id={id}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        rows={rows}
        className="block px-4 pb-2.5 pt-5 w-full text-sm text-body-text bg-body-bg rounded-xl border border-(--bs-border-color)/40 appearance-none focus:outline-none focus:border-primary focus:ring-4 focus:ring-(--bs-primary)/25 peer shadow-sm resize-none"
        {...props}
      />
      {label && (
        <label 
          htmlFor={id} 
          className="absolute text-sm text-body-text/60 duration-300 transform -translate-y-4 scale-75 top-4 z-10 origin-left left-4 peer-placeholder-shown:scale-100 peer-placeholder-shown:translate-y-0 peer-focus:scale-75 peer-focus:-translate-y-4 pointer-events-none"
        >
          {label}
        </label>
      )}
    </div>
  );
};

/**
 * Componente CheckboxTf: Casilla de verificación con estilo unificado.
 * 
 * @param {string} label - Texto opcional que acompaña al checkbox a la derecha.
 * @param {string} id - Identificador único.
 * @param {boolean} checked - Estado booleano de la casilla.
 * @param {function} onChange - Función manejadora del cambio.
 * @param {string} className - Clases adicionales para el contenedor.
 * @param {object} props - Atributos nativos adicionales (title, disabled, etc.).
 */
export const CheckboxTf = ({ 
  label, 
  id, 
  checked, 
  onChange, 
  className = "", 
  ...props 
}) => {
  return (
    <div className={`flex items-center gap-2.5 cursor-pointer ${className}`}>
      <input
        id={id}
        type="checkbox"
        checked={checked}
        onChange={onChange}
        className="w-5 h-5 accent-primary cursor-pointer rounded-md transition-all shadow-xs"
        {...props}
      />
      {label && (
        <label 
          htmlFor={id} 
          className="text-sm text-body-text cursor-pointer select-none"
        >
          {label}
        </label>
      )}
    </div>
  );
};

/*
  ==============================================================================
  EJEMPLOS DE USO COMPLETOS
  ==============================================================================

  import { InputTf, SelectTf, TextareaTf } from './FormFields';

  // 1. Ejemplo de Input de texto con validación requerida y deshabilitado condicional:
  <InputTf 
    id="floating_nombre_tarea" 
    label="Nombre de la Tarea" 
    Name:"Nombre_Input"
    placeholder=""Escribe el nombre..."" 
    value={datos.nombre} 
    onChange={(e) => setDatos({ ...datos, nombre: e.target.value })} 
    required
    disabled={!idEdicion}
  />

  // 2. Ejemplo de Select con opciones estructuradas (incluyendo ítems bloqueados tipo Header):
  <SelectTf 
    label="Estado de Ánimo" 
    id="floating_estado_animo" 
    name="estado_animo"
    value={datos.estado_animo} 
    onChange={handleChange}
    options={[
      { value: 'excelente', label: '🌟 Excelente' },
      { value: 'cansado', label: '🔋 Cansado' },
      { value: 'bloqueado', label: '🚧 Bloqueado (Header)', disabled: true }
    ]}
    placeholder="¿Cómo arrancamos?"
    required
    disabled={!idEdicion}
  />

  // 3. Ejemplo de Textarea para descripciones o resúmenes:
  <TextareaTf 
    label="Resumen de la Jornada" 
    id="floating_resumen" 
    placeholder="Detalles adicionales..." 
    rows={3} 
    value={datos.resumen}
    onChange={(e) => setDatos({ ...datos, resumen: e.target.value })}
  />
*/

/* <CheckboxTf
  id={`etapa_completada_${index}`}
  checked={etapa.completada}
  onChange={() => handleToggleEtapaForm(index)}
  title="Marcar etapa como completada"
  label="Etapa completada" // Opcional: si querés texto al lado, sino omitís el label y dejás solo el title
/> */