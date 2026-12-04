'use client';

import { useState } from 'react';

interface Props {
  propertyId?: string;
  propertySlug?: string;
  propertyTitle?: string;
}

type State = 'idle' | 'sending' | 'sent' | 'error';

/**
 * Formulario de contacto.
 *
 * Campos con filete inferior en lugar de caja: pesan menos en una tarjeta y
 * dejan que el titular lleve la jerarquía. La etiqueta siempre está visible
 * —nunca solo en el `placeholder`— porque una etiqueta que desaparece al
 * escribir deja al visitante sin saber qué está llenando.
 */
export function ContactForm({ propertyId, propertySlug, propertyTitle }: Props) {
  const [state, setState] = useState<State>('idle');
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setState('sending');
    setError(null);

    const form = event.currentTarget;
    const data = Object.fromEntries(new FormData(form));

    try {
      const res = await fetch('/api/contacto', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ ...data, propertyId, propertySlug, propertyTitle }),
      });

      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error ?? 'No se pudo enviar la solicitud');
      }

      setState('sent');
      form.reset();
    } catch (err) {
      setState('error');
      setError(err instanceof Error ? err.message : 'Error desconocido');
    }
  }

  if (state === 'sent') {
    return (
      <div
        role="status"
        className="mt-6 border border-ink bg-paper p-6"
      >
        <p className="display text-lg text-ink">Solicitud enviada</p>
        <p className="mt-2 text-sm leading-relaxed text-ink-soft">
          Un asesor te contactará a la brevedad. Gracias por tu interés.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="mt-6 space-y-5">
      <Field label="Nombre" htmlFor="cf-name" required>
        <input
          id="cf-name"
          name="name"
          type="text"
          required
          autoComplete="name"
          placeholder="Tu nombre completo"
          className={fieldClass}
        />
      </Field>

      <Field label="Correo electrónico" htmlFor="cf-email" required>
        <input
          id="cf-email"
          name="email"
          type="email"
          required
          autoComplete="email"
          placeholder="tu@correo.com"
          className={fieldClass}
        />
      </Field>

      <Field label="Teléfono" htmlFor="cf-phone">
        <input
          id="cf-phone"
          name="phone"
          type="tel"
          autoComplete="tel"
          placeholder="55 1234 5678"
          className={`${fieldClass} tabular`}
        />
      </Field>

      <Field label="Mensaje" htmlFor="cf-message">
        <textarea
          id="cf-message"
          name="message"
          rows={3}
          className={`${fieldClass} resize-none`}
          defaultValue={propertyTitle ? `Me interesa: ${propertyTitle}` : ''}
        />
      </Field>

      {/* Trampa anti-bots: invisible para personas, irresistible para bots. */}
      <div aria-hidden="true" className="hidden">
        <label htmlFor="cf-website">No llenar</label>
        <input id="cf-website" name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      {state === 'error' && error && (
        <p role="alert" className="border-l-2 border-clay bg-paper px-4 py-3 text-sm text-ink">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={state === 'sending'}
        className="w-full bg-clay px-5 py-4 text-[0.8rem] font-semibold uppercase tracking-[0.1em] text-white transition-colors hover:bg-clay-ink disabled:cursor-not-allowed disabled:opacity-60"
        style={{ borderRadius: 'var(--radius)' }}
      >
        {state === 'sending' ? 'Enviando…' : 'Solicitar información'}
      </button>

      <p className="text-xs leading-relaxed text-ink-mute">
        Al enviar aceptas nuestro{' '}
        <a href="/aviso-de-privacidad" className="link-underline">
          aviso de privacidad
        </a>
        .
      </p>
    </form>
  );
}

function Field({
  label,
  htmlFor,
  required = false,
  children,
}: {
  label: string;
  htmlFor: string;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label htmlFor={htmlFor} className="eyebrow block text-ink-mute">
        {label}
        {required && <span className="ml-1 text-clay" aria-hidden="true">*</span>}
      </label>
      {children}
    </div>
  );
}

const fieldClass =
  'mt-2 w-full border-b border-sand bg-transparent pb-2 text-[0.95rem] text-ink ' +
  'placeholder:text-ink-faint focus:border-ink focus:outline-none';
