// ==========================================================
// FORMULARIO DE CALENDARIO (src/components/form/FormCalendar.jsx)
//
// Gestiona alta, edición y búsqueda rápida de citas/eventos.
// Prioriza las funciones y la lista recibidas por props desde
// Calendar.jsx para que los cambios en Modo Libre se reflejen en
// todo el calendario al instante.
// ==========================================================

import { useState } from 'react';
import PropTypes from 'prop-types';
import { Search, Save, RefreshCw, Eraser, X } from 'lucide-react';

import { useCitasManager } from '../../hooks/useCitasManager';
import { CATEGORIAS } from '../../utils/constantes';
import { NavBar } from '../layout/NavBar';
import { InputTf, SelectTf, TextareaTf } from '../ui/FormFields';

const ESTADO_INICIAL = {
  titulo: '',
  fecha_inicio: '',
  fecha_fin: '',
  categoria: '',
  ubicacion: '',
  detalle: '',
};

function construirEstadoCita(citaInicial) {
  if (!citaInicial?.id) return ESTADO_INICIAL;
  return {
    titulo: citaInicial.titulo || '',
    fecha_inicio: citaInicial.fecha_inicio || '',
    fecha_fin: citaInicial.fecha_fin || '',
    categoria: citaInicial.categoria || '',
    ubicacion: citaInicial.ubicacion || '',
    detalle: citaInicial.detalle || '',
  };
}

export default function FormCalendar({
  citaInicial = null,
  onSuccess = null,
  citasExistentes = null,
  onAgregarCita = null,
  onActualizarCita = null,
}) {
  // Respaldo del hook si FormCalendar se renderiza fuera de Calendar.jsx
  const manager = useCitasManager();
  const listaCitas = Array.isArray(citasExistentes) ? citasExistentes : manager.dataCitas;
  const guardarNuevaCita = onAgregarCita || manager.agregarCita;
  const guardarEdicionCita = onActualizarCita || manager.actualizarCita;

  const [datosCita, setDatosCita] = useState(() => construirEstadoCita(citaInicial));
  const [idEdicion, setIdEdicion] = useState(() => citaInicial?.id || null);
  const [showModalBusqueda, setShowModalBusqueda] = useState(false);
  const [terminoBusqueda, setTerminoBusqueda] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setDatosCita((prev) => ({ ...prev, [name]: value }));
  };

  const handleLimpiar = () => {
    setIdEdicion(null);
    setDatosCita(ESTADO_INICIAL);
  };

  const seleccionarCita = (cita) => {
    setIdEdicion(cita.id);
    setDatosCita(construirEstadoCita(cita));
    setShowModalBusqueda(false);
    setTerminoBusqueda('');
  };

  const handleGuardar = async (e) => {
    if (e) e.preventDefault();

    if (idEdicion) {
      const resultado = await guardarEdicionCita(idEdicion, datosCita);
      if (resultado?.exito) {
        handleLimpiar();
        if (onSuccess) onSuccess();
      }
    } else {
      const resultado = await guardarNuevaCita(datosCita);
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
      id: 'limpiar',
      label: 'Limpiar',
      accion: handleLimpiar,
      icon: Eraser,
      desactivado: false,
      color: '#ffffff',
    },
  ];

  const citasFiltradas = listaCitas.filter((cita) =>
    (cita.titulo || '').toLowerCase().includes(terminoBusqueda.toLowerCase())
  );

  return (
    <>
      <form onSubmit={handleGuardar} className="flex flex-col gap-4">
        <h4 className="font-bold mb-1 text-primary text-center text-xl">
          {idEdicion ? '✏️ Editar Cita/Evento' : '✨ Nueva Cita/Evento'}
        </h4>

        <div className="text-xs text-body-text/80">
          Hacé clic en el ícono del calendario o en los números.
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <InputTf
            label="Fecha y Hora de Inicio"
            id="floating_fi"
            type="datetime-local"
            name="fecha_inicio"
            value={datosCita.fecha_inicio}
            onChange={handleChange}
            required
          />

          <InputTf
            label="Fecha y Hora de Fin"
            id="floating_ff"
            type="datetime-local"
            name="fecha_fin"
            value={datosCita.fecha_fin}
            onChange={handleChange}
          />

          <SelectTf
            label="Categoria"
            id="floating_cat_cal"
            name="categoria"
            value={datosCita.categoria}
            onChange={handleChange}
            required
            placeholder="Seleccione Categoría"
            options={CATEGORIAS}
          />
        </div>

        <InputTf
          label="Cita/Evento"
          id="floating_titulo_cal"
          name="titulo"
          value={datosCita.titulo}
          onChange={handleChange}
          required
        />

        <InputTf
          label="Ubicacion"
          id="floating_ubicacion_cal"
          name="ubicacion"
          value={datosCita.ubicacion}
          onChange={handleChange}
        />

        <TextareaTf
          label="Detalle-Proyecto"
          id="floating_detalle_cal"
          name="detalle"
          rows={4}
          value={datosCita.detalle}
          onChange={handleChange}
        />

        <NavBar items={menuItems} />
      </form>

      {showModalBusqueda && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs"
          onClick={() => setShowModalBusqueda(false)}
        >
          <div
            className="bg-card text-body-text border border-border-base rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden flex flex-col max-h-[80vh]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-4 border-b border-border-base flex flex-col gap-3">
              <div className="flex justify-between items-center">
                <h5 className="font-bold m-0 flex items-center gap-2 text-lg">
                  <Search size={20} className="text-primary" /> Buscar Evento
                </h5>
                <button
                  type="button"
                  onClick={() => setShowModalBusqueda(false)}
                  className="p-1 rounded-full hover:bg-(--bs-border-color)/20 cursor-pointer transition-colors"
                >
                  <X size={20} />
                </button>
              </div>
              <input
                type="text"
                className="w-full px-4 py-2.5 bg-body-bg text-body-text border border-border-base rounded-xl focus:outline-none focus:border-primary focus:ring-4 focus:ring-(--bs-primary)/25 text-sm shadow-sm"
                placeholder="Tipeá para filtrar..."
                value={terminoBusqueda}
                onChange={(e) => setTerminoBusqueda(e.target.value)}
                autoFocus
              />
            </div>

            <div className="overflow-y-auto p-2 flex flex-col gap-1">
              {citasFiltradas.length > 0 ? (
                citasFiltradas.map((cita) => (
                  <button
                    key={cita.id}
                    type="button"
                    className="w-full text-left p-3.5 rounded-xl transition-colors flex justify-between items-start cursor-pointer border border-transparent hover:border-border-base/30"
                    onClick={() => seleccionarCita(cita)}
                  >
                    <div className="flex flex-col gap-1">
                      <div className="font-bold text-body-text">{cita.titulo}</div>
                      <span className="text-xs text-body-text">
                        Inicio:{' '}
                        {new Date(cita.fecha_inicio).toLocaleString('es-AR', {
                          dateStyle: 'short',
                          timeStyle: 'short',
                        })}
                      </span>
                      <span className="text-xs px-2 py-0.5 rounded-md bg-(--bs-border-color)/20 text-body-text w-fit font-medium mt-1">
                        {cita.categoria}
                      </span>
                    </div>
                  </button>
                ))
              ) : (
                <div className="p-8 text-center text-body-text text-sm font-medium">
                  No se encontraron eventos en la base de datos.
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}

FormCalendar.propTypes = {
  citaInicial: PropTypes.object,
  onSuccess: PropTypes.func,
  citasExistentes: PropTypes.arrayOf(PropTypes.object),
  onAgregarCita: PropTypes.func,
  onActualizarCita: PropTypes.func,
};
