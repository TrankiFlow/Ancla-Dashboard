// ==========================================================
// FORMULARIO RÁPIDO DE IDEAS (src/components/form/FormIdeasRapidas.jsx)
// ==========================================================
// Responsabilidad:
// - Capturar una idea al vuelo con solo 2 campos: nombre de la
//   idea (`tarea`) y detalle (`detalle_idea`).
// - Priorizar las listas y funciones recibidas desde `IdeasBacklog`
//   para que en Modo Libre aparezca de inmediato en la grilla;
//   usa los hooks solo como respaldo si se monta de forma aislada.
// ==========================================================

import { useState, useRef } from 'react';
import PropTypes from 'prop-types';
import { Lightbulb, Eraser } from 'lucide-react';
import Swal from 'sweetalert2';
import { InputTf, TextareaTf } from '../ui/FormFields';
import { Boton } from '../ui/ButtonsBadge';
import { useIdeasManager } from '../../hooks/useIdeasManager';
import { useProyectosManager } from '../../hooks/useProyectosManager';

// Normaliza textos para detectar duplicados ignorando tildes, mayúsculas y espacios extra
const normalizarTexto = (texto = '') =>
  texto
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim()
    .replace(/\s+/g, ' ')
    .toLocaleLowerCase('es-AR');

const crearEstadoInicial = () => ({
  tarea: '',
  detalle_idea: '',
});

export default function FormIdeasRapidas({
  onSuccess = null,
  ideasExistentes = null,
  proyectosExistentes = null,
  onAgregarIdea = null,
}) {
  const inputNombreRef = useRef(null);

  const ideasManager = useIdeasManager();
  const proyectosManager = useProyectosManager();

  const listaIdeas = Array.isArray(ideasExistentes)
    ? ideasExistentes
    : ideasManager.dataIdeas;
  const listaProyectos = Array.isArray(proyectosExistentes)
    ? proyectosExistentes
    : proyectosManager.dataProyectos;
  const guardarIdeaRapida = onAgregarIdea || ideasManager.agregarIdea;

  const [datosIdea, setDatosIdea] = useState(crearEstadoInicial);
  const [guardando, setGuardando] = useState(false);
  const [errorNombreInput, setErrorNombreInput] = useState('');

  // Verifica en vivo si ya existe un proyecto o idea con ese nombre
  const validarDuplicadoEnVivo = (valorNombre) => {
    const limpio = normalizarTexto(valorNombre);
    if (!limpio) {
      setErrorNombreInput('');
      return;
    }

    const existeEnProyectos = listaProyectos.some(
      (p) => normalizarTexto(p.tarea) === limpio
    );
    const existeEnIdeas = listaIdeas.some(
      (i) => normalizarTexto(i.tarea) === limpio
    );

    if (existeEnProyectos || existeEnIdeas) {
      setErrorNombreInput(
        '¡Atención! Ya tenés un proyecto o idea con este nombre.'
      );
    } else {
      setErrorNombreInput('');
    }
  };

  // Actualiza los 2 campos del formulario rápido
  const handleChange = (e) => {
    const { name, value } = e.target;
    setDatosIdea((prev) => ({ ...prev, [name]: value }));

    if (name === 'tarea') {
      validarDuplicadoEnVivo(value);
    }
  };

  // Limpia ambos campos y devuelve el foco al nombre de la idea
  const handleLimpiar = () => {
    setDatosIdea(crearEstadoInicial());
    setErrorNombreInput('');
    setTimeout(() => {
      inputNombreRef.current?.focus();
    }, 50);
  };

  // Guarda la idea rápida
  const handleGuardar = async (e) => {
    if (e) e.preventDefault();

    if (!datosIdea.tarea.trim()) {
      await Swal.fire({
        icon: 'warning',
        title: 'Falta el nombre de la idea',
        text: 'Escribí el nombre de la idea antes de guardar.',
        confirmButtonColor: '#4ABDAC',
      });
      return;
    }

    setGuardando(true);
    try {
      const resultado = await guardarIdeaRapida({
        tarea: datosIdea.tarea.trim(),
        detalle_idea: datosIdea.detalle_idea.trim(),
        categoria: 'Personal',
        prioridad: 2,
        Convertir_a_tarea: false,
        etapas: [],
      });

      if (resultado?.exito) {
        handleLimpiar();
        if (onSuccess) onSuccess();
      }
    } finally {
      setGuardando(false);
    }
  };

  return (
    <form onSubmit={handleGuardar} className="flex flex-col gap-3.5">
      <InputTf
        ref={inputNombreRef}
        name="tarea"
        id="floating_idea_rapida_nombre"
        label="Nombre de la idea"
        placeholder=" "
        value={datosIdea.tarea}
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
        id="floating_idea_rapida_detalle"
        label="Detalle"
        placeholder=" "
        rows="3"
        value={datosIdea.detalle_idea}
        onChange={handleChange}
      />

      <div className="flex items-center gap-2.5 pt-1">
        <Boton
          type="submit"
          variant="primary"
          disabled={guardando}
          className="flex-1 py-2.5 px-4 text-xs font-bold inline-flex items-center justify-center gap-1.5"
        >
          <Lightbulb size={15} />
          <span>{guardando ? 'Guardando...' : 'Guardar idea'}</span>
        </Boton>

        <Boton
          type="button"
          variant="secondary"
          disabled={guardando}
          onClick={handleLimpiar}
          className="py-2.5 px-3.5 text-xs font-bold inline-flex items-center justify-center gap-1.5"
        >
          <Eraser size={15} />
          <span>Limpiar</span>
        </Boton>
      </div>
    </form>
  );
}

FormIdeasRapidas.propTypes = {
  onSuccess: PropTypes.func,
  ideasExistentes: PropTypes.arrayOf(PropTypes.object),
  proyectosExistentes: PropTypes.arrayOf(PropTypes.object),
  onAgregarIdea: PropTypes.func,
};