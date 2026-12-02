// ==========================================================
// FORMULARIO DE PROYECTOS (src/components/form/FormProyectos.jsx)
// ==========================================================
// Descripción:
// - Permite crear, buscar, editar, eliminar o limpiar proyectos
//   y gestionar sus etapas dinámicas.
// - Prioriza datos y acciones recibidos por props desde la
//   página padre para que Modo Libre y Firebase compartan el
//   mismo estado en tiempo real.
// ==========================================================

import { useState, useRef } from 'react';
import PropTypes from 'prop-types';
import { Search, Plus, Save, Trash2, RefreshCw, Eraser, X } from 'lucide-react';
import Swal from 'sweetalert2';
import { NavBar } from '../layout/NavBar';
import { Boton } from '../ui/ButtonsBadge';
import { SelectTf, TextareaTf, InputTf, CheckboxTf } from '../ui/FormFields';

import { useProyectosManager } from '../../hooks/useProyectosManager';
import { PRIORIDADES } from '../../utils/constantes';
import { CATEGORIAS_PROYECTOS } from '../../utils/calculos';

const OPCIONES_PRIORIDAD = PRIORIDADES.map(({ valor, etiqueta }) => ({
  value: String(valor),
  label: etiqueta,
}));

const crearEstadoInicial = () => ({
  tarea: '',
  categoria: '',
  prioridad: '',
  detalle: '',
  etapas: [{ id: Date.now().toString(), nombre: '', completada: false }],
});

const construirEstadoEdicion = (proyecto) => ({
  tarea: proyecto.tarea || '',
  categoria: proyecto.categoria || '',
  prioridad:
    proyecto.prioridad !== undefined && proyecto.prioridad !== null
      ? String(proyecto.prioridad)
      : '',
  detalle: proyecto.detalle || '',
  etapas:
    Array.isArray(proyecto.etapas) && proyecto.etapas.length > 0
      ? proyecto.etapas
      : [{ id: '1', nombre: '', completada: false }],
});

export default function FormProyectos({
  proyectoInicial = null,
  onSuccess = null,
  proyectosExistentes = null,
  onAgregarProyecto = null,
  onActualizarProyecto = null,
  onEliminarProyecto = null,
}) {
  const primerInputRef = useRef(null);

  const manager = useProyectosManager();
  const listaProyectos = Array.isArray(proyectosExistentes)
    ? proyectosExistentes
    : manager.dataProyectos;
  const guardarProyectoNuevo = onAgregarProyecto || manager.agregarProyecto;
  const guardarProyectoEditado =
    onActualizarProyecto || manager.actualizarProyecto;
  const borrarProyectoExistente =
    onEliminarProyecto || manager.eliminarProyecto;

  const [datosProyecto, setDatosProyecto] = useState(() =>
    proyectoInicial?.id
      ? construirEstadoEdicion(proyectoInicial)
      : crearEstadoInicial()
  );

  const [idEdicion, setIdEdicion] = useState(() => proyectoInicial?.id || null);
  const [errorNombreInput, setErrorNombreInput] = useState('');
  const [showModalBusqueda, setShowModalBusqueda] = useState(false);
  const [terminoBusqueda, setTerminoBusqueda] = useState('');

  const extraerValorSelect = (rawValue) => {
    if (rawValue && typeof rawValue === 'object') {
      return (
        rawValue.value ??
        rawValue.valor ??
        rawValue.id ??
        rawValue.label ??
        rawValue.etiqueta ??
        ''
      );
    }
    return rawValue;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    const valorLimpio = extraerValorSelect(value);

    setDatosProyecto((prev) => ({ ...prev, [name]: valorLimpio }));

    if (name === 'tarea' && !idEdicion) {
      const normalizadoNuevo = String(valorLimpio || '')
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .trim()
        .replace(/\s+/g, ' ')
        .toLocaleLowerCase('es-AR');

      const yaExiste = listaProyectos.some(
        (p) =>
          (p.tarea || '')
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '')
            .trim()
            .replace(/\s+/g, ' ')
            .toLocaleLowerCase('es-AR') === normalizadoNuevo
      );

      if (yaExiste) {
        setErrorNombreInput('¡Atención! Ya tenés un proyecto con este nombre.');
      } else {
        setErrorNombreInput('');
      }
    }
  };

  const handleLimpiar = () => {
    setIdEdicion(null);
    setDatosProyecto(crearEstadoInicial());

    setTimeout(() => {
      primerInputRef.current?.focus();
    }, 50);
    setErrorNombreInput('');
  };

  const seleccionarProyecto = (proyecto) => {
    setIdEdicion(proyecto.id);
    setDatosProyecto(construirEstadoEdicion(proyecto));
    setShowModalBusqueda(false);
    setTerminoBusqueda('');
  };

  const handleAgregarEtapaForm = () => {
    setDatosProyecto((prev) => ({
      ...prev,
      etapas: [
        ...prev.etapas,
        { id: Date.now().toString(), nombre: '', completada: false },
      ],
    }));
  };

  const handleEliminarEtapaForm = (index) => {
    if (datosProyecto.etapas.length <= 1) {
      Swal.fire({
        icon: 'warning',
        title: 'Atención',
        text: 'El proyecto debe tener al menos una etapa obligatoria.',
        timer: 2000,
        showConfirmButton: false,
      });
      return;
    }
    const nuevasEtapas = datosProyecto.etapas.filter((_, i) => i !== index);
    setDatosProyecto((prev) => ({ ...prev, etapas: nuevasEtapas }));
  };

  const handleCambioEtapa = (index, nuevoNombre) => {
    const nuevasEtapas = datosProyecto.etapas.map((etapa, i) => {
      if (i === index) {
        return { ...etapa, nombre: nuevoNombre };
      }
      return etapa;
    });
    setDatosProyecto((prev) => ({ ...prev, etapas: nuevasEtapas }));
  };

  const handleToggleEtapaForm = (index) => {
    const nuevasEtapas = datosProyecto.etapas.map((etapa, i) => {
      if (i === index) {
        return { ...etapa, completada: !etapa.completada };
      }
      return etapa;
    });
    setDatosProyecto((prev) => ({ ...prev, etapas: nuevasEtapas }));
  };

  const handleGuardar = async (e) => {
    e.preventDefault();

    const etapaVacia = datosProyecto.etapas.some(
      (etapa) => !etapa.nombre.trim()
    );
    if (etapaVacia) {
      Swal.fire({
        icon: 'warning',
        title: 'Etapas incompletas',
        text: 'Todas las etapas deben tener un nombre asignado.',
      });
      return;
    }

    const payload = {
      ...datosProyecto,
      prioridad: Number(datosProyecto.prioridad || 2),
    };

    if (idEdicion) {
      const resultado = await guardarProyectoEditado(idEdicion, payload);
      if (resultado?.exito) {
        handleLimpiar();
        if (onSuccess) onSuccess();
      }
    } else {
      const resultado = await guardarProyectoNuevo(payload);
      if (resultado?.exito) {
        handleLimpiar();
        if (onSuccess) onSuccess();
      }
    }
  };

  const handleBorrar = async () => {
    if (!idEdicion) return;

    const confirmacion = await Swal.fire({
      icon: 'warning',
      title: '¿Eliminar proyecto?',
      text: '¿Estás segura? Esta acción no se puede deshacer.',
      showCancelButton: true,
      confirmButtonColor: '#FC4A1A',
      cancelButtonColor: '#6c757d',
      confirmButtonText: 'Sí, eliminar',
      cancelButtonText: 'Cancelar',
    });

    if (confirmacion.isConfirmed) {
      const resultado = await borrarProyectoExistente(idEdicion);
      if (resultado?.exito) {
        handleLimpiar();
        if (onSuccess) onSuccess();
      }
    }
  };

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

  return (
    <>
      <form onSubmit={handleGuardar} className="pb-5 mb-5 flex flex-col gap-4">
        <h4 className="font-bold mb-2 text-primary text-center text-xl">
          {idEdicion ? '✏️ Editar Proyecto' : '✨ Nuevo Proyecto'}
        </h4>

        <div className="relative">
          <InputTf
            ref={primerInputRef}
            type="text"
            name="tarea"
            label="Tarea-Proyecto"
            id="floating_tarea_proy"
            value={datosProyecto.tarea}
            onChange={handleChange}
            required
            disabled={Boolean(idEdicion)}
          />
        </div>
        {errorNombreInput && (
          <div className="bg-red-500 text-white text-sm my-1 p-2.5 rounded-xl">
            {errorNombreInput}
          </div>
        )}

        <div className="relative">
          <SelectTf
            name="categoria"
            label="Categoria"
            id="floating_cat_proy"
            value={datosProyecto.categoria}
            onChange={handleChange}
            options={CATEGORIAS_PROYECTOS}
            required
          />
        </div>

        <div className="relative">
          <SelectTf
            name="prioridad"
            label="Prioridad"
            id="floating_prio_proy"
            value={datosProyecto.prioridad}
            onChange={handleChange}
            options={OPCIONES_PRIORIDAD}
            required
          />
        </div>

        <div className="relative">
          <TextareaTf
            name="detalle"
            label="Detalle-Proyecto"
            id="floating_detalle_proy"
            placeholder=" "
            rows="4"
            value={datosProyecto.detalle}
            onChange={handleChange}
          />
        </div>

        <div className="flex flex-col gap-2.5 p-4 rounded-xl">
          <div className="flex justify-between items-center">
            <label className="text-sm font-bold text-body-text flex items-center gap-1.5">
              🎯 Etapas del Proyecto{' '}
              <span className="text-primary text-xs font-normal">
                (Mínimo 1 obligatoria)
              </span>
            </label>
            <Boton
              type="button"
              variant="warning"
              onClick={handleAgregarEtapaForm}
              className="py-1.5 px-3 text-xs"
            >
              <Plus size={14} /> Agregar etapa
            </Boton>
          </div>

          <div className="flex flex-col gap-2 mt-1">
            {datosProyecto.etapas.map((etapa, index) => (
              <div key={etapa.id || index} className="flex items-center gap-2">
                {idEdicion && (
                  <CheckboxTf
                    id={`etapa_completada_${index}`}
                    checked={etapa.completada}
                    onChange={() => handleToggleEtapaForm(index)}
                    title="Marcar etapa como completada"
                  />
                )}
                <InputTf
                  label={`Nombre de la etapa ${index + 1}`}
                  id={`floating_etapa_${index}`}
                  value={etapa.nombre}
                  onChange={(e) => handleCambioEtapa(index, e.target.value)}
                  required
                />
                <button
                  type="button"
                  onClick={() => handleEliminarEtapaForm(index)}
                  className="p-2 text-red-500 hover:bg-red-500/10 rounded-xl transition-colors cursor-pointer"
                  title="Eliminar etapa"
                >
                  <Trash2 size={18} />
                </button>
              </div>
            ))}
          </div>
        </div>

        <NavBar items={menuItems} />
      </form>

      {showModalBusqueda && (() => {
        const proyectosFiltrados = listaProyectos.filter((proyecto) =>
          (proyecto.tarea || '')
            .toLowerCase()
            .includes(terminoBusqueda.toLowerCase())
        );

        return (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs"
            onClick={() => setShowModalBusqueda(false)}
          >
            <div
              className="bg-card text-body-text border border-border-base/40 rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden flex flex-col max-h-[80vh]"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="p-4 border-b border-border-base/30 flex flex-col gap-3">
                <div className="flex justify-between items-center">
                  <h5 className="font-bold m-0 flex items-center gap-2 text-lg">
                    <Search size={20} className="text-primary" /> Buscar Proyecto
                  </h5>
                  <button
                    type="button"
                    onClick={() => setShowModalBusqueda(false)}
                    className="p-1 rounded-full hover:bg-border-base/20 cursor-pointer transition-colors"
                  >
                    <X size={20} />
                  </button>
                </div>
                <input
                  type="text"
                  className="w-full px-4 py-2.5 bg-body-bg text-body-text border border-border-base/40 rounded-xl focus:outline-none focus:border-primary focus:ring-4 focus:ring-(--bs-primary)/25 text-sm shadow-sm"
                  placeholder="Tipeá para filtrar..."
                  value={terminoBusqueda}
                  onChange={(e) => setTerminoBusqueda(e.target.value)}
                  autoFocus
                />
              </div>

              <div className="overflow-y-auto p-2 flex flex-col gap-1">
                {proyectosFiltrados.length > 0 ? (
                  proyectosFiltrados.map((proyecto) => (
                    <button
                      key={proyecto.id}
                      type="button"
                      className="w-full text-left p-3 rounded-xl transition-colors flex justify-between items-center cursor-pointer border border-transparent hover:border-border-base/30"
                      onClick={() => seleccionarProyecto(proyecto)}
                    >
                      <div className="flex flex-col gap-1">
                        <div className="font-bold text-body-text">
                          {proyecto.tarea}
                        </div>
                        <span className="text-xs px-2 py-0.5 rounded-md bg-border-base/20 text-body-text w-fit font-medium">
                          {proyecto.categoria}
                        </span>
                      </div>
                      <span
                        className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                          String(proyecto.prioridad) === '1'
                            ? 'bg-red-500 text-white'
                            : String(proyecto.prioridad) === '2'
                              ? 'bg-amber-400 text-slate-900'
                              : 'bg-cyan-500 text-white'
                        }`}
                      >
                        P{proyecto.prioridad}
                      </span>
                    </button>
                  ))
                ) : (
                  <div className="p-8 text-center text-body-text/60 text-sm font-medium">
                    No se encontraron proyectos en la base de datos.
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

FormProyectos.propTypes = {
  proyectoInicial: PropTypes.object,
  onSuccess: PropTypes.func,
  proyectosExistentes: PropTypes.arrayOf(PropTypes.object),
  onAgregarProyecto: PropTypes.func,
  onActualizarProyecto: PropTypes.func,
  onEliminarProyecto: PropTypes.func,
};