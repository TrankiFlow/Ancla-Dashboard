// ==========================================================
// COMPONENTE: FormTareaDiaria (src/components/form/FormTareaDiaria.jsx)
// ==========================================================
// Responsabilidad:
// - Mostrar el saludo superior compatible con usuarios sin login
//   (si hay usuario logueado muestra su nombre; si no, "¿Cómo va tu día hoy?")
//   junto con la fecha actual y una frase aleatoria de ritmo del día.
// - Renderizar la tarjeta principal a ancho completo dividida en 3 zonas
//   en escritorio (lg):
//     1) Izquierda: título editorial en Fraunces, frase aleatoria de
//        enfoque tranquilo y formulario diario (estado de ánimo, tarea/etapa,
//        botón Añadir tarea y botón Finalizar Jornada).
//     2) Centro: ilustración animada del gatito programador.
//     3) Derecha: panel interno con contraste suave de fondo y bordes
//        redondeados que reúne los KPIs esenciales con sus íconos:
//        - Agenda (citas de hoy y aviso contextual de mañana)
//        - En foco (proyecto activo con porcentaje y barra de progreso)
//        - Sugerencias para hoy (próxima etapa y pendientes sin movimiento)
// - Gestionar el modal de cierre/actualización de jornada en Firestore.
// ==========================================================

import { useMemo, useState } from 'react';
import {
  X,
  CheckSquare,
  Plus,
  Target,
  Sparkles,
  Calendar as CalendarIcon,
} from 'lucide-react';
import Swal from 'sweetalert2';

import { auth } from '../../dbconfig/firebase';
import { Boton, Badge } from '../ui/ButtonsBadge';
import { SelectTf, TextareaTf } from '../ui/FormFields';
import imagenGatito from '../../assets/imagefemhome.webp';

import { useProyectosManager } from '../../hooks/useProyectosManager';
import { useDiarioManager } from '../../hooks/useDiarioManager';
import { useCitasManager } from '../../hooks/useCitasManager';
import {
  OPCIONES_ANIMO,
  OPCIONES_AVANCE,
  FRASES_RITMO_DIA,
  FRASES_ENFOQUE_CALMA,
} from '../../utils/constantes.js';
import {
  toDateKey,
  getDateKeyFromCita,
  fraseAleatoria,
  formatearAvisoManana,
} from '../../utils/calculos';

import { useActividad } from '../../context/ActividadContext';
import { HojitaActividad } from '../ui/HojitaActividad';

const FormTareaDiaria = () => {
  // Hooks de datos en tiempo real desde Firestore
  const { dataProyectos = [], cargaProyectos } = useProyectosManager();
  const { agregarDiario, actualizarDiario } = useDiarioManager();
  const { dataCitas = [] } = useCitasManager();

  // Estados locales del formulario y del modal de cierre de jornada
  const [showModal, setShowModal] = useState(false);
  const [idDiarioActual, setIdDiarioActual] = useState(null);
  const [datosForm, setDatosForm] = useState({
    estado_animo: '',
    id_tarea: '',
    id_etapa: '',
  });
  const [datosCierre, setDatosCierre] = useState({
    estado_avance: '',
    resumen_dia: '',
  });

  const { fijarFoco, limpiarFoco, registrarActividad } = useActividad();

  // Sortea las frases una sola vez al montar el componente para que no
  // cambien mientras la persona completa los selects del formulario
  const fraseRitmo = useMemo(
    () => fraseAleatoria(FRASES_RITMO_DIA, 'Viento suave, ideal para crear'),
    []
  );
  const fraseCalma = useMemo(
    () =>
      fraseAleatoria(
        FRASES_ENFOQUE_CALMA,
        'Hoy tenemos: enfocarnos y avanzar sin apuro.'
      ),
    []
  );

  // Nombre visible en el saludo (compatible si todavía no hay login)
  const nombreUsuario = auth.currentUser?.displayName?.split(' ')[0]?.trim();
  const textoSaludoUsuario = nombreUsuario
    ? `${nombreUsuario} — estás en flow`
    : '¿Cómo va tu día hoy? — estás en flow';

  // Fecha actual formateada en español de Argentina
  const fechaHoy = new Date().toLocaleDateString('es-AR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });

  // ==========================================================
  // CÁLCULO DE KPIs PARA EL PANEL LATERAL DERECHO
  // ==========================================================
  const {
    citasHoy,
    citasManana,
    proyectoEnFoco,
    sugerenciaPrincipal,
    sugerenciaInactiva,
  } = useMemo(() => {
    const hoy = new Date();
    const manana = new Date(hoy);
    manana.setDate(hoy.getDate() + 1);

    const hoyKey = toDateKey(hoy);
    const mananaKey = toDateKey(manana);

    // 1. Citas de hoy y de mañana
    const deHoy = dataCitas.filter((c) => getDateKeyFromCita(c) === hoyKey);
    const deManana = dataCitas.filter((c) => getDateKeyFromCita(c) === mananaKey);

    // 2. Proyectos activos (no completados ni cancelados), ordenados por prioridad
    const activos = [...dataProyectos]
      .filter(
        (p) =>
          p.estado !== 'Completada' &&
          p.estado !== 'Cancelada' &&
          p.categoria !== 'Idea'
      )
      .sort((a, b) => Number(a.prioridad || 2) - Number(b.prioridad || 2));

    // Tomamos el proyecto de mayor prioridad como "En foco"
    const principal = activos[0] || null;
    let infoFoco = null;

    if (principal) {
      const etapas = Array.isArray(principal.etapas) ? principal.etapas : [];
      const hechas = etapas.filter(
        (e) => e.completada || e.estado === 'hecha' || e.estado === 'completada'
      );
      const pendientes = etapas.filter(
        (e) => !e.completada && e.estado !== 'hecha' && e.estado !== 'completada'
      );
      const porcentaje =
        etapas.length > 0 ? Math.round((hechas.length / etapas.length) * 100) : 0;

      infoFoco = {
        ...principal,
        porcentaje,
        ultimaHecha: hechas[hechas.length - 1]?.nombre || null,
        proximaEtapa: pendientes[0]?.nombre || null,
      };
    }

    // 3. Sugerencias: próxima etapa del proyecto en foco + otro proyecto pendiente
    const secundario = activos[1] || null;
    let infoSecundario = null;

    if (secundario) {
      const etapasSec = Array.isArray(secundario.etapas) ? secundario.etapas : [];
      const pendienteSec = etapasSec.find(
        (e) => !e.completada && e.estado !== 'hecha' && e.estado !== 'completada'
      );
      infoSecundario = {
        ...secundario,
        proximaEtapa: pendienteSec?.nombre || null,
      };
    }

    return {
      citasHoy: deHoy,
      citasManana: deManana,
      proyectoEnFoco: infoFoco,
      sugerenciaPrincipal: infoFoco?.proximaEtapa ? infoFoco : null,
      sugerenciaInactiva: infoSecundario,
    };
  }, [dataCitas, dataProyectos]);

  // Handlers de cambios en inputs y acciones del formulario
  const handleChangeForm = (e) => {
    setDatosForm({ ...datosForm, [e.target.name]: e.target.value });
  };

  const handleChangeCierre = (e) => {
    setDatosCierre({ ...datosCierre, [e.target.name]: e.target.value });
  };

  const handleRegistroTarea = async (e) => {
    e.preventDefault();
    e.stopPropagation();

    if (!datosForm.estado_animo || !datosForm.id_tarea) return;

    const resultado = await agregarDiario(datosForm);
if (resultado && resultado.exito) {
    setIdDiarioActual(resultado.id);

    // Buscamos el proyecto comparando en texto por si el id viene numérico
    const proyectoElegido = dataProyectos.find(
      (p) => String(p.id) === String(datosForm.id_tarea)
    );

    // Buscamos la etapa dentro de ese proyecto (comparando en texto)
    const etapaElegida = Array.isArray(proyectoElegido?.etapas)
      ? proyectoElegido.etapas.find(
          (et) => String(et.id) === String(datosForm.id_etapa)
        )
      : null;

    // Si no encontró etapa por id pero eligió "unica", usamos "General"
    const nombreEtapa =
      etapaElegida?.nombre ||
      (datosForm.id_etapa === 'unica' ? 'General' : '');

    const nombreProyecto =
      proyectoElegido?.tarea || proyectoElegido?.nombre || datosForm.id_tarea;

    fijarFoco(nombreProyecto, nombreEtapa);

    // Avisamos el último movimiento para que asome en la hojita
    registrarActividad(
      `Arrancaste ${nombreProyecto}${nombreEtapa ? ` (${nombreEtapa})` : ''}`
    );
  }
  };

  const handleCerrarJornada = async (e) => {
    e.preventDefault();
    e.stopPropagation();

    if (!idDiarioActual) {
      Swal.fire({
        icon: 'error',
        title: 'Falta información',
        text: 'No hay un registro de la mañana abierto para actualizar o ya fue cerrado.',
        confirmButtonColor: '#A93A44',
      });
      return;
    }

    const confirmacion = await Swal.fire({
      icon: 'question',
      title: '¿Cerrar jornada?',
      text: '¿Estás segura de guardar este resumen y cerrar el día?',
      showCancelButton: true,
      confirmButtonColor: '#4ABDAC',
      cancelButtonColor: '#6c757d',
      confirmButtonText: 'Sí, cerrar',
      cancelButtonText: 'Cancelar',
    });

    if (confirmacion.isConfirmed) {
      const resultado = await actualizarDiario(idDiarioActual, datosCierre);

      if (resultado.exito) {
        setIdDiarioActual(null);
        setShowModal(false);
        setDatosCierre({ estado_avance: '', resumen_dia: '' });
        setDatosForm({ estado_animo: '', id_tarea: '', id_etapa: '' });
        limpiarFoco();
      }
    }
  };

  // Opciones jerárquicas de proyectos y etapas para el selector del día
  const opcionesTareasYEtapas = dataProyectos.flatMap((proyecto) => {
    const etapas =
      proyecto.etapas && proyecto.etapas.length > 0
        ? proyecto.etapas
        : [{ id: 'unica', nombre: 'General' }];

    return [
      {
        value: `header-${proyecto.id}`,
        label: `📁 [ ${proyecto.tarea.toUpperCase()} ]`,
        disabled: true,
      },
      ...etapas.map((etapa) => ({
        value: `${proyecto.id}|${etapa.id}`,
        label: `     └─ 🎯 ${etapa.nombre}`,
      })),
    ];
  });

  return (
    <>
      {/* Animación suave de flotación para la ilustración del gatito */}
      <style>{`
        @keyframes tranki-float {
          0%, 100% { transform: translateY(0) rotate(-0.5deg); }
          50% { transform: translateY(-7px) rotate(0.5deg); }
        }
        @keyframes tranki-glow {
          0%, 100% { filter: drop-shadow(0 10px 18px rgba(0,0,0,0.10)); }
          50% { filter: drop-shadow(0 14px 22px rgba(74,189,172,0.22)); }
        }
        .tranki-img-animada {
          animation: tranki-float 4.5s ease-in-out infinite, tranki-glow 4.5s ease-in-out infinite;
          will-change: transform, filter;
        }
        @media (prefers-reduced-motion: reduce) {
          .tranki-img-animada { animation: none; }
        }
      `}</style>

      <div className="w-full flex flex-col gap-4">
        {/* ========================================================== */}
        {/* 1. SALUDO SUPERIOR LIMPIO (estilo prototipo, apto sin login) */}
        {/* ========================================================== */}
        <header className="px-1">
          <h1 className="font-editorial text-2xl sm:text-3xl font-bold tracking-tight text-body-text m-0 flex items-center gap-2 flex-wrap">
            <span>¡Buen día!, {textoSaludoUsuario}</span>
            <span>🌵</span>
          </h1>
          <p className="font-nota text-xs sm:text-sm text-body-text/75 mt-1 mb-0">
            Hoy es {fechaHoy} •{' '}
            {citasHoy.length > 0
              ? `Tenés ${citasHoy.length} ${citasHoy.length === 1 ? 'cita' : 'citas'} hoy`
              : 'Día despejado de citas'}{' '}
            • {fraseRitmo}
          </p>
        </header>

        {/* ========================================================== */}
        {/* 2. TARJETA PRINCIPAL EN 3 COLUMNAS: FORM | GATITO | KPIs */}
        {/* ========================================================== */}
        <div className="bg-card text-body-text rounded-2xl relative overflow-hidden border border-border-base/45 p-4 sm:p-6 shadow-sm">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-center">
            {/* COLUMNA IZQUIERDA (5 cols): Título editorial, frase y formulario */}
            <div className="lg:col-span-5 flex flex-col gap-3.5">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-lg">🌵</span>
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-body-bg border border-border-base/40 text-body-text/85">
                  VISTA: HOY
                </span>
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-primary/20 text-primary">
                  EN FLOW
                </span>
              </div>

              <h2
                className="font-editorial font-bold tracking-tight text-2xl sm:text-3xl xl:text-[38px] m-0 flex flex-wrap items-baseline gap-x-2"
                style={{ lineHeight: 0.98 }}
              >
                <span>La organización conduce</span>
                <span className="text-primary">al Éxito</span>
                <span>✨</span>
              </h2>

              <p className="font-nota text-xs sm:text-sm text-body-text/80 m-0 leading-relaxed">
                {fraseCalma}
              </p>

              {/* Formulario de inicio y cierre de jornada */}
              <form
                onSubmit={handleRegistroTarea}
                className="w-full flex flex-col gap-3 mt-1"
              >
                <SelectTf
                  id="estado_animo"
                  name="estado_animo"
                  value={datosForm.estado_animo}
                  onChange={handleChangeForm}
                  disabled={!!idDiarioActual}
                  placeholder="¿Cómo arrancamos? 🔋"
                  options={OPCIONES_ANIMO.map((o) => ({
                    value: o.valor,
                    label: o.etiqueta,
                  }))}
                />

                <SelectTf
                  id="select-tarea-dia"
                  name="id_tarea"
                  value={
                    datosForm.id_tarea && datosForm.id_etapa
                      ? `${datosForm.id_tarea}|${datosForm.id_etapa}`
                      : ''
                  }
                  onChange={(e) => {
                    const valor = e.target.value;
                    if (!valor || valor.startsWith('header-')) return;

                    const [idProyecto, idEtapa] = valor.split('|');
                    setDatosForm({
                      ...datosForm,
                      id_tarea: idProyecto,
                      id_etapa: idEtapa,
                    });
                  }}
                  disabled={cargaProyectos || !!idDiarioActual}
                  placeholder="Elegir tarea o etapa del día..."
                  options={opcionesTareasYEtapas}
                />

                <div className="flex gap-2.5 flex-wrap pt-0.5">
                  <Boton
                    type="submit"
                    variant="warning"
                    className="rounded-xl px-4 py-2.5 text-xs font-bold flex-1"
                    disabled={!!idDiarioActual}
                  >
                    <Plus size={16} className="me-1 inline" /> Añadir tarea
                  </Boton>

                  <Boton
                    type="button"
                    variant="primary"
                    onClick={() => setShowModal(true)}
                    className="rounded-xl px-4 py-2.5 text-xs font-bold flex-1"
                  >
                    <CheckSquare size={17} className="me-1 inline" /> Finalizar Jornada
                  </Boton>
                </div>
              </form>
              {/* Hojita fija abajo con tarea activa y último movimiento */}
              <HojitaActividad />
            </div>


            {/* COLUMNA CENTRO (3 cols): Ilustración animada */}
            <div className="lg:col-span-3 flex items-center justify-center">
              <img
                src={imagenGatito}
                alt="Gatito Programador TrankiFlow"
                className="tranki-img-animada w-full max-w-52 sm:max-w-60 lg:max-w-full max-h-48 sm:max-h-56 lg:max-h-64 object-contain"
                onError={(e) => {
                  e.target.style.display = 'none';
                }}
              />
            </div>

            {/* COLUMNA DERECHA (4 cols): Panel interno con contraste suave para KPIs */}
            <aside
              aria-label="Resumen rápido del día"
              className="lg:col-span-4 bg-body-bg/90 border border-border-base/50 rounded-2xl p-4 flex flex-col gap-3.5 shadow-inner"
            >
              {/* Bloque 1: Agenda (Hoy + Mañana) */}
              <div className="flex flex-col gap-1">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-primary flex items-center gap-1.5">
                    <CalendarIcon size={14} /> Agenda
                  </span>
                  <span className="text-[11px] text-body-text/65">
                    {citasHoy.length} hoy
                  </span>
                </div>

                {citasHoy.length === 0 ? (
                  <p className="font-nota text-xs text-body-text/80 m-0">
                    Hoy no tenés citas: hacé una cita con vos misma y disfrutá tu ritmo ✨
                  </p>
                ) : (
                  <ul className="text-xs text-body-text/90 m-0 pl-4 list-disc">
                    {citasHoy.slice(0, 2).map((c) => (
                      <li key={c.id}>{c.titulo}</li>
                    ))}
                  </ul>
                )}

                {citasManana.length > 0 && (
                  <p className="font-nota text-[11px] text-body-text/75 m-0 pt-0.5">
                    {formatearAvisoManana(citasManana[0])}
                  </p>
                )}
              </div>

              <div className="w-full h-px bg-border-base/40" />

              {/* Bloque 2: En foco (Proyecto principal + barra de avance) */}
              <div className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-success flex items-center gap-1.5">
                    <Target size={14} /> En foco
                  </span>
                  {proyectoEnFoco?.categoria && (
                    <Badge variant="info" className="text-[10px] px-2 py-0.5">
                      {proyectoEnFoco.categoria}
                    </Badge>
                  )}
                </div>

                {proyectoEnFoco ? (
                  <>
                    <div className="flex items-center justify-between text-xs font-semibold text-body-text">
                      <span className="truncate">{proyectoEnFoco.tarea}</span>
                      <span className="text-success shrink-0 ms-2">
                        {proyectoEnFoco.porcentaje}%
                      </span>
                    </div>

                    <div className="w-full h-1.5 rounded-full bg-card overflow-hidden">
                      <div
                        className="h-full rounded-full bg-success transition-all"
                        style={{ width: `${proyectoEnFoco.porcentaje}%` }}
                      />
                    </div>

                    {proyectoEnFoco.ultimaHecha && (
                      <p className="font-nota text-[11px] text-body-text/75 m-0 truncate">
                        Última etapa: <strong>{proyectoEnFoco.ultimaHecha}</strong>
                      </p>
                    )}
                  </>
                ) : (
                  <p className="font-nota text-xs text-body-text/75 m-0">
                    Elegí un proyecto en el selector para ponerlo en foco hoy 🌿
                  </p>
                )}
              </div>

              <div className="w-full h-px bg-border-base/40" />

              {/* Bloque 3: Sugerencias para hoy */}
              <div className="flex flex-col gap-1">
                <span className="text-xs font-bold uppercase tracking-wider text-warning flex items-center gap-1.5">
                  <Sparkles size={14} /> Sugerencias para hoy
                </span>

                {sugerenciaPrincipal ? (
                  <p className="font-nota text-xs text-body-text/85 m-0">
                    Seguir con <strong>{sugerenciaPrincipal.tarea}</strong> →{' '}
                    <span className="text-body-text/75">
                      {sugerenciaPrincipal.proximaEtapa}
                    </span>
                  </p>
                ) : null}

                {sugerenciaInactiva ? (
                  <p className="font-nota text-[11px] text-body-text/75 m-0">
                    También tenés <strong>{sugerenciaInactiva.tarea}</strong>{' '}
                    {sugerenciaInactiva.proximaEtapa
                      ? `(${sugerenciaInactiva.proximaEtapa})`
                      : 'en espera'}
                  </p>
                ) : (
                  !sugerenciaPrincipal && (
                    <p className="font-nota text-xs text-body-text/75 m-0">
                      Todo al día por acá — aprovechá para crear o descansar ✨
                    </p>
                  )
                )}
              </div>
            </aside>
          </div>
        </div>
      </div>

      {/* ========================================================== */}
      {/* MODAL DE ACTUALIZACIÓN / CIERRE DE JORNADA */}
      {/* ========================================================== */}
      {showModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs"
          onClick={() => setShowModal(false)}
        >
          <div
            className="bg-card text-body-text border border-border-base/40 rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-4 border-b border-border-base/30 flex justify-between items-center">
              <h3 className="font-bold m-0 flex items-center gap-2 text-lg">
                <CheckSquare size={18} className="text-primary" /> Actualización /
                Cierre de Jornada
              </h3>
              <Boton
                type="button"
                onClick={() => setShowModal(false)}
                title="Cerrar modal"
              >
                <X size={20} />
              </Boton>
            </div>

            <form onSubmit={handleCerrarJornada} className="p-5 flex flex-col gap-4">
              <SelectTf
                label="Estado de avance al finalizar:"
                id="estado_avance"
                name="estado_avance"
                value={datosCierre.estado_avance}
                onChange={handleChangeCierre}
                placeholder="¿Cuánto avanzamos?"
                options={OPCIONES_AVANCE.map((o) => ({
                  value: o.valor,
                  label: o.etiqueta,
                }))}
              />

              <TextareaTf
                label="Resumen o notas de lo que hiciste hoy con esta tarea:"
                id="resumen_dia"
                name="resumen_dia"
                rows={4}
                placeholder=" "
                value={datosCierre.resumen_dia}
                onChange={handleChangeCierre}
              />

              <div className="flex justify-end gap-2 mt-2">
                <Boton
                  type="button"
                  variant="outline"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 text-sm font-semibold"
                >
                  Cancelar
                </Boton>
                <Boton
                  type="submit"
                  variant="primary"
                  className="px-4 py-2 text-sm font-bold shadow-md"
                >
                  Guardar Actualización
                </Boton>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
};

export default FormTareaDiaria;