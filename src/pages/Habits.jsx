// ==========================================================
// PÁGINA HÁBITOS / PERSONAL (src/pages/Habits.jsx)
// ==========================================================
// Responsabilidad:
// - Coordinar el layout de la pantalla y el estado de los modales
//   de Hábitos y Proyectos Personales.
// - Centralizar las acciones de `useHabitosManager` para que tanto
//   `ReporteHabitos` como `FormHabitos` compartan el mismo estado
//   en Modo Libre y en Firestore.
// - Delegar el renderizado del KPI y la lista de hábitos a
//   `ReporteHabitos`, y el listado de proyectos a `ReporteProyectos`.
// - Mantener el bloqueo de scroll cuando hay algún modal abierto.
// ==========================================================

import { useState, useEffect, useMemo } from 'react';
import {
  Plus,
  Sparkles,
  FolderKanban,
  X,
} from 'lucide-react';
import { BannerCard } from '../components/ui/Cards';
import { Boton } from '../components/ui/ButtonsBadge';
import FormHabitos from '../components/form/FormHabitos';
import FormProyectos from '../components/form/FormProyectos';
import ReporteHabitos from '../components/reports/ReporteHabitos';
import ReporteProyectos from '../components/reports/ReporteProyectos';
import { useHabitosManager } from '../hooks/useHabitosManager';
import { useProyectosManager } from '../hooks/useProyectosManager';
import {
  CATEGORIAS_PERSONALES,
  filtrarProyectosPersonales,
  evaluarHabitosDelDia,
} from '../utils/calculos';
import { bloquearScrollPagina, liberarScrollPagina } from '../utils/scrollLock';

export default function Habits() {
  const {
    dataHabitos,
    cargaHabitos,
    agregarHabito,
    actualizarHabito,
    eliminarHabito,
    registrarAvanceHoy,
    alternarOcultarHabito,
  } = useHabitosManager();

  const { dataProyectos, cargaProyectos } = useProyectosManager();

  // Estado del modal de Hábitos (null = cerrado, {} = nuevo, objeto = editar)
  const [modalHabito, setModalHabito] = useState(null);
  const [mostrarOcultos, setMostrarOcultos] = useState(false);

  // Estado del modal de Proyectos Personales
  const [modalProyecto, setModalProyecto] = useState(null);
  const [categoriaActiva, setCategoriaActiva] = useState('Todas');

  const hayModalAbierto = Boolean(modalHabito || modalProyecto);

  // Bloquea el scroll del fondo mientras haya un modal abierto y lo libera al cerrar
  useEffect(() => {
    if (!hayModalAbierto) return;
    bloquearScrollPagina();
    return () => {
      liberarScrollPagina();
    };
  }, [hayModalAbierto]);

  // Calcula el resumen diario y el KPI de ánimo a partir de los hábitos
  const resumenHabitos = useMemo(
    () => evaluarHabitosDelDia(dataHabitos),
    [dataHabitos]
  );

  // Define qué hábitos se muestran: solo visibles o todos si se activó ver ocultos
  const habitosEnPantalla = useMemo(() => {
    if (mostrarOcultos) {
      return dataHabitos.map((h) => {
        const encontrada = resumenHabitos.habitosVisibles.find(
          (v) => v.id === h.id
        );
        return (
          encontrada || {
            ...h,
            meta: Math.max(1, Number(h.meta || 1)),
            valorHoy: 0,
            cumplidoHoy: false,
          }
        );
      });
    }
    return resumenHabitos.habitosVisibles;
  }, [dataHabitos, mostrarOcultos, resumenHabitos.habitosVisibles]);

  // Filtra proyectos personales según la píldora de categoría seleccionada
  const proyectosPersonales = useMemo(() => {
    const base = filtrarProyectosPersonales(dataProyectos);
    if (categoriaActiva === 'Todas') return base;
    return base.filter((p) => p.categoria === categoriaActiva);
  }, [dataProyectos, categoriaActiva]);

  return (
    <div className="w-full flex flex-col gap-5">
      <BannerCard
        badgeText="Personal • Hábitos"
        title="Cuidarte también es avanzar 🌿"
        subtitle="Tus rutinas diarias de 1 clic y tus proyectos personales en un mismo lugar."
        icon="🌱"
      />

      {/* LAYOUT PRINCIPAL EN 2 COLUMNAS: HÁBITOS (IZQ) / PROYECTOS PERSONALES (DER) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* COLUMNA IZQUIERDA: HÁBITOS DE 1 CLIC */}
        <section className="lg:col-span-5 bg-card text-body-text border border-border-base rounded-2xl p-5 shadow-sm flex flex-col gap-4">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div>
              <h2 className="text-lg font-bold m-0 flex items-center gap-2">
                <Sparkles size={20} className="text-primary shrink-0" />
                <span>Hábitos de hoy</span>
              </h2>
              <p className="text-xs text-body-text/75 mt-1 mb-0">
                {resumenHabitos.mensajeAnimo}
              </p>
            </div>

            {/* Botón principal con <Boton> para abrir modal de nuevo hábito */}
            <Boton
              type="button"
              variant="primary"
              onClick={() => setModalHabito({})}
              className="px-3.5 py-2 text-xs font-bold"
            >
              <Plus size={15} className="inline me-1" /> Nuevo hábito
            </Boton>
          </div>

          {/* Delegamos KPI y tarjetas de hábitos a ReporteHabitos para mantener orden */}
          <ReporteHabitos
            habitos={habitosEnPantalla}
            cargaHabitos={cargaHabitos}
            resumenHabitos={resumenHabitos}
            mostrarOcultos={mostrarOcultos}
            onToggleMostrarOcultos={() => setMostrarOcultos((prev) => !prev)}
            onRegistrarAvance={registrarAvanceHoy}
            onEditarHabito={(habito) => setModalHabito(habito)}
            onAlternarOcultar={alternarOcultarHabito}
          />
        </section>

        {/* COLUMNA DERECHA: PROYECTOS PERSONALES */}
        <section className="lg:col-span-7 flex flex-col gap-4">
          <div className="bg-card text-body-text border border-border-base rounded-2xl p-5 shadow-sm flex flex-col gap-3">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div className="flex items-center gap-2">
                <FolderKanban size={20} className="text-primary shrink-0" />
                <h2 className="text-lg font-bold m-0">Proyectos Personales</h2>
              </div>

              <Boton
                type="button"
                variant="primary"
                onClick={() => setModalProyecto({})}
                className="px-3.5 py-2 text-xs font-bold"
              >
                <Plus size={15} className="inline me-1" /> Nuevo proyecto
              </Boton>
            </div>

            {/* Filtros por categoría personal usando <Boton> */}
            <div className="flex items-center gap-2 flex-wrap">
              {['Todas', ...CATEGORIAS_PERSONALES].map((cat) => {
                const activa = categoriaActiva === cat;
                return (
                  <Boton
                    key={cat}
                    type="button"
                    variant={activa ? 'primary' : 'ghost'}
                    onClick={() => setCategoriaActiva(cat)}
                    className={`px-3! py-1! rounded-full! text-xs! font-bold! border transition-colors ${
                      activa
                        ? 'bg-primary! text-[#12211D]! border-primary'
                        : 'bg-body-bg! text-body-text! border-border-base hover:border-primary/60'
                    }`}
                  >
                    {cat}
                  </Boton>
                );
              })}
            </div>
          </div>

          <ReporteProyectos
            proyectos={proyectosPersonales}
            loadingExterno={cargaProyectos}
            onEditarProyecto={(proj) => setModalProyecto(proj)}
          />
        </section>
      </div>

      {/* MODAL FORMULARIO DE HÁBITOS */}
      {modalHabito !== null && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs overscroll-none"
          onClick={() => setModalHabito(null)}
        >
          <div
            className="bg-card text-body-text border border-border-base/40 rounded-2xl w-full max-w-xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-4 border-b border-border-base/30 flex justify-between items-center shrink-0">
              <span className="font-bold text-sm">Gestión de Hábitos</span>
              <Boton
                type="button"
                variant="ghost"
                onClick={() => setModalHabito(null)}
                className="p-1.5! rounded-full! hover:bg-border-base/20"
                aria-label="Cerrar modal de hábito"
              >
                <X size={18} />
              </Boton>
            </div>
            <div className="p-5 overflow-y-auto overscroll-contain">
              <FormHabitos
                key={modalHabito?.id || 'nuevo-habito'}
                habitoInicial={modalHabito?.id ? modalHabito : null}
                habitosExistentes={dataHabitos}
                onAgregarHabito={agregarHabito}
                onActualizarHabito={actualizarHabito}
                onEliminarHabito={eliminarHabito}
                onSuccess={() => setModalHabito(null)}
              />
            </div>
          </div>
        </div>
      )}

      {/* MODAL FORMULARIO DE PROYECTOS PERSONALES */}
      {modalProyecto !== null && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs overscroll-none"
          onClick={() => setModalProyecto(null)}
        >
          <div
            className="bg-card text-body-text border border-border-base/40 rounded-2xl w-full max-w-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-4 border-b border-border-base/30 flex justify-between items-center shrink-0">
              <span className="font-bold text-sm">Proyecto Personal</span>
              <Boton
                type="button"
                variant="ghost"
                onClick={() => setModalProyecto(null)}
                className="p-1.5! rounded-full! hover:bg-border-base/20"
                aria-label="Cerrar modal de proyecto"
              >
                <X size={18} />
              </Boton>
            </div>
            <div className="p-5 overflow-y-auto overscroll-contain">
              <FormProyectos
                proyectoInicial={modalProyecto?.id ? modalProyecto : null}
                onSuccess={() => setModalProyecto(null)}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
