// ==========================================================
// COMPONENTE: ReporteHome (src/components/reports/ReporteHome.jsx)
// ==========================================================
// Responsabilidad:
// - Renderizar la franja superior de hábitos ("Mi cable a tierra")
//   con el avance del día según `registros[hoyKey]` y clic rápido
//   en el ícono para sumar o alternar el estado de hoy.
// - Renderizar la grilla equilibrada de 3 columnas inferiores:
//     1) Proyectos & Trabajo (Laboral, TrankiFlow, Tengoku)
//     2) Personal (Personal, Estudio, Entretenimiento)
//     3) Ideas al vuelo (primeras 2 ideas en formato CardPostStick)
// - En las columnas de proyectos, cada tarjeta muestra arriba la info
//   general (título, prioridad, categoría, descripción y barra de
//   progreso) y abajo un acordeón desplegable con sus etapas.
// ==========================================================

import { useState } from 'react';
import PropTypes from 'prop-types';
import {
  Briefcase,
  Compass,
  Lightbulb,
  Sparkles,
  ChevronDown,
  CheckCircle2,
  Circle,
} from 'lucide-react';
import { Cards, CardPostStick } from '../ui/Cards';
import { Badge, Boton } from '../ui/ButtonsBadge';
import { useHabitosManager } from '../../hooks/useHabitosManager';
import { useIdeasManager } from '../../hooks/useIdeasManager';
import { toDateKey } from '../../utils/calculos';
import { IconoHabito } from '../../utils/iconos';

export const ReporteHome = ({
  proyectosBacklog = [],
  proyectosCasa = [],
  ideas = null,
}) => {
  // Hook para leer los hábitos del usuario y registrar avance diario con 1 clic
  const { dataHabitos = [], cargaHabitos, registrarAvanceHoy } = useHabitosManager();

  // Hook de respaldo por si `Home.jsx` no pasa el array `ideas` por props
  const { dataIdeas: ideasHook = [] } = useIdeasManager();
  const listaIdeas = Array.isArray(ideas) ? ideas : ideasHook;

  // Estado que guarda qué acordeón está abierto ("trabajo-<id>" o "personal-<id>")
  const [acordeonAbiertoId, setAcordeonAbiertoId] = useState(null);

  // Clave local del día actual ("YYYY-MM-DD") para consultar el mapa `registros`
  const hoyKey = toDateKey(new Date());

  // Tomamos hasta 4 hábitos visibles (no ocultos) para la tira horizontal
  const habitosVisibles = dataHabitos.filter((h) => !h.oculto).slice(0, 4);

  // Tomamos solo las 2 primeras ideas para que queden prolijas lado a lado
  const ideasVisibles = listaIdeas.slice(0, 2);

  // Abre o cierra el acordeón de etapas de un proyecto específico
  const toggleAcordeon = (claveUnica) => {
    setAcordeonAbiertoId((prev) => (prev === claveUnica ? null : claveUnica));
  };

  // ==========================================================
  // FUNCIÓN AUXILIAR: Renderiza una tarjeta de proyecto completa
  // - Arriba: título, badges (prioridad y categoría), descripción y
  //   barra de progreso con cantidad de etapas hechas.
  // - Abajo: botón acordeón para desplegar u ocultar el checklist.
  // ==========================================================
  const renderProyectoConAcordeon = (proj, prefijoColumna) => {
    const claveUnica = `${prefijoColumna}-${proj.id}`;
    const estaAbierto = acordeonAbiertoId === claveUnica;

    // Calculamos etapas completadas y porcentaje de avance del proyecto
    const etapas = Array.isArray(proj.etapas) ? proj.etapas : [];
    const hechas = etapas.filter(
      (e) => e.completada || e.estado === 'hecha' || e.estado === 'completada'
    ).length;
    const porcentaje =
      etapas.length > 0 ? Math.round((hechas / etapas.length) * 100) : null;

    return (
      <div
        key={proj.id}
        className="border border-border-base/35 rounded-xl bg-body-bg/40 p-3 flex flex-col gap-2"
      >
        {/* 1. Cabecera: nombre del proyecto + prioridad + categoría */}
        <div className="flex justify-between items-start gap-2">
          <span className="font-bold text-sm text-body-text leading-snug">
            {proj.tarea}
          </span>
          <div className="flex gap-1 items-center shrink-0">
            <Badge variant="secondary" className="text-[0.65rem] px-2 py-0.5">
              P{proj.prioridad || 2}
            </Badge>
            {proj.categoria && (
              <Badge variant="info" className="text-[0.65rem] px-2 py-0.5">
                {proj.categoria}
              </Badge>
            )}
          </div>
        </div>

        {/* 2. Descripción / detalle del proyecto (si tiene texto cargado) */}
        {proj.detalle && (
          <p className="font-nota text-xs text-body-text/75 m-0 leading-relaxed">
            {proj.detalle}
          </p>
        )}

        {/* 3. Progreso: etapas completadas, porcentaje y barra visual */}
        {porcentaje !== null && (
          <div className="mt-0.5">
            <div className="flex justify-between text-[11px] font-semibold text-body-text/80 mb-1">
              <span>
                {hechas}/{etapas.length} etapas
              </span>
              <span>{porcentaje}%</span>
            </div>
            <div className="w-full h-1.5 rounded-full bg-body-bg overflow-hidden">
              <div
                className="h-full rounded-full bg-primary transition-all"
                style={{ width: `${porcentaje}%` }}
              />
            </div>
          </div>
        )}

        {/* 4. Acordeón inferior: despliega el detalle de etapas al hacer clic */}
        <div className="pt-1 border-t border-border-base/25">
          <Boton
            type="button"
            variant="ghost"
            onClick={() => toggleAcordeon(claveUnica)}
            aria-expanded={estaAbierto}
            className="w-full! px-1! py-1.5! rounded-lg! justify-between! text-left! font-semibold! text-xs! text-body-text/85!"
          >
            <span>
              {estaAbierto ? 'Ocultar etapas' : `Ver etapas (${etapas.length})`}
            </span>
            <ChevronDown
              size={15}
              className={`shrink-0 transition-transform duration-200 ${
                estaAbierto ? 'rotate-180' : ''
              }`}
            />
          </Boton>

          {/* Listado desplegable de etapas */}
          {estaAbierto && (
            <div className="font-nota pt-1.5 pb-1 px-1 flex flex-col gap-1.5">
              {etapas.length === 0 ? (
                <p className="text-xs italic text-body-text/65 m-0">
                  Este proyecto todavía no tiene etapas cargadas.
                </p>
              ) : (
                etapas.map((etapa, idx) => {
                  const completada = Boolean(
                    etapa.completada ||
                      etapa.estado === 'hecha' ||
                      etapa.estado === 'completada'
                  );

                  return (
                    <div
                      key={etapa.id || `${proj.id}-etapa-${idx}`}
                      className="flex items-center gap-2 text-xs text-body-text/85"
                    >
                      {completada ? (
                        <CheckCircle2 size={14} className="text-success shrink-0" />
                      ) : (
                        <Circle size={14} className="text-body-text/50 shrink-0" />
                      )}
                      <span className={completada ? 'line-through opacity-65' : ''}>
                        {etapa.nombre || etapa.titulo || `Etapa ${idx + 1}`}
                      </span>
                    </div>
                  );
                })
              )}
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <section
      aria-label="Rituales diarios y columnas de organización"
      className="mt-6 flex flex-col gap-6"
    >
      {/* ========================================================== */}
      {/* 1. FRANJA DE HÁBITOS: MI CABLE A TIERRA */}
      {/* ========================================================== */}
      <div className="bg-card text-body-text border border-border-base rounded-2xl p-4 md:p-5 shadow-[0_2px_16px_rgba(18,33,29,0.06)]">
        <div className="flex items-center justify-between gap-2 mb-3">
          <h2 className="font-ui text-[22px] lg:text-lg font-semibold leading-none tracking-tight m-0 flex items-center gap-2 text-body-text">
            <Sparkles size={22} className="text-success shrink-0" />
            <span>Mi cable a tierra</span>
          </h2>
          <span className="font-nota text-sm text-body-text/75">
            {habitosVisibles.length > 0
              ? `mostrando ${habitosVisibles.length}`
              : 'sin hábitos aún'}
          </span>
        </div>

        {cargaHabitos ? (
          <p className="font-nota text-sm text-body-text/60 m-0">Cargando hábitos...</p>
        ) : habitosVisibles.length === 0 ? (
          <p className="font-nota text-base italic m-0 text-body-text/75">
            Todavía no hay hábitos cargados hoy — ¡arrancá tranqui cuando quieras! 🌿
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {habitosVisibles.map((habito) => {
              const meta = Math.max(1, Number(habito.meta || 1));
              const avanceHoy = Number(habito.registros?.[hoyKey] || 0);
              const completado = avanceHoy >= meta;
              const porcentaje = Math.min(100, Math.round((avanceHoy / meta) * 100));

              return (
                <div
                  key={habito.id}
                  className="p-3 rounded-xl border border-border-base/40 bg-body-bg/40 flex items-center gap-3.5 transition-all"
                >
                  {/* Botón con el ícono del hábito para marcar/sumar avance hoy */}
                  <Boton
                    type="button"
                    variant="ghost"
                    onClick={() => registrarAvanceHoy(habito, 1)}
                    title={`Sumar avance hoy (${habito.nombre})`}
                    aria-label={`Sumar avance hoy para ${habito.nombre}`}
                    className="p-1! shrink-0 self-stretch flex items-center justify-center rounded-lg!"
                  >
                    <IconoHabito
                      id={habito.icono}
                      size={34}
                      strokeWidth={2}
                      className={completado ? 'text-success' : 'text-primary'}
                    />
                  </Boton>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-nota leading-tight truncate text-body-text min-w-0">
                        {habito.nombre}
                      </span>
                      <span className="font-ui font-light text-xs shrink-0 text-body-text/80">
                        {meta > 1
                          ? `${avanceHoy}/${meta} ${habito.unidad || ''}`.trim()
                          : completado
                            ? 'Listo ✓'
                            : 'Pendiente'}
                      </span>
                    </div>

                    {/* Barra de progreso del hábito en el día */}
                    <div className="w-full h-1.5 rounded-full bg-body-bg mt-2 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-success transition-all"
                        style={{ width: `${porcentaje}%` }}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* ========================================================== */}
      {/* 2. GRILLA DE 3 COLUMNAS: PROYECTOS & TRABAJO | PERSONAL | IDEAS */}
      {/* ========================================================== */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4 xl:gap-6 items-start">
        {/* COLUMNA 1: PROYECTOS & TRABAJO (Laboral, TrankiFlow, Tengoku) */}
        <Cards
          icon={Briefcase}
          iconColor="text-warning"
          tone="amarillo"
          title={
            <div className="flex flex-col">
              <span className="text-lg leading-none font-semibold">
                Proyectos &amp; Trabajo
              </span>
              <span className="font-nota text-xs font-normal opacity-80 mt-0.5">
                {proyectosBacklog.length > 0
                  ? `en marcha (${proyectosBacklog.length})`
                  : 'sin proyectos laborales hoy'}
              </span>
            </div>
          }
        >
          {proyectosBacklog.length === 0 ? (
            <p className="font-nota text-base italic m-0 text-body-text/80">
              Día libre de pendientes laborales — ¡a fluir tranqui! ✨
            </p>
          ) : (
            proyectosBacklog.map((proj) => renderProyectoConAcordeon(proj, 'trabajo'))
          )}
        </Cards>

        {/* COLUMNA 2: PERSONAL (Personal, Estudio, Entretenimiento) */}
        <Cards
          icon={Compass}
          iconColor="text-success"
          tone="lima"
          title={
            <div className="flex flex-col">
              <span className="text-lg leading-none font-semibold">
                Personal
              </span>
              <span className="font-nota text-xs font-normal opacity-80 mt-0.5">
                {proyectosCasa.length > 0
                  ? `activos (${proyectosCasa.length})`
                  : 'momento de calma'}
              </span>
            </div>
          }
        >
          {proyectosCasa.length === 0 ? (
            <p className="font-nota text-base italic m-0 text-body-text/75">
              Sin proyectos personales abiertos hoy — ¡a disfrutar el matecito! 🧉
            </p>
          ) : (
            proyectosCasa.map((proj) => renderProyectoConAcordeon(proj, 'personal'))
          )}
        </Cards>

        {/* COLUMNA 3: IDEAS AL VUELO (2 post-its lado a lado) */}
        <Cards
          icon={Lightbulb}
          iconColor="text-primary"
          tone="celeste"
          title={
            <div className="flex flex-col">
              <span className="text-lg leading-none font-semibold">
                Ideas al vuelo
              </span>
              <span className="font-nota text-xs font-normal opacity-80 mt-0.5">
                {listaIdeas.length > 0
                  ? `anotadas (${listaIdeas.length})`
                  : 'cajón listo para capturar'}
              </span>
            </div>
          }
        >
          {ideasVisibles.length === 0 ? (
            <p className="font-nota text-base italic m-0 text-body-text/75">
              Mirty está pensando ideas nuevas ✨
            </p>
          ) : (
            <div className="grid grid-cols-2 gap-2.5">
              {ideasVisibles.map((idea, idx) => (
                <CardPostStick
                  key={idea.id}
                  titulo={idea.tarea}
                  detalle={idea.detalle_idea || ''}
                  indice={idx}
                />
              ))}
            </div>
          )}
        </Cards>
      </div>
    </section>
  );
};

ReporteHome.propTypes = {
  proyectosBacklog: PropTypes.array,
  proyectosCasa: PropTypes.array,
  ideas: PropTypes.array,
};