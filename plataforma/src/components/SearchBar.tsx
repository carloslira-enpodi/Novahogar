import { PROPERTY_TYPES } from '@/lib/constants';

/**
 * Buscador del home.
 *
 * Es un <form> con método GET y sin JavaScript: funciona aunque el JS falle y
 * produce URLs compartibles e indexables.
 *
 * Visualmente se monta a caballo del borde inferior de la portada, como la
 * consola de un mostrador. Cada campo lleva su etiqueta visible en versalitas
 * en lugar de confiar en el texto del `placeholder`: una etiqueta que
 * desaparece al elegir deja al visitante sin saber qué eligió.
 */
export function SearchBar({
  municipalities,
}: {
  municipalities: Array<{ name: string; slug: string }>;
}) {
  return (
    <form
      action="/propiedades"
      method="get"
      className="grid bg-paper shadow-[0_24px_70px_-30px_rgba(8,32,63,.45)] sm:grid-cols-3 lg:grid-cols-[1fr_1fr_1fr_auto]"
      style={{ borderRadius: 'var(--radius)' }}
    >
      <Cell label="Operación" htmlFor="operacion">
        <Select id="operacion" name="operacion" defaultValue="sale">
          <option value="sale">En venta</option>
          <option value="rental">En renta</option>
        </Select>
      </Cell>

      <Cell label="Tipo de propiedad" htmlFor="tipo">
        <Select id="tipo" name="tipo" defaultValue="">
          <option value="">Cualquiera</option>
          {PROPERTY_TYPES.map((type) => (
            <option key={type} value={type}>{type}</option>
          ))}
        </Select>
      </Cell>

      <Cell label="Zona" htmlFor="alcaldia">
        <Select id="alcaldia" name="alcaldia" defaultValue="">
          <option value="">Toda la CDMX</option>
          {municipalities.map((m) => (
            <option key={m.slug} value={m.slug}>{m.name}</option>
          ))}
        </Select>
      </Cell>

      <button
        type="submit"
        className="group flex items-center justify-center gap-2.5 bg-clay px-7 py-5 text-[0.8rem] font-semibold uppercase tracking-[0.1em] text-white transition-colors hover:bg-clay-ink sm:col-span-3 lg:col-span-1"
      >
        Buscar
        <span aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-1">
          →
        </span>
      </button>
    </form>
  );
}

function Cell({
  label,
  htmlFor,
  children,
}: {
  label: string;
  htmlFor: string;
  children: React.ReactNode;
}) {
  return (
    <div className="border-b border-sand px-5 py-4 last:border-b-0 sm:border-b-0 sm:border-r">
      <label htmlFor={htmlFor} className="eyebrow block text-ink-mute">
        {label}
      </label>
      {children}
    </div>
  );
}

/**
 * El `select` nativo pinta su propia flecha, distinta en cada sistema. Se
 * suprime con `appearance-none` y se dibuja una sola, igual en todas partes.
 */
function Select({
  id,
  name,
  defaultValue,
  children,
}: {
  id: string;
  name: string;
  defaultValue: string;
  children: React.ReactNode;
}) {
  return (
    <div className="relative mt-1.5">
      <select
        id={id}
        name={name}
        defaultValue={defaultValue}
        className="w-full appearance-none bg-transparent pr-7 text-[0.95rem] font-medium text-ink focus:outline-none"
      >
        {children}
      </select>
      <span
        aria-hidden="true"
        className="pointer-events-none absolute right-0 top-1/2 -translate-y-1/2 text-ink-mute"
      >
        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.5">
          <path d="m6 9 6 6 6-6" />
        </svg>
      </span>
    </div>
  );
}
