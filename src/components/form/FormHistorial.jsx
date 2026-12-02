import { useState } from 'react';
import { Search, RefreshCw, Trash2, Eraser, X } from 'lucide-react';
import Swal from 'sweetalert2';
import { SelectTf, TextareaTf } from '../ui/FormFields';

import { useDiarioManager } from '../../hooks/useDiarioManager';
import { useProyectosManager } from '../../hooks/useProyectosManager';
import { OPCIONES_ANIMO, OPCIONES_AVANCE } from '../../utils/constantes';
import { NavBar } from '../layout/NavBar';

export default function FormHistorial() {
  const { dataDiario, actualizarDiario, eliminarDiario } = useDiarioManager();
  const { dataProyectos } = useProyectosManager();
  
  const [datosDiario, setDatosDiario] = useState({ 
    id_tarea: '', 
    id_etapa: '',
    estado_animo: '', 
    estado_avance: '', 
    resumen_dia: '' 
  });

  const [idEdicion, setIdEdicion] = useState(null);
  const [showModalBusqueda, setShowModalBusqueda] = useState(false);
  const [terminoBusqueda, setTerminoBusqueda] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setDatosDiario({ ...datosDiario, [name]: value });
  };

  const handleLimpiar = () => {
    setIdEdicion(null);
    setDatosDiario({ id_tarea: '', id_etapa: '', estado_animo: '', estado_avance: '', resumen_dia: '' });
  };

  const seleccionarRegistro = (registro) => {
    setIdEdicion(registro.id);
    
    setDatosDiario({
      id_tarea: registro.id_tarea || '',
      id_etapa: registro.id_etapa || 'unica',
      estado_animo: registro.estado_animo || '',
      estado_avance: registro.estado_avance || '',
      resumen_dia: registro.resumen_dia || ''
    });

    setShowModalBusqueda(false);
    setTerminoBusqueda(''); 
  };

  const handleGuardar = async (e) => {
    if (e) e.preventDefault();
    if (idEdicion) {
      const datosAEnviar = {
        ...datosDiario,
        id_etapa: datosDiario.id_etapa === 'unica' ? '' : datosDiario.id_etapa
      };

      const resultado = await actualizarDiario(idEdicion, datosAEnviar);
      if (resultado.exito) handleLimpiar(); 
    } else {
      Swal.fire({
        icon: 'info',
        title: 'Buscá un registro',
        text: 'Usá la lupa para buscar un registro existente que quieras editar.',
        confirmButtonColor: '#4ABDAC'
      });
    }
  };

  const handleBorrar = async () => {
    if (!idEdicion) return;

    const confirmacion = await Swal.fire({
      icon: 'warning',
      title: '¿Eliminar registro?',
      text: '¿Estás segura? Esta acción no se puede deshacer.',
      showCancelButton: true,
      confirmButtonColor: '#FC4A1A', 
      cancelButtonColor: '#6c757d',
      confirmButtonText: 'Sí, eliminar',
      cancelButtonText: 'Cancelar'
    });

    if (confirmacion.isConfirmed) {
      const resultado = await eliminarDiario(idEdicion);
      if (resultado.exito) handleLimpiar();
    }
  };

  const menuItems = [
    { 
      id: 'buscar', 
      label: 'Buscar', 
      accion: () => setShowModalBusqueda(true), 
      icon: Search,
      desactivado: false,
      color: '#ffffff'
    },
    { 
      id: 'accion-principal', 
      label: 'Actualizar', 
      accion: handleGuardar, 
      icon: RefreshCw,
      desactivado: false,
      isMain: true,
      color: '#4ABDAC'
    },
    { 
      id: 'borrar', 
      label: 'Borrar', 
      accion: handleBorrar, 
      icon: Trash2,
      desactivado: !idEdicion,
      color: '#FC4A1A'
    },
    { 
      id: 'limpiar', 
      label: 'Limpiar', 
      accion: handleLimpiar, 
      icon: Eraser,
      desactivado: false,
      color: '#ffffff'
    },
  ];

  const opcionesTareasYEtapas = dataProyectos.flatMap(proyecto => {
    const etapas = proyecto.etapas && proyecto.etapas.length > 0 
      ? proyecto.etapas 
      : [{ id: 'unica', nombre: 'General' }];

    return [
      { value: `header-${proyecto.id}`, label: `📁 [ ${proyecto.tarea.toUpperCase()} ]`, disabled: true },
      ...etapas.map(etapa => ({
        value: `${proyecto.id}|${etapa.id}`,
        label: `     └─ 🎯 ${etapa.nombre}`
      }))
    ];
  });

  return (
    <>
        <form onSubmit={handleGuardar} className="pb-5 mb-5 flex flex-col gap-4">
          <h4 className="font-bold mb-2 text-center text-xl">
            {idEdicion ? '✏️ Editar Registro Diario' : '🔍 Buscar Historial'}
          </h4>

          {/* SELECT UNIFICADO TAREA / ETAPA */}
          <div className="relative">
            <SelectTf
              id="floating_tarea_historial"
              label="Tarea / Etapa del Proyecto (Modificar)"
              value={datosDiario.id_tarea ? `${datosDiario.id_tarea}|${datosDiario.id_etapa || 'unica'}` : ''}
              onChange={(e) => {
                const valor = e.target.value;
                if (!valor || valor.startsWith('header-')) return;
                
                const [idProyecto, idEtapa] = valor.split('|');
                setDatosDiario({
                  ...datosDiario,
                  id_tarea: idProyecto,
                  id_etapa: idEtapa
                });
              }}
              disabled={!idEdicion}
              placeholder="Seleccioná la tarea o etapa correcta..."
              options={opcionesTareasYEtapas}
            />
          </div>

          {/* SELECT ESTADO ANIMO */}
          <div className="relative">
            <SelectTf
              name="estado_animo"
              label="Estado_Animo"
              id="floating_estado_animo"
              value={datosDiario.estado_animo}
              onChange={handleChange}
              options={OPCIONES_ANIMO.map(({ valor, etiqueta }) => (
                <option key={valor} value={valor}>{etiqueta}</option>
              ))}
              placeholder='¿Cómo arrancamos?'
              required
              disabled={!idEdicion}
            />
          </div>

          {/* SELECT ESTADO AVANCE */}
          <div className="relative">
            <SelectTf
              name="estado_avance"
              label="Estado de Avance"
              id="floating_estado_avance"
              value={datosDiario.estado_avance}
              onChange={handleChange}
              options={OPCIONES_AVANCE.map(({ valor, etiqueta }) => (
                <option key={valor} value={valor}>{etiqueta}</option>
              ))}
              placeholder="¿Cuánto avanzamos?"
              required
              disabled={!idEdicion}
            />
          </div>

          {/* RESUMEN DIARIO */}
          <div className="relative">
             <TextareaTf 
                name="resumen_dia"
                id="floating_resumen_dia"
                label="Resumen Diario / Balance:" 
                placeholder=" "  
                value={datosDiario.resumen_dia}
                onChange={handleChange}
                disabled={!idEdicion}
              />
          </div>

          <NavBar items={menuItems} />
        </form>


      {/* MODAL DE BÚSQUEDA DEL HISTORIAL (Estructura idéntica a Proyectos) */}
      {showModalBusqueda && (() => {
        const historialFiltrado = dataDiario.filter((registro) => {
          const resumen = (registro.resumen_dia || '').toLowerCase();
          const fechaStr = registro.fecha ? String(registro.fecha).toLowerCase() : ''; 
          const busqueda = terminoBusqueda.toLowerCase();
          
          return fechaStr.includes(busqueda) || resumen.includes(busqueda);
        });

        return (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs"
            onClick={() => setShowModalBusqueda(false)}
          >
            <div className="bg-card text-body-text border border-border-base/40 rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden flex flex-col max-h-[80vh]"
              onClick={(e) => e.stopPropagation()}
            >
              
              <div className="p-4 border-b border-border-base/30 flex flex-col gap-3">
                <div className="flex justify-between items-center">
                  <h5 className="font-bold m-0 flex items-center gap-2 text-lg">
                    <Search size={20} className="text-primary" /> Buscar en Historial
                  </h5>
                  <button type="button" onClick={() => setShowModalBusqueda(false)} className="p-1 rounded-full hover:bg-border-base/20 cursor-pointer transition-colors">
                    <X size={20} />
                  </button>
                </div>
                
                <input 
                  type="text" 
                  className="w-full px-4 py-2.5 bg-body-bg text-body-text border border-border-base/40 rounded-xl focus:outline-none focus:border-primary focus:ring-4 focus:ring-(--bs-primary)/25 text-sm shadow-sm" 
                  placeholder="Buscar por fecha (ej: 24/10) o resumen..." 
                  value={terminoBusqueda}
                  onChange={(e) => setTerminoBusqueda(e.target.value)}
                  autoFocus
                />
              </div>

              <div className="overflow-y-auto p-2 flex flex-col gap-1">
                {historialFiltrado.length > 0 ? (
                  historialFiltrado.map((registro) => {
                    const proyecto = dataProyectos.find(p => String(p.id) === String(registro.id_tarea));
                    const etapa = proyecto?.etapas?.find(e => String(e.id) === String(registro.id_etapa));
                    
                    const nombreEtapa = etapa ? etapa.nombre : (!registro.id_etapa || registro.id_etapa === 'unica' ? 'General' : 'General');
                    
                    return (
                      <button 
                        key={registro.id} 
                        type="button" 
                        className="w-full text-left p-3.5 rounded-xl hover:bg-(--bs-border-color)/15 transition-colors flex flex-col gap-2 cursor-pointer border border-transparent hover:border-border-base/30"
                        onClick={() => seleccionarRegistro(registro)}
                      >
                        <div className="flex justify-between items-center w-full">
                          <span className="font-bold text-primary flex items-center gap-2 text-sm">
                             📅 {registro.fecha ? new Date(registro.fecha).toLocaleString('es-AR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : 'Sin fecha'}
                          </span>
                          <span className="text-xs px-2 py-0.5 rounded-md border border-border-base/40 text-body-text/80 font-medium whitespace-nowrap">
                            {registro.estado_avance || 'Sin avance'}
                          </span>
                        </div>
                        
                        <div className="flex flex-col gap-0.5 px-2.5 py-1.5 rounded-lg bg-(--bs-border-color)/15 text-xs font-medium">
                          <div className="text-body-text font-semibold flex items-center gap-1.5 truncate">
                            📁 {proyecto ? proyecto.tarea : 'Tarea desconocida'}
                          </div>
                          <div className="text-body-text/80 flex items-center gap-1.5 ps-3 truncate">
                            🎯 {nombreEtapa}
                          </div>
                        </div>

                        <div className="text-body-text/70 text-xs truncate">
                          {registro.resumen_dia || 'Sin resumen cargado...'}
                        </div>
                      </button>
                    );
                  })
                ) : (
                  <div className="p-8 text-center text-body-text/60 text-sm font-medium">
                    No se encontraron registros en el historial.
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