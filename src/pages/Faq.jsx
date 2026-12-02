// ==========================================================
// PÁGINA DE PREGUNTAS FRECUENTES / CÓMO FUNCIONA (src/pages/Faq.jsx)
// Explica el Modo Demo, la privacidad de datos en Firebase y las secciones.
// ==========================================================
import { ShieldCheck, Sparkles, Lock, Compass, HardDrive } from 'lucide-react';

const Faq = () => {
  const secciones = [
    {
      titulo: 'Inicio',
      desc: 'Tu resumen del día: qué tenés en foco, próximos eventos y tus hábitos rápidos.'
    },
    {
      titulo: 'Agenda',
      desc: 'Citas, turnos y recordatorios organizados por fecha para que no se te pase nada.'
    },
    {
      titulo: 'Proyectos',
      desc: 'Tablero para seguir tus proyectos por etapas, prioridades y categorías.'
    },
    {
      titulo: 'Personal / Hábitos',
      desc: 'Tu espacio para registrar hábitos diarios sin presión de rachas obligatorias.'
    },
    {
      titulo: 'Ideas & Backlog',
      desc: 'Post-its rápidos para anotar cualquier idea suelta antes de que se te escape.'
    }
  ];

  return (
    <div className="w-full max-w-4xl mx-auto p-4 md:p-8 space-y-6 text-body-text">
      {/* Encabezado */}
      <div className="border-b border-border-base pb-4">
        <div className="flex items-center gap-3 mb-2">
          <Compass size={32} className="text-[#4ABDAC]" />
          <h1 className="font-editorial text-2xl md:text-3xl font-bold">
            ¿Cómo funciona <span className="text-[#4ABDAC]">Ancla</span>?
          </h1>
        </div>
        <p className="font-nota text-sm md:text-base opacity-80">
          La filosofía <strong>TrankiFlow</strong>: usá la app libremente, sin presiones ni registros obligatorios.
        </p>
      </div>

      {/* Tarjetas principales: Modo Demo vs Usuario Logueado */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Card Modo Demo */}
        <div className="bg-card border border-border-base rounded-2xl p-5 shadow-sm space-y-3">
          <div className="flex items-center gap-2 text-[#FC4A1A] font-bold text-lg">
            <HardDrive size={22} />
            <h2>Modo Libre (Sin iniciar sesión)</h2>
          </div>
          <p className="text-sm opacity-90 leading-relaxed">
            Podés recorrer toda la app, crear proyectos, sumar hábitos, agendar eventos y anotar ideas sin restricciones.
          </p>
          <p className="text-sm opacity-90 leading-relaxed bg-black/10 dark:bg-white/5 p-3 rounded-xl border border-border-base">
            <strong>Importante:</strong> Todo lo que agregues o modifiques en este modo se guarda <strong>solo en memoria</strong>. Si cerrás la pestaña o recargás la página, esos datos de prueba se borran.
          </p>
        </div>

        {/* Card Privacidad y Login */}
        <div className="bg-card border border-border-base rounded-2xl p-5 shadow-sm space-y-3">
          <div className="flex items-center gap-2 text-[#4ABDAC] font-bold text-lg">
            <ShieldCheck size={22} />
            <h2>Tus datos reales (Con Google)</h2>
          </div>
          <p className="text-sm opacity-90 leading-relaxed">
            Si querés que tu información quede guardada para usarla todos los días, podés iniciar sesión desde el botón <strong>Acceder</strong> en el menú lateral.
          </p>
          <div className="flex items-start gap-2 text-sm opacity-90 bg-black/10 dark:bg-white/5 p-3 rounded-xl border border-border-base">
            <Lock size={18} className="shrink-0 mt-0.5 text-[#A5F861]" />
            <span>
              <strong>Privacidad total:</strong> Cada dato que creás queda colgado exclusivamente de tu usuario en la base de datos. <strong>Nadie más</strong> (ni otros usuarios ni visitantes) puede ver ni acceder a tu información.
            </span>
          </div>
        </div>
      </div>

      {/* Cómo está organizada la info */}
      <div className="bg-card border border-border-base rounded-2xl p-5 shadow-sm space-y-4">
        <div className="font-editorial flex items-center gap-2 font-bold text-lg">
          <Sparkles size={20} className="text-[#A5F861]" />
          <h2>¿Cómo está organizada la app?</h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {secciones.map((sec) => (
            <div
              key={sec.titulo}
              className="p-3 rounded-xl border border-border-base bg-black/5 dark:bg-white/5"
            >
              <h3 className="font-bold text-sm text-[#4ABDAC] mb-1">{sec.titulo}</h3>
              <p className="text-xs md:text-sm opacity-85">{sec.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Faq;