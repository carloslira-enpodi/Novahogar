import type { Metadata } from 'next';
import { getCurrentOrganization, whatsappLink } from '@/lib/site';
import { ContactForm } from '@/components/ContactForm';
import { PageHeader } from '@/components/PageHeader';
import { formatPhone } from '@/lib/format';

export const revalidate = 86400;

export const metadata: Metadata = {
  title: 'Contacto',
  description:
    'Contáctanos para comprar, vender o rentar tu propiedad en la Ciudad de ' +
    'México. Agenda una cita sin costo ni compromiso.',
  alternates: { canonical: '/contacto' },
};

export default async function ContactPage() {
  const org = await getCurrentOrganization();
  const wa = whatsappLink(org.whatsapp);

  return (
    <>
      <PageHeader
        crumbs={[{ label: 'Inicio', href: '/' }, { label: 'Contacto' }]}
        eyebrow="Contacto"
        title={
          <>
            Hablemos de tu propiedad
            <span className="block font-normal italic">sin costo ni compromiso</span>
          </>
        }
        lede={
          <p>
            Si quieres comprar, vender o rentar una propiedad, agenda una cita
            con un asesor. Te respondemos el mismo día hábil.
          </p>
        }
      />

      <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8">
        <div className="grid gap-12 lg:grid-cols-[1fr_440px] lg:gap-20">
          <section aria-labelledby="datos">
            <h2 id="datos" className="display text-2xl text-ink">
              Datos de contacto
            </h2>

            <dl className="mt-8 border-t border-sand">
              {org.address && (
                <ContactRow term="Oficina">
                  <span className="leading-relaxed">{org.address}</span>
                </ContactRow>
              )}
              {org.phone && (
                <ContactRow term="Teléfono">
                  <a
                    href={`tel:+52${org.phone}`}
                    className="link-underline tabular font-medium"
                  >
                    {formatPhone(org.phone)}
                  </a>
                </ContactRow>
              )}
              {org.email && (
                <ContactRow term="Correo">
                  <a href={`mailto:${org.email}`} className="link-underline font-medium">
                    {org.email}
                  </a>
                </ContactRow>
              )}
              <ContactRow term="Horario">
                <span>Lunes a sábado, 9:00 a 19:00</span>
              </ContactRow>
            </dl>

            {wa && (
              <a
                href={wa}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-10 inline-flex items-center gap-2 border border-ink px-6 py-3.5 text-[0.8rem] font-semibold uppercase tracking-[0.08em] text-ink transition-colors hover:bg-ink hover:text-white"
                style={{ borderRadius: 'var(--radius)' }}
              >
                Escribir por WhatsApp
                <span aria-hidden="true">→</span>
              </a>
            )}
          </section>

          <section
            aria-labelledby="formulario"
            className="border border-sand bg-bone lg:sticky lg:top-28 lg:self-start"
          >
            <div className="border-b border-sand px-7 py-6">
              <h2 id="formulario" className="display text-xl text-ink">
                Envíanos un mensaje
              </h2>
              <p className="mt-1.5 text-sm text-ink-soft">
                Cuéntanos qué buscas y un asesor te contacta.
              </p>
            </div>
            <div className="px-7 pb-7">
              <ContactForm />
            </div>
          </section>
        </div>
      </div>
    </>
  );
}

function ContactRow({ term, children }: { term: string; children: React.ReactNode }) {
  return (
    <div className="grid gap-1 border-b border-sand py-5 sm:grid-cols-[150px_1fr] sm:gap-6">
      <dt className="eyebrow text-ink-mute">{term}</dt>
      <dd className="text-[0.95rem] text-ink-soft">{children}</dd>
    </div>
  );
}
