// ==========================================================
// FORMULARIO COMPLETO DE IDEAS Y BACKLOG (src/components/form/FormIdeas.jsx)
// ==========================================================
// Responsabilidad:
// - Crear, buscar, editar, eliminar o convertir ideas a proyectos.
// - Priorizar listas y funciones recibidas desde `IdeasBacklog`
//   para que los cambios en Modo Libre se reflejen de inmediato;
//   usa los hooks solo como respaldo si se monta de forma aislada.
// ==========================================================

import { useState } from 'react';
import PropTypes from 'prop-types';
import {
  Search,
  Plus,
  Save,
  Trash2,
  RefreshCw,
  Eraser,
  X,
  CheckSquare,
} from 'lucide-react';
import Swal from 'sweetalert2';
import { SelectTf, TextareaTf, InputTf, CheckboxTf } from '../ui/FormFields';
import { Boton } from '../ui/ButtonsBadge';
import { useIdeasManager } from '../../hooks/useIdeasManager';
import { useProyectosManager } from '../../hooks/useProyectosManager';
import { CATEGORIAS, PRIORIDADES } from '../../utils/constantes';
import { NavBar } from '../layout/NavBar';

// Normaliza nombres para detectar duplicados sin importar tildes o mayúsculas
const normalizarTexto = (texto = '') =>
  texto
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
    .replace(/\s+/g, ' ')
    .toLocaleLowerCase('es-AR');

const crearEstadoVacio = () => ({
  tarea: '',
  detalle_idea: '',
  categoria: '',
  prioridad: '',
  Convertir_a_tarea: false,
  etapas: [],
});

const construirEstadoDesdeIdea = (idea) => ({
  tarea: idea.tarea || '',
  detalle_idea: idea.detalle_idea || '',
  categoria: idea.categoria || '',
  prioridad: idea.prioridad !== undefined && idea.prioridad !== null ? String(idea.prioridad) : '',
  Convertir_a_tarea: Boolean(idea.Convertir_a_tarea),
  etapas: Array.isArray(idea.etapas) ? idea.etapas : [],
});

const OPCIONES_PRIORIDAD = PRIORIDADES.map(({ valor, etiqueta }) => ({
  value: String(valor),
  label: etiqueta,
}));

export default function FormIdeas({
  ideaInicial = null,
  onSuccess = null,
  ideasExistentes = null,
  proyectosExistentes = null,
  onAgregarIdea = null,
  onActualizarIdea = null,
  onEliminarIdea = null,
  onAgregarProyecto = null,
}) {
  const ideasManager = useIdeasManager();
  const proyectosManager = useProyectosManager();

  const listaIdeas = Array.isArray(ideasExistentes)
    ? ideasExistentes
    : ideasManager.dataIdeas;
  const listaProyectos = Array.isArray(proyectosExistentes)
    ? proyectosExistentes
    : proyectosManager.dataProyectos;

  const guardarIdeaNueva = onAgregarIdea || ideasManager.agregarIdea;
  const guardarIdeaEditada = onActualizarIdea || ideasManager.actualizarIdea;
  const borrarIdeaExistente = onEliminarIdea || ideasManager.eliminarIdea;
  const crearProyectoOficial = onAgregarProyecto || proyectosManager.agregarProyecto;

  const [datosIdeas, setDatosIdeas] = useState(() =>
    ideaInicial?.id
      ? construirEstadoDesdeIdea(ideaInicial)
      : crearEstadoVacio()
  );
  const [idEdicion, setIdEdicion] = useState(() => ideaInicial?.id || null);

  const [nuevaEtapa, setNuevaEtapa] = useState('');
  const [errorNombreInput, setErrorNombreInput] = useState('');
  const [showModalBusqueda, setShowModalBusqueda] = useState(false);
  const [terminoBusqueda, setTerminoBusqueda] = useState('');

  // Limpia el formulario completo y vuelve a modo creación
  const handleLimpiar = () => {
    setIdEdicion(null);
    setDatosIdeas(crearEstadoVacio());
    setNuevaEtapa('');
    setErrorNombreInput('');
  };

  // Carga una idea elegida desde el modal de búsqueda
  const seleccionarIdea = (idea) => {
    setIdEdicion(idea.id);
    setDatosIdeas(construirEstadoDesdeIdea(idea));
    setErrorNombreInput('');
    setShowModalBusqueda(false);
    setTerminoBusqueda('');
  };

  // Maneja cambios en inputs, selects y checkboxes
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    const valorFinal = type === 'checkbox' ? checked : value;

    setDatosIdeas((prev) => ({
      ...prev,
      [name]: valorFinal,
    }));

    if (name === 'tarea' && !idEdicion) {
      const normalizadoNuevo = normalizarTexto(String(valorFinal || ''));
      if (!normalizadoNuevo) {
        setErrorNombreInput('');
        return;
      }

      const yaExisteEnProyectos = listaProyectos.some(
        (p) => normalizarTexto(p.tarea) === normalizadoNuevo
      );
      const yaExisteEnIdeas = listaIdeas.some(
        (i) => normalizarTexto(i.tarea) === normalizadoNuevo
      );

      if (yaExisteEnProyectos || yaExisteEnIdeas) {
        setErrorNombreInput(
          '¡Atención! Ya tenés un proyecto o idea con este nombre.'
        );
      } else {
        setErrorNombreInput('');
      }
    }
  };

  // Agrega una etapa a la lista local
  const handleAgregarEtapa = () => {
    if (!nuevaEtapa.trim()) return;
    setDatosIdeas((prev) => ({
      ...prev,
      etapas: [
        ...prev.etapas,
        {
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          nombre: nuevaEtapa.trim(),
          completada: false,
        },
      ],
    }));
    setNuevaEtapa('');
  };

  // Quita una etapa de la lista local
  const handleEliminarEtapa = (idEtapa) => {
    setDatosIdeas((prev) => ({
      ...prev,
      etapas: prev.etapas.filter((etapa) => etapa.id !== idEtapa),
    }));
  };

  // Guarda idea nueva, actualiza existente o convierte a proyecto oficial
  const handleGuardar = async (e) => {
    if (e) e.preventDefault();

    if (!datosIdeas.tarea.trim()) {
      await Swal.fire({
        icon: 'warning',
        title: 'Falta el título',
        text: 'Por favor ingresá el nombre de la idea.',
        confirmButtonColor: '#4ABDAC',
      });
      return;
    }

    if (datosIdeas.Convertir_a_tarea && datosIdeas.etapas.length === 0) {
      await Swal.fire({
        icon: 'warning',
        title: 'Etapas requeridas',
        text: 'Para convertir una idea en proyecto oficial debés cargar al menos una etapa obligatoria.',
        confirmButtonColor: '#FC4A1A',
      });
      return;
    }

    if (datosIdeas.Convertir_a_tarea) {
      const resultadoProyecto = await crearProyectoOficial({
        tarea: datosIdeas.tarea.trim(),
        detalle: datosIdeas.detalle_idea?.trim() || '',
        categoria: datosIdeas.categoria || 'Personal',
        prioridad: datosIdeas.prioridad || '2',
        etapas: datosIdeas.etapas,
        fecha_alta: new Date().toLocaleDateString('en-CA'),
      });

      if (resultadoProyecto?.exito) {
        if (idEdicion) {
          await borrarIdeaExistente(idEdicion);
        }

        await Swal.fire({
          icon: 'success',
          title: '¡Proyecto Creado!',
          text: 'La idea se convirtió en proyecto oficial y se retiró del backlog.',
          confirmButtonColor: '#4ABDAC',
          timer: 2000,
          showConfirmButton: false,
        });

        handleLimpiar();
        if (onSuccess) onSuccess();
      }
      return;
    }

    if (idEdicion) {
      const payloadEdicion = {
        ...datosIdeas,
        categoria: datosIdeas.categoria || 'Personal',
        prioridad: Number(datosIdeas.prioridad || 2),
      };
      const resultado = await guardarIdeaEditada(idEdicion, payloadEdicion);
      if (resultado?.exito) {
        handleLimpiar();
        if (onSuccess) onSuccess();
      }
    } else {
      const resultado = await guardarIdeaNueva({
        ...datosIdeas,
        categoria: datosIdeas.categoria || 'Personal',
        prioridad: Number(datosIdeas.prioridad || 2),
      });
      if (resultado?.exito) {
        handleLimpiar();
        if (onSuccess) onSuccess();
      }
    }
  };

  // Elimina la idea en edición previa confirmación
  const handleBorrar = async () => {
    if (!idEdicion) return;

    const confirmacion = await Swal.fire({
      icon: 'warning',
      title: '¿Eliminar Idea?',
      text: '¿Estás segur@? Esta acción no se puede deshacer.',
      showCancelButton: true,
      confirmButtonColor: '#FC4A1A',
      cancelButtonColor: '#6c757d',
      confirmButtonText: 'Sí, eliminar',
      cancelButtonText: 'Cancelar',
    });

    if (confirmacion.isConfirmed) {
      const resultado = await borrarIdeaExistente(idEdicion);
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
      label: datosIdeas.Convertir_a_tarea
        ? 'Convertir & Crear'
        : idEdicion
          ? 'Actualizar'
          : 'Guardar',
      accion: handleGuardar,
      icon: idEdicion ? RefreshCw : Save,
      desactivado: false,
      isMain: true,
      color: datosIdeas.Convertir_a_tarea
        ? '#4ABDAC'
        : idEdicion
          ? '#4ABDAC'
          : '#A5F861',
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
      <form onSubmit={handleGuardar} className="pb-4 flex flex-col gap-4">
        <h4 className="font-bold mb-1 text-primary text-center text-xl">
          {datosIdeas.Convertir_a_tarea
            ? '✨ Convertir Idea a Proyecto'
            : idEdicion
              ? '✏️ Editar / Madurar Idea'
              : '✨ Nueva Idea Completa'}
        </h4>

        <InputTf
          name="tarea"
          id="floating_tarea_ideas"
          label="Nombre de la idea"
          placeholder=" "
          value={datosIdeas.tarea}
          onChange={handleChange}
          required
        />

        {errorNombreInput && (
          <div className="bg-red-500 text-white text-sm my-1 p-2.5 rounded-xl">
            {errorNombreInput}
          </div>
        )}

        <TextareaTf
          name="detalle_idea"
          id="floating_detalle_idea"
          label="Detalle Idea (Opcional)"
          placeholder=" "
          rows="4"
          value={datosIdeas.detalle_idea}
          onChange={handleChange}
        />

        <div className="text-sm font-semibold text-body-text pt-1">
          Categoría y Prioridad:
        </div>

        <SelectTf
          name="categoria"
          id="floating_cat_ideas"
          label="Categoría"
          value={datosIdeas.categoria}
          onChange={handleChange}
          options={CATEGORIAS}
        />

        <SelectTf
          name="prioridad"
          id="floating_prio_ideas"
          label="Prioridad"
          value={datosIdeas.prioridad}
          onChange={handleChange}
          options={OPCIONES_PRIORIDAD}
        />

        <div className="flex items-center gap-3 py-2 bg-card/10 p-3 rounded-xl border border-border-base">
          <CheckboxTf
            name="Convertir_a_tarea"
            id="convertir_a_proyecto"
            checked={Boolean(datosIdeas.Convertir_a_tarea)}
            onChange={handleChange}
            title="Convertir a Tarea/Proyecto"
            label="Convertir a tarea"
          />
          <span className="font-bold text-body-text text-sm flex items-center gap-1.5">
            <CheckSquare size={16} className="text-danger shrink-0" />
            Convertir a Proyecto oficial (Requiere al menos 1 etapa)
          </span>
        </div>

        <div className="flex flex-col gap-2 border-t border-border-base/30 pt-4 mt-1">
          <div className="flex gap-2 items-center">
            <InputTf
              name="etapas_proyecto"
              id="floating_etapas"
              label="🎯 Etapas del Proyecto * (Obligatorias para convertir)"
              placeholder=" "
              value={nuevaEtapa}
              onChange={(e) => setNuevaEtapa(e.target.value)}
            />
            <Boton
              type="button"
              variant="primary"
              onClick={handleAgregarEtapa}
              className="px-3.5 py-2.5 text-xs font-bold shrink-0 inline-flex items-center gap-1"
            >
              <Plus size={16} /> Añadir
            </Boton>
          </div>

          {datosIdeas.etapas.length > 0 && (
            <ul className="flex flex-col gap-1.5 mt-2 bg-body-bg p-3 rounded-xl border border-border-base/30 m-0">
              {datosIdeas.etapas.map((etapa) => (
                <li
                  key={etapa.id}
                  className="flex justify-between items-center text-xs bg-card px-3 py-2 rounded-lg border border-border-base/20"
                >
                  <span>🎯 {etapa.nombre}</span>
                  <Boton
                    type="button"
                    variant="danger"
                    onClick={() => handleEliminarEtapa(etapa.id)}
                    className="p-1.5"
                    title="Quitar etapa"
                  >
                    <Trash2 size={14} />
                  </Boton>
                </li>
              ))}
            </ul>
          )}
        </div>

        <NavBar items={menuItems} />
      </form>

      {showModalBusqueda && (() => {
        const ideasFiltradas = listaIdeas.filter((idea) =>
          (idea.tarea || '')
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
                    <Search size={20} className="text-primary" /> Buscar Idea
                  </h5>
                  <Boton
                    type="button"
                    variant="secondary"
                    onClick={() => setShowModalBusqueda(false)}
                    className="p-1.5"
                    title="Cerrar búsqueda"
                  >
                    <X size={18} />
                  </Boton>
                </div>

                <InputTf
                  id="floating_filter"
                  label="Tipeá para filtrar..."
                  name="filter_input"
                  placeholder=" "
                  value={terminoBusqueda}
                  onChange={(e) => setTerminoBusqueda(e.target.value)}
                  autoFocus
                />
              </div>

              <div className="overflow-y-auto p-2 flex flex-col gap-1">
                {ideasFiltradas.length > 0 ? (
                  ideasFiltradas.map((idea) => (
                    <Boton
                      key={idea.id}
                      type="button"
                      variant="secondary"
                      className="w-full text-left p-3 rounded-xl flex justify-between items-center"
                      onClick={() => seleccionarIdea(idea)}
                    >
                      <div className="flex flex-col gap-1 items-start">
                        <div className="font-bold text-body-text">
                          {idea.tarea}
                        </div>
                        {idea.categoria && (
                          <span className="text-xs px-2 py-0.5 rounded-md bg-border-base/20 text-body-text font-medium">
                            {idea.categoria}
                          </span>
                        )}
                      </div>
                      {idea.prioridad && (
                        <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-primary text-[#12211D]">
                          P{idea.prioridad}
                        </span>
                      )}
                    </Boton>
                  ))
                ) : (
                  <div className="p-8 text-center text-body-text/60 text-sm font-medium">
                    No se encontraron ideas registradas.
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

FormIdeas.propTypes = {
  ideaInicial: PropTypes.object,
  onSuccess: PropTypes.func,
  ideasExistentes: PropTypes.arrayOf(PropTypes.object),
  proyectosExistentes: PropTypes.arrayOf(PropTypes.object),
  onAgregarIdea: PropTypes.func,
  onActualizarIdea: PropTypes.func,
  onEliminarIdea: PropTypes.func,
  onAgregarProyecto: PropTypes.func,
};