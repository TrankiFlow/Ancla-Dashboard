// ==========================================================
// FORMULARIO DE HÁBITOS (src/components/form/FormHabitos.jsx)
// ==========================================================
// Responsabilidad:
// - Permitir crear, buscar, editar, eliminar o limpiar hábitos.
// - Prioriza la lista y las funciones recibidas por props desde
//   `Habits.jsx` para que el Modo Libre actualice la pantalla al
//   instante; usa `useHabitosManager` solo como respaldo si se
//   renderiza de forma independiente.
// - Mostrar el selector de íconos tanto al crear como al editar.
// ==========================================================

import { useState, useRef } from 'react';
import PropTypes from 'prop-types';
import {
  Search,
  Save,
  Trash2,
  RefreshCw,
  Eraser,
  X,
} from 'lucide-react';
import Swal from 'sweetalert2';
import { NavBar } from '../layout/NavBar';
import { InputTf, TextareaTf } from '../ui/FormFields';
import { useHabitosManager } from '../../hooks/useHabitosManager';
import { ICONOS_HABITOS } from '../../utils/constantes';
import { IconoHabito } from '../../utils/iconos';

// Genera el estado limpio para un hábito nuevo
const crearEstadoInicial = () => ({
  nombre: '',
  descripcion: '',
  icono: 'sparkles',
  meta: '1',
  unidad: '',
});

// Construye el estado de edición a partir de un hábito existente
const construirEstadoEdicion = (habito) => ({
  nombre: habito.nombre || '',
  descripcion: habito.descripcion || '',
  icono: habito.icono || 'sparkles',
  meta: String(habito.meta ?? 1),
  unidad: habito.unidad || '',
});

export default function FormHabitos({
  habitoInicial = null,
  onSuccess = null,
  habitosExistentes = null,
  onAgregarHabito = null,
  onActualizarHabito = null,
  onEliminarHabito = null,
}) {
  const primerInputRef = useRef(null);

  // Respaldo del hook si el formulario se usa fuera de Habits.jsx
  const manager = useHabitosManager();
  const listaHabitos = Array.isArray(habitosExistentes)
    ? habitosExistentes
    : manager.dataHabitos;
  const guardarNuevoHabito = onAgregarHabito || manager.agregarHabito;
  const guardarEdicionHabito = onActualizarHabito || manager.actualizarHabito;
  const borrarHabitoExistente = onEliminarHabito || manager.eliminarHabito;

  const [datosHabito, setDatosHabito] = useState(() =>
    habitoInicial?.id
      ? construirEstadoEdicion(habitoInicial)
      : crearEstadoInicial()
  );

  const [idEdicion, setIdEdicion] = useState(() => habitoInicial?.id || null);
  const [showModalBusqueda, setShowModalBusqueda] = useState(false);
  const [terminoBusqueda, setTerminoBusqueda] = useState('');

  // Actualiza campos del formulario
  const handleChange = (e) => {
    const { name, value } = e.target;
    setDatosHabito((prev) => ({ ...prev, [name]: value }));
  };

  // Selecciona ícono tanto en creación como en edición
  const handleSeleccionarIcono = (iconoId) => {
    setDatosHabito((prev) => ({ ...prev, icono: iconoId }));
  };

  // Limpia el formulario y devuelve el foco al primer input
  const handleLimpiar = () => {
    setIdEdicion(null);
    setDatosHabito(crearEstadoInicial());
    setTimeout(() => {
      primerInputRef.current?.focus();
    }, 50);
  };

  // Carga un hábito elegido desde el modal de búsqueda
  const seleccionarHabito = (habito) => {
    setIdEdicion(habito.id);
    setDatosHabito(construirEstadoEdicion(habito));
    setShowModalBusqueda(false);
    setTerminoBusqueda('');
  };

  // Guarda o actualiza el hábito
  const handleGuardar = async (e) => {
    if (e) e.preventDefault();

    const payload = {
      ...datosHabito,
      meta: Math.max(1, Number(datosHabito.meta || 1)),
    };

    const resultado = idEdicion
      ? await guardarEdicionHabito(idEdicion, payload)
      : await guardarNuevoHabito(payload);

    if (resultado?.exito) {
      handleLimpiar();
      if (onSuccess) onSuccess();
    }
  };

  // Elimina el hábito en edición previa confirmación
  const handleBorrar = async () => {
    if (!idEdicion) return;

    const confirmacion = await Swal.fire({
      icon: 'warning',
      title: '¿Eliminar hábito?',
      text: 'Esta acción no se puede deshacer.',
      showCancelButton: true,
      confirmButtonColor: '#FC4A1A',
      cancelButtonColor: '#6c757d',
      confirmButtonText: 'Sí, eliminar',
      cancelButtonText: 'Cancelar',
    });

    if (confirmacion.isConfirmed) {
      const resultado = await borrarHabitoExistente(idEdicion);
      if (resultado?.exito) {
        handleLimpiar();
        if (onSuccess) onSuccess();
      }
    }
  };

  // Barra de 4 botones estándar (sin el botón redundante "Nuevo")
  const menuItems = [
    {
      id: 'buscar',
      label: 'Buscar',
      accion: () => setShowModalBusqueda(true),
      icon: Search,
      desactivado: false,
      color: '#ffffff',
    },
    {
      id: 'accion-principal',
      label: idEdicion ? 'Actualizar' : 'Guardar',
      accion: handleGuardar,
      icon: idEdicion ? RefreshCw : Save,
      desactivado: false,
      isMain: true,
      color: idEdicion ? '#4ABDAC' : '#A5F861',
    },
    {
      id: 'borrar',
      label: 'Borrar',
      accion: handleBorrar,
      icon: Trash2,
      desactivado: !idEdicion,
      color: '#FC4A1A',
    },
    {
      id: 'limpiar',
      label: 'Limpiar',
      accion: handleLimpiar,
      icon: Eraser,
      desactivado: false,
      color: '#ffffff',
    },
  ];

  const metaNumero = Math.max(1, Number(datosHabito.meta || 1));

  return (
    <>
      <form onSubmit={handleGuardar} className="pb-4 flex flex-col gap-4">
        <h4 className="font-bold text-primary text-center text-xl m-0">
          {idEdicion ? '✏️ Editar Hábito' : '✨ Nuevo Hábito'}
        </h4>

        {/* Nombre del hábito */}
        <InputTf
          ref={primerInputRef}
          type="text"
          name="nombre"
          label="Nombre del hábito (ej. Caminar 20 min, Tomar agua)"
          id="floating_nombre_habito"
          value={datosHabito.nombre}
          onChange={handleChange}
          required
        />

        {/* Descripción breve o recordatorio */}
        <TextareaTf
          name="descripcion"
          label="Recordatorio o nota suave (ej. Tranqui, sin exigencia)"
          id="floating_desc_habito"
          placeholder=" "
          rows="2"
          value={datosHabito.descripcion}
          onChange={handleChange}
        />

        {/* Meta diaria (1 = tilde simple; >1 = contador como vasos de agua) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <InputTf
            type="number"
            name="meta"
            label="Meta diaria (1 = tilde, >1 = contador)"
            id="floating_meta_habito"
            min="1"
            max="50"
            value={datosHabito.meta}
            onChange={handleChange}
            required
          />

          {metaNumero > 1 && (
            <InputTf
              type="text"
              name="unidad"
              label="Unidad (ej. vasos, minutos)"
              id="floating_unidad_habito"
              value={datosHabito.unidad}
              onChange={handleChange}
            />
          )}
        </div>

        {/* Selector de íconos disponible tanto al crear como al editar */}
        <div className="flex flex-col gap-2 p-3.5 rounded-xl bg-body-bg border border-border-base/40">
          <span className="text-xs font-bold text-body-text">
            Elegí un ícono para el hábito
          </span>
          <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
            {ICONOS_HABITOS.map((item) => {
              const seleccionado = datosHabito.icono === item.id;

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSeleccionarIcono(item.id)}
                  title={item.etiqueta}
                  className={`flex flex-col items-center justify-center gap-1 p-2.5 rounded-xl border text-[11px] font-semibold cursor-pointer transition-all ${
                    seleccionado
                      ? 'bg-primary text-[#12211D] border-primary shadow-sm'
                      : 'bg-card text-body-text border-border-base/40 hover:border-primary/60'
                  }`}
                >
                  <IconoHabito id={item.id} size={18} />
                  <span className="truncate max-w-full">
                    {item.etiqueta.split(' ')[0]}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <NavBar items={menuItems} />
      </form>

      {/* MODAL DE BÚSQUEDA DE HÁBITOS */}
      {showModalBusqueda && (() => {
        const filtrados = listaHabitos.filter((h) =>
          (h.nombre || '').toLowerCase().includes(terminoBusqueda.toLowerCase())
        );

        return (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs"
            onClick={() => setShowModalBusqueda(false)}
          >
            <div
              className="bg-card text-body-text border border-border-base/40 rounded-2xl w-full max-w-md shadow-2xl overflow-hidden flex flex-col max-h-[80vh]"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="p-4 border-b border-border-base/30 flex flex-col gap-3">
                <div className="flex justify-between items-center">
                  <h5 className="font-bold m-0 flex items-center gap-2 text-base">
                    <Search size={18} className="text-primary" /> Buscar Hábito
                  </h5>
                  <button
                    type="button"
                    onClick={() => setShowModalBusqueda(false)}
                    className="p-1 rounded-full hover:bg-border-base/20 cursor-pointer"
                  >
                    <X size={18} />
                  </button>
                </div>
                <input
                  type="text"
                  className="w-full px-3.5 py-2 bg-body-bg text-body-text border border-border-base/40 rounded-xl text-sm"
                  placeholder="Escribí para filtrar..."
                  value={terminoBusqueda}
                  onChange={(e) => setTerminoBusqueda(e.target.value)}
                  autoFocus
                />
              </div>

              <div className="overflow-y-auto p-2 flex flex-col gap-1">
                {filtrados.length > 0 ? (
                  filtrados.map((habito) => {
                    return (
                      <button
                        key={habito.id}
                        type="button"
                        onClick={() => seleccionarHabito(habito)}
                        className="w-full text-left p-3 rounded-xl hover:bg-border-base/15 flex items-center justify-between gap-2 cursor-pointer"
                      >
                        <div className="flex items-center gap-2.5">
                          <IconoHabito
                            id={habito.icono}
                            size={18}
                            className="text-primary shrink-0"
                          />
                          <div>
                            <div className="font-bold text-sm">{habito.nombre}</div>
                            {habito.descripcion && (
                              <div className="text-xs opacity-70">{habito.descripcion}</div>
                            )}
                          </div>
                        </div>
                        {habito.oculto && (
                          <span className="text-[11px] px-2 py-0.5 rounded-full bg-border-base/30">
                            Oculto
                          </span>
                        )}
                      </button>
                    );
                  })
                ) : (
                  <div className="p-6 text-center text-xs opacity-65">
                    No se encontraron hábitos.
                  </div>
                )}
              </div>
            </div>
          </div>
        );
      })()}
    </>
  );
}

FormHabitos.propTypes = {
  habitoInicial: PropTypes.object,
  onSuccess: PropTypes.func,
  habitosExistentes: PropTypes.arrayOf(PropTypes.object),
  onAgregarHabito: PropTypes.func,
  onActualizarHabito: PropTypes.func,
  onEliminarHabito: PropTypes.func,
};
