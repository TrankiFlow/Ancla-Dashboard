// ==========================================================
// PÁGINA DE APOYO / MATECITO (src/pages/Donaciones.jsx)
// ==========================================================
// Responsabilidad:
// - Contar el origen de Ancla (hecha primero para uso propio
//   y compartida con la comunidad) y agradecer el apoyo.
// - Ofrecer opciones sugeridas con links de pago de Mercado Pago
//   ("Un matecito" y "Matecito con facturitas") y una opción
//   de "A tu libre albedrío" con copiado rápido del alias
//   `trankiflow.app` (alias de Mercado Pago).
// - Destacar que el feedback (comentarios, ideas y reportes
//   de bugs) también es una forma valiosa de apoyar.
// ==========================================================

import { useState } from 'react';
import {
  HeartHandshake,
  MessageSquareHeart,
  Bug,
  Sparkles,
  Copy,
  Check,
  ExternalLink,
} from 'lucide-react';
import IconoMate from '../components/ui/IconoMate';
import { Boton } from '../components/ui/ButtonsBadge';

// Montos sugeridos orientativos (podés ajustarlos acá sin tocar el resto)
const OPCIONES_MATECITO = [
  {
    id: 'mate-solo',
    badge: 'Opción 1',
    titulo: 'Un matecito',
    montoSugerido: '$2.500 ARS',
    descripcion:
      'Un empujoncito tranqui para acompañar el mate mientras sigo cuidando y mejorando Ancla.',
    url: 'https://mpago.la/2ScJR12',
    destacada: false,
  },
  {
    id: 'mate-facturas',
    badge: 'La más tentadora',
    titulo: 'Matecito con facturitas',
    montoSugerido: '$5.000 ARS',
    descripcion:
      'Para sumar algo rico a la tarde y darle un impulso extra al mantenimiento y nuevas funciones.',
    url: 'https://mpago.la/16bm8my',
    destacada: true,
  },
  {
    id: 'libre-albedrio',
    badge: 'A tu ritmo',
    titulo: 'A tu libre albedrío',
    montoSugerido: 'Monto libre',
    descripcion:
      'Vos elegís cuánto y cuándo aportar. Cada gesto, grande o chico, suma un montón.',
    url: null, // Esta opción usa el alias de transferencia directa
    destacada: false,
  },
];

// Alias de Mercado Pago y correo de contacto para feedback
const ALIAS_MERCADO_PAGO = 'trankiflow.app';
const EMAIL_FEEDBACK = 'trankiflow.app@gmail.com';

const Donaciones = () => {
  // Controla el feedback visual cuando se copia el alias
  const [copiado, setCopiado] = useState(false);

  // Copia el alias de Mercado Pago al portapapeles y resetea el estado tras 2 segundos
  const handleCopiarAlias = async () => {
    try {
      await navigator.clipboard.writeText(ALIAS_MERCADO_PAGO);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2000);
    } catch (error) {
      console.error('No se pudo copiar el alias:', error);
    }
  };

  return (
    <div className="w-full max-w-4xl mx-auto p-4 md:p-8 space-y-6 text-body-text">
      {/* Encabezado: historia de la app y agradecimiento por adelantado */}
      <div className="border-b border-border-base pb-4 space-y-2">
        <div className="flex items-center gap-3">
          <IconoMate
            size={34}
            strokeWidth={1.8}
            className="text-[#4ABDAC] shrink-0"
          />
          <h1 className="font-editorial text-2xl md:text-3xl font-bold">
            Apoyá el desarrollo de <span className="text-[#4ABDAC]">Ancla</span>
          </h1>
        </div>

        <p className="font-nota text-sm md:text-base opacity-90 leading-relaxed">
          Esta app la hice primero para mí, pero me gustó tanto cómo quedó que quise
          compartirla con ustedes. Detrás hay horas de programación independiente, pruebas y
          ganas de tener un espacio claro y sin presiones.
        </p>

        <p className="text-sm opacity-85 leading-relaxed">
          Si te gustó, la usás en tu día a día y te suma, podés dar tu apoyo con un matecito.{' '}
          <strong>¡Gracias por adelantado por acompañar este proyecto!</strong>
        </p>
      </div>

      {/* Tarjetas con las 3 opciones sugeridas */}
      <div className="space-y-3">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <h2 className="font-editorial text-lg font-bold flex items-center gap-2">
            <Sparkles size={20} className="text-[#A5F861]" />
            <span>Elegí cómo invitar el mate</span>
          </h2>
          <span className="text-xs opacity-70">
            * Valores sugeridos orientativos — sin obligación
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {OPCIONES_MATECITO.map((opcion) => (
            <div
              key={opcion.id}
              className={`bg-card border rounded-2xl p-5 shadow-sm flex flex-col justify-between space-y-4 ${
                opcion.destacada ? 'border-[#4ABDAC]' : 'border-border-base'
              }`}
            >
              <div className="space-y-2">
                <span className="inline-block text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-black/10 dark:bg-white/10 text-[#4ABDAC]">
                  {opcion.badge}
                </span>
                <h3 className="font-editorial text-lg font-bold">{opcion.titulo}</h3>
                <p className="text-xl font-extrabold text-[#FC4A1A]">
                  {opcion.montoSugerido}
                </p>
                <p className="text-sm opacity-85 leading-relaxed">
                  {opcion.descripcion}
                </p>
              </div>

              {/* Si tiene link de Mercado Pago abre en pestaña nueva; si no, copia el alias */}
              {opcion.url ? (
                <a
                  href={opcion.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 w-full py-2.5 px-4 rounded-xl text-sm font-semibold bg-[#4ABDAC] text-white hover:opacity-90 transition"
                >
                  <span>Invitar mate</span>
                  <ExternalLink size={15} />
                </a>
              ) : (
                <Boton
                  type="button"
                  onClick={handleCopiarAlias}
                  className="w-full justify-center"
                >
                  <span className="inline-flex items-center gap-2">
                    {copiado ? <Check size={15} /> : <Copy size={15} />}
                    <span>{copiado ? '¡Alias copiado!' : 'Copiar alias'}</span>
                  </span>
                </Boton>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Bloque de transferencia directa por alias de Mercado Pago */}
      <div className="bg-card border border-border-base rounded-2xl p-5 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h3 className="font-bold text-sm text-[#4ABDAC] flex items-center gap-2">
            <HeartHandshake size={18} />
            <span>Transferencia directa</span>
          </h3>
          <p className="text-xs md:text-sm opacity-85">
            Si preferís transferir el monto que quieras, podés usar mi{' '}
            <strong>alias de Mercado Pago</strong>:{' '}
            <strong className="select-all">{ALIAS_MERCADO_PAGO}</strong>
          </p>
        </div>

        <Boton type="button" onClick={handleCopiarAlias}>
          <span className="inline-flex items-center gap-2">
            {copiado ? <Check size={16} /> : <Copy size={16} />}
            <span>{copiado ? '¡Alias copiado!' : 'Copiar alias'}</span>
          </span>
        </Boton>
      </div>

      {/* Apoyo no económico: comentarios, ideas y reportes de bugs */}
      <div className="bg-card border border-border-base rounded-2xl p-5 shadow-sm space-y-4">
        <div className="space-y-1">
          <h2 className="font-editorial text-lg font-bold flex items-center gap-2">
            <MessageSquareHeart size={20} className="text-[#4ABDAC]" />
            <span>También apoyás un montón con tu feedback</span>
          </h2>
          <p className="text-sm opacity-85 leading-relaxed">
            También podés apoyar compartiendo tu comentario, avisando si detectás algún bug o
            contándome qué te gustaría cambiar o sumar en la app.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="p-3.5 rounded-xl border border-border-base bg-black/5 dark:bg-white/5 space-y-1">
            <h3 className="font-bold text-sm text-[#4ABDAC] flex items-center gap-1.5">
              <Sparkles size={15} />
              <span>Comentarios, cambios y mejoras</span>
            </h3>
            <p className="text-xs md:text-sm opacity-85">
              Contame cómo te resulta usar Ancla, qué ajustarías o qué función sumarías para
              hacerla todavía más útil.
            </p>
          </div>

          <div className="p-3.5 rounded-xl border border-border-base bg-black/5 dark:bg-white/5 space-y-1">
            <h3 className="font-bold text-sm text-[#FC4A1A] flex items-center gap-1.5">
              <Bug size={15} />
              <span>Detección de bugs</span>
            </h3>
            <p className="text-xs md:text-sm opacity-85">
              Si notás algún error, algo que no guarda como esperás o un detalle visual, avisame
              qué estabas haciendo y lo revisamos.
            </p>
          </div>
        </div>

        <p className="text-xs md:text-sm opacity-80">
          Podés escribirme a <strong>{EMAIL_FEEDBACK}</strong> cuando tengas un momento. ¡Gracias
          por sumar!
        </p>
      </div>
    </div>
  );
};

export default Donaciones;