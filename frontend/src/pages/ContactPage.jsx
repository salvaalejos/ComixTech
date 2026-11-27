import React, { useEffect, useRef, useState } from 'react';
import { Send, AlertCircle, Check, MapPin, ArrowLeft } from 'lucide-react';
import { attachAccessibleFormValidation } from '../utils/modernEnhancements';

export default function ContactPage({ onGoHomeTeam, headingRef }) {
  const formRef = useRef(null);
  const [formData, setFormData] = useState({
    nombre: '',
    correo: '',
    mensaje: '',
  });
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (submitted || !formRef.current) return;
    return attachAccessibleFormValidation(formRef.current);
  }, [submitted]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const form = formRef.current;
    if (!form) return;

    if (!form.checkValidity()) {
      const firstInvalid = form.querySelector(':invalid');
      firstInvalid?.focus();
      return;
    }

    setSubmitted(true);
  };

  const handleReset = () => {
    setFormData({ nombre: '', correo: '', mensaje: '' });
    setSubmitted(false);
  };

  return (
    <div className="mx-auto max-w-7xl px-6 py-16 sm:px-10 sm:py-20 lg:px-12">
      <div className="grid items-start gap-16 lg:grid-cols-12 lg:gap-20">
        {/* Columna izquierda: contexto, ubicación y enlace discreto a perfiles del equipo */}
        <div className="lg:col-span-5">
          <p className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.14em] text-ink/60">
            <span aria-hidden="true" className="inline-block h-1.5 w-1.5 bg-crimson" />
            Contacto
          </p>

          <h1
            ref={headingRef}
            tabIndex={-1}
            className="page-display-title mt-5 font-display font-bold tracking-tight text-ink"
          >
            Hablemos de tu proyecto.
          </h1>

          <p className="mt-6 max-w-md text-base leading-[1.8] text-ink/75">
            Si quieres desarrollar software, explorar inteligencia artificial o probar Comix (.cmx),
            déjanos tu mensaje y te responderemos directamente.
          </p>

          <div className="mt-12 space-y-6 border-t border-grid pt-8">
            <div className="flex items-start gap-3">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-crimson" aria-hidden="true" />
              <div>
                <p className="font-mono text-xs font-semibold uppercase tracking-[0.12em] text-ink">
                  Michoacán, México
                </p>
                <p className="mt-1 text-sm leading-relaxed text-ink/70">
                  Trabajamos de forma remota con equipos y proyectos en cualquier ubicación.
                </p>
              </div>
            </div>

            <div className="pt-2">
              <button
                type="button"
                onClick={onGoHomeTeam}
                className="inline-flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-[0.1em] text-ink underline decoration-grid underline-offset-4 transition-colors hover:decoration-ink"
              >
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Ver redes del equipo en Inicio</span>
              </button>
            </div>
          </div>
        </div>

        {/* Columna derecha: formulario limpio con respiración generosa */}
        <div className="lg:col-span-7 lg:border-l lg:border-grid lg:pl-16">
          {submitted ? (
            <div
              role="status"
              aria-live="polite"
              className="border border-ink bg-stone p-8 sm:p-10 text-left"
            >
              <div className="flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-wider text-ink">
                <Check className="h-4 w-4 text-ink" aria-hidden="true" />
                <span>Mensaje enviado</span>
              </div>
              <h2 className="mt-4 font-display text-2xl font-bold text-ink">
                Gracias por escribir, {formData.nombre}.
              </h2>
              <p className="mt-3 max-w-lg text-sm leading-[1.8] text-ink/80">
                Registramos tu mensaje con el correo{' '}
                <strong className="font-semibold text-ink">{formData.correo}</strong>. Nos
                pondremos en contacto muy pronto.
              </p>
              <button
                type="button"
                onClick={handleReset}
                className="mt-8 inline-flex min-h-[48px] items-center border border-ink bg-paper px-6 py-3 font-mono text-xs font-semibold uppercase tracking-wider text-ink transition-colors hover:bg-ink hover:text-paper"
              >
                Enviar otro mensaje
              </button>
            </div>
          ) : (
            <form
              ref={formRef}
              onSubmit={handleSubmit}
              aria-label="Formulario de contacto de ComixTech"
              noValidate
              className="max-w-xl space-y-8"
            >
              <div className="comix-field">
                <label
                  htmlFor="contact-nombre"
                  className="font-mono text-xs font-semibold uppercase tracking-[0.1em] text-ink"
                >
                  Nombre <span aria-hidden="true" className="text-crimson">*</span>
                </label>
                <span id="contact-nombre-hint" className="text-xs text-ink/60">
                  Tu nombre o el de tu equipo.
                </span>
                <input
                  id="contact-nombre"
                  name="nombre"
                  type="text"
                  required
                  minLength={2}
                  autoComplete="name"
                  enterKeyHint="next"
                  aria-describedby="contact-nombre-hint"
                  data-error="contact-nombre-error"
                  value={formData.nombre}
                  onChange={handleChange}
                  className="comix-control"
                />
                <div id="contact-nombre-error" className="comix-field-error">
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" role="img" aria-label="Error" />
                  <span>Ingresa tu nombre (al menos 2 caracteres).</span>
                </div>
              </div>

              <div className="comix-field">
                <label
                  htmlFor="contact-correo"
                  className="font-mono text-xs font-semibold uppercase tracking-[0.1em] text-ink"
                >
                  Correo electrónico <span aria-hidden="true" className="text-crimson">*</span>
                </label>
                <span id="contact-correo-hint" className="text-xs text-ink/60">
                  Formato esperado: nombre@dominio.com
                </span>
                <input
                  id="contact-correo"
                  name="correo"
                  type="email"
                  required
                  autoComplete="email"
                  autoCorrect="off"
                  autoCapitalize="none"
                  spellCheck={false}
                  enterKeyHint="next"
                  aria-describedby="contact-correo-hint"
                  data-error="contact-correo-error"
                  value={formData.correo}
                  onChange={handleChange}
                  className="comix-control"
                />
                <div id="contact-correo-error" className="comix-field-error">
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" role="img" aria-label="Error" />
                  <span>Ingresa un correo válido en formato nombre@dominio.com.</span>
                </div>
              </div>

              <div className="comix-field">
                <label
                  htmlFor="contact-mensaje"
                  className="font-mono text-xs font-semibold uppercase tracking-[0.1em] text-ink"
                >
                  Mensaje <span aria-hidden="true" className="text-crimson">*</span>
                </label>
                <span id="contact-mensaje-hint" className="text-xs text-ink/60">
                  Cuéntanos brevemente qué tienes en mente.
                </span>
                <textarea
                  id="contact-mensaje"
                  name="mensaje"
                  rows={5}
                  required
                  minLength={10}
                  enterKeyHint="send"
                  aria-describedby="contact-mensaje-hint"
                  data-error="contact-mensaje-error"
                  value={formData.mensaje}
                  onChange={handleChange}
                  className="comix-control"
                />
                <div id="contact-mensaje-error" className="comix-field-error">
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" role="img" aria-label="Error" />
                  <span>Escribe un mensaje de al menos 10 caracteres.</span>
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  className="inline-flex min-h-[48px] items-center gap-3 border border-ink bg-ink px-7 py-3 font-mono text-xs font-semibold uppercase tracking-[0.12em] text-paper transition-colors hover:bg-stone hover:text-ink"
                >
                  <Send className="h-4 w-4" aria-hidden="true" />
                  <span>Enviar mensaje</span>
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
