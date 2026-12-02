// ==========================================================
// PÁGINA: AGENDA (src/pages/Calendar.jsx)
//
// Coordina la vista principal de Agenda (/calendar):
// - Centraliza el estado de citas (Modo Libre o Firestore) desde
//   `useCitasManager` para que la cuadrícula, el reporte y el
//   formulario compartan siempre los mismos cambios en vivo.
// - Gestiona vista mes/semana, navegación de fechas, selección de
//   día y apertura del modal para crear o editar eventos.
// ==========================================================

import { useMemo, useRef, useState } from 'react';
import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  Plus,
  Cake,
  Sparkles,
  CheckCircle2,
} from 'lucide-react';

import { useCitasManager } from '../hooks/useCitasManager';
import { CATEGORIAS } from '../utils/constantes';
import {
  toDateKey,
  getDateKeyFromCita,
  generarDiasCuadricula,
  agruparCitasPorDia,
} from '../utils/calculos';
import { ModalTf } from '../components/ui/ModalTf';
import FormCalendar from '../components/form/FormCalendar';
import ReporteCalendar from '../components/reports/ReporteCalendar';
import { BannerCard } from '../components/ui/Cards';

// Devuelve un ícono representativo según la categoría de la cita
function renderIconoCategoria(categoria = '') {
  const cat = categoria.toLowerCase();
  if (cat.includes('cumple') || cat.includes('torta')) {
    return <Cake size={15} className="text-warning shrink-0" />;
  }
  if (cat.includes('evento')) {
    return <Sparkles size={15} className="text-primary shrink-0" />;
  }
  return <CalendarIcon size={15} className="text-primary shrink-0" />;
}

export default function Calendar() {
  // Extraemos todo desde el mismo hook para que la grilla, el reporte
  // y el formulario trabajen sobre la misma lista en Modo Libre y en la nube
  const {
    dataCitas,
    loading,
    agregarCita,
    actualizarCita,
    eliminarCita,
  } = useCitasManager();

  // Estado del modal dinámico para crear/editar citas
  const [modalAbierto, setModalAbierto] = useState(false);
  const [citaEnEdicion, setCitaEnEdicion] = useState(null);

  // Vista de cuadrícula ('mes' o 'semana') y fechas de navegación
  const [vista, setVista] = useState('mes');
  const [fechaBase, setFechaBase] = useState(() => new Date());
  const [diaSeleccionado, setDiaSeleccionado] = useState(() => toDateKey(new Date()));

  // Referencia al bloque superior del reporte para hacer foco/scroll en celular
  const reporteRef = useRef(null);

  const hoyKey = toDateKey(new Date());
  const anioActual = fechaBase.getFullYear();
  const mesActual = fechaBase.getMonth();

  // Resumen mensual: solo categorías con cantidad > 0
  const resumenMes = useMemo(() => {
    const citasDelMes = dataCitas.filter((cita) => {
      const key = getDateKeyFromCita(cita);
      if (!key) return false;
      const [y, m] = key.split('-').map(Number);
      return y === anioActual && m - 1 === mesActual;
    });

    const conteoPorCategoria = CATEGORIAS.reduce((acc, categoria) => {
      const cantidad = citasDelMes.filter(
        (c) => (c.categoria || '').toLowerCase() === categoria.toLowerCase()
      ).length;

      if (cantidad > 0) {
        acc.push({ categoria, cantidad });
      }
      return acc;
    }, []);

    const categoriasConocidas = new Set(CATEGORIAS.map((c) => c.toLowerCase()));
    const otrasCategorias = citasDelMes.reduce((acc, cita) => {
      const catOriginal = (cita.categoria || '').trim();
      if (!catOriginal || categoriasConocidas.has(catOriginal.toLowerCase())) {
        return acc;
      }
      acc[catOriginal] = (acc[catOriginal] || 0) + 1;
      return acc;
    }, {});

    Object.entries(otrasCategorias).forEach(([categoria, cantidad]) => {
      conteoPorCategoria.push({ categoria, cantidad });
    });

    return {
      total: citasDelMes.length,
      desglose: conteoPorCategoria,
    };
  }, [dataCitas, anioActual, mesActual]);

  const diasCuadricula = useMemo(
    () => generarDiasCuadricula(vista, fechaBase),
    [vista, fechaBase]
  );

  const citasPorDia = useMemo(
    () => agruparCitasPorDia(dataCitas),
    [dataCitas]
  );

  const handleNavegar = (direccion) => {
    const nuevaFecha = new Date(fechaBase);
    if (vista === 'semana') {
      nuevaFecha.setDate(nuevaFecha.getDate() + direccion * 7);
    } else {
      nuevaFecha.setMonth(nuevaFecha.getMonth() + direccion);
    }
    setFechaBase(nuevaFecha);
  };

  const handleSeleccionarDia = (key) => {
    setDiaSeleccionado(key);

    if (typeof window !== 'undefined' && window.innerWidth < 768 && reporteRef.current) {
      reporteRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleAbrirNuevaCita = () => {
    setCitaEnEdicion(null);
    setModalAbierto(true);
  };

  const handleAbrirEditarCita = (cita) => {
    setCitaEnEdicion(cita);
    setModalAbierto(true);
  };

  const handleCerrarModal = () => {
    setModalAbierto(false);
    setCitaEnEdicion(null);
  };

  const fechaConsulta = diaSeleccionado || hoyKey;
  const citasDelDia = citasPorDia[fechaConsulta] || [];

  const nombreMesAnio = fechaBase.toLocaleDateString('es-AR', {
    month: 'long',
    year: 'numeric',
  });

  const diasSemanaLabels = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];

  const textoDesglose = resumenMes.desglose
    .map(({ categoria, cantidad }) => `${cantidad} ${categoria.toLowerCase()}`)
    .join(', ');

  return (
    <section id="agenda" className="w-full pb-12">
       <BannerCard
              badgeText="Agenda"
              title="Tus citas, en orden"
              subtitle={
                <>
                  Este mes tenés <strong>{resumenMes.total}</strong>{' '}
                  {resumenMes.total === 1 ? 'registro' : 'registros'}
                  {textoDesglose ? ` — ${textoDesglose}.` : '.'}
                </>
              }
              icon="🌱"
            />
      {/* Encabezado, resumen del mes y disparador del modal */}
      <div className="flex justify-end items-end md:items-end flex-wrap gap-3 mb-4">
        
        <button
          type="button"
          onClick={handleAbrirNuevaCita}
          className="px-4 py-2.5 rounded-xl bg-primary text-[#12211D] font-extrabold flex items-center gap-2 cursor-pointer shadow-sm hover:opacity-95 transition-opacity"
        >
          <Plus size={18} /> Nueva cita
        </button>
      </div>

      {/* En móvil: reporte arriba (order-1) y cuadrícula abajo (order-2).
          En escritorio (lg): cuadrícula a la izquierda (lg:order-1) y reporte a la derecha (lg:order-2). */}
      <div className="flex flex-col lg:grid lg:grid-cols-12 gap-4 items-start">
        {/* CUADRÍCULA MES / SEMANA */}
        <div className="order-2 lg:order-1 lg:col-span-7 w-full bg-card text-body-text border border-border-base rounded-2xl p-5 shadow-sm">
          <div className="flex items-center justify-between flex-wrap gap-2 mb-4">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => handleNavegar(-1)}
                className="p-2 rounded-xl bg-body-bg border border-border-base text-body-text cursor-pointer hover:opacity-80"
                title="Anterior"
              >
                <ChevronLeft size={18} />
              </button>

              <h2 className="font-bold text-lg capitalize m-0 px-1">
                {nombreMesAnio}
              </h2>

              <button
                type="button"
                onClick={() => handleNavegar(1)}
                className="p-2 rounded-xl bg-body-bg border border-border-base text-body-text cursor-pointer hover:opacity-80"
                title="Siguiente"
              >
                <ChevronRight size={18} />
              </button>
            </div>

            {/* Selector Mes / Semana */}
            <div className="flex items-center gap-1 bg-body-bg p-1 rounded-xl border border-border-base">
              <button
                type="button"
                onClick={() => setVista('mes')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
                  vista === 'mes'
                    ? 'bg-primary text-[#12211D]'
                    : 'text-body-text/75 hover:text-body-text'
                }`}
              >
                Mes
              </button>
              <button
                type="button"
                onClick={() => setVista('semana')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-colors ${
                  vista === 'semana'
                    ? 'bg-primary text-[#12211D]'
                    : 'text-body-text/75 hover:text-body-text'
                }`}
              >
                Semana
              </button>
            </div>
          </div>

          {/* Encabezado de días de la semana */}
          <div className="grid grid-cols-7 gap-1.5 text-center mb-2">
            {diasSemanaLabels.map((diaLabel) => (
              <div
                key={diaLabel}
                className="text-xs font-bold text-body-text/70 py-1"
              >
                {diaLabel}
              </div>
            ))}
          </div>

          {/* Celdas mapeadas */}
          <div className="grid grid-cols-7 gap-1.5">
            {diasCuadricula.map(({ fecha, key, esMesActual }) => {
              const itemsDia = citasPorDia[key] || [];
              const tieneItems = itemsDia.length > 0;
              const esSeleccionado = fechaConsulta === key;
              const esHoy = hoyKey === key;
              const primeraCita = itemsDia[0];

              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => handleSeleccionarDia(key)}
                  className={`min-h-16 p-1.5 rounded-xl border text-left flex flex-col justify-between transition-all cursor-pointer ${
                    esSeleccionado
                      ? 'bg-(--tf-soft-celeste) border-primary ring-2 ring-primary/40'
                      : 'bg-body-bg/70 border-border-base hover:bg-(--tf-soft-celeste)/50'
                  } ${!esMesActual && vista === 'mes' ? 'opacity-45' : ''}`}
                >
                  <div className="flex items-center justify-between w-full">
                    <span
                      className={`text-xs font-bold px-1.5 py-0.5 rounded-full ${
                        esHoy ? 'bg-success text-[#12211D]' : 'text-body-text'
                      }`}
                    >
                      {fecha.getDate()}
                    </span>

                    {tieneItems && (
                      <CheckCircle2 size={14} className="text-primary shrink-0" />
                    )}
                  </div>

                  <div className="flex items-center gap-1 mt-1 truncate">
                    {tieneItems ? (
                      <>
                        {renderIconoCategoria(primeraCita.categoria)}
                        <span className="text-[11px] truncate text-body-text/85">
                          {primeraCita.titulo}
                        </span>
                      </>
                    ) : (
                      <span className="text-[10px] text-body-text/40">—</span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* REPORTE DE CITAS DEL DÍA SELECCIONADO */}
        <div
          ref={reporteRef}
          className="order-1 lg:order-2 lg:col-span-5 w-full scroll-mt-4"
        >
          <ReporteCalendar
            citas={citasDelDia}
            loadingExterno={loading}
            titulo={
              fechaConsulta === hoyKey
                ? 'Hoy & detalle del día'
                : `Detalle del ${fechaConsulta}`
            }
            onEditarCita={handleAbrirEditarCita}
            onActualizarCita={actualizarCita}
            onEliminarCita={eliminarCita}
          />
        </div>
      </div>

      {/* FORMULARIO EN MODAL DINÁMICO */}
      <ModalTf
        isOpen={modalAbierto}
        onClose={handleCerrarModal}
        title={citaEnEdicion ? 'Editar cita o evento' : 'Nueva cita o evento'}
        maxWidth="max-w-2xl"
      >
        <FormCalendar
          key={citaEnEdicion?.id || 'nueva-cita'}
          citaInicial={citaEnEdicion}
          citasExistentes={dataCitas}
          onAgregarCita={agregarCita}
          onActualizarCita={actualizarCita}
          onSuccess={handleCerrarModal}
        />
      </ModalTf>
    </section>
  );
}
