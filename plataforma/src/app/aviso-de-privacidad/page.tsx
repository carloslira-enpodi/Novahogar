/**
 * Aviso de privacidad.
 *
 * El pie y el formulario de contacto ya enlazaban aquí, así que sin esta
 * página el sitio devolvía 404 en el único enlace legal que tiene. Además la
 * LFPDPPP obliga a publicarlo: el formulario recauda nombre, correo y
 * teléfono.
 *
 * OJO: es un aviso integral de plantilla redactado con los datos reales de la
 * organización. Debe revisarlo el abogado del cliente antes de considerarlo
 * definitivo —sobre todo las finalidades secundarias y el plazo de
 * conservación, que dependen de cómo opere la inmobiliaria.
 */

import type { Metadata } from 'next';
import { getCurrentOrganization } from '@/lib/site';
import { PageHeader } from '@/components/PageHeader';
import { formatPhone } from '@/lib/format';

export const revalidate = 86400;

export const metadata: Metadata = {
  title: 'Aviso de privacidad',
  description:
    'Aviso de privacidad integral: qué datos personales recabamos, para qué ' +
    'los usamos y cómo ejercer tus derechos ARCO.',
  alternates: { canonical: '/aviso-de-privacidad' },
  // Página legal: útil para quien la busca, no para posicionar.
  robots: { index: true, follow: true },
};

export default async function PrivacyPage() {
  const org = await getCurrentOrganization();

  return (
    <>
      <PageHeader
        crumbs={[{ label: 'Inicio', href: '/' }, { label: 'Aviso de privacidad' }]}
        eyebrow="Legal"
        title="Aviso de privacidad"
        lede={
          <p>
            En cumplimiento de la Ley Federal de Protección de Datos Personales
            en Posesión de los Particulares.
          </p>
        }
      />

      <div className="mx-auto max-w-3xl px-5 py-16 sm:px-8">
        <div className="space-y-10 text-[1.02rem] leading-[1.75] text-ink-soft">
          <Section title="Responsable del tratamiento">
            <p>
              {org.name} es responsable del uso y protección de tus datos
              personales.
              {org.address && <> Domicilio: {org.address}.</>}
              {org.email && (
                <>
                  {' '}
                  Correo para asuntos de privacidad:{' '}
                  <a href={`mailto:${org.email}`} className="link-underline text-ink">
                    {org.email}
                  </a>
                  .
                </>
              )}
              {org.phone && <> Teléfono: {formatPhone(org.phone)}.</>}
            </p>
          </Section>

          <Section title="Datos personales que recabamos">
            <p>
              Para las finalidades descritas a continuación recabamos tu nombre,
              correo electrónico, número telefónico y la información que
              decidas incluir en el mensaje del formulario de contacto.
            </p>
            <p>
              No recabamos datos personales sensibles, datos financieros ni
              datos patrimoniales a través de este sitio.
            </p>
          </Section>

          <Section title="Finalidades del tratamiento">
            <p>Usamos tus datos personales para las siguientes finalidades primarias:</p>
            <ul className="mt-4 border-t border-sand">
              {[
                'Atender tu solicitud de información sobre una propiedad.',
                'Contactarte por teléfono, correo o WhatsApp para dar seguimiento a esa solicitud.',
                'Agendar y coordinar visitas a inmuebles.',
                'Integrar tu solicitud a nuestro expediente de prospectos y asignarte un asesor.',
              ].map((item) => (
                <li key={item} className="border-b border-sand py-3.5 text-[0.98rem]">
                  {item}
                </li>
              ))}
            </ul>
            <p className="mt-5">
              De manera adicional, y solo si no te opones, podemos usar tus
              datos para enviarte propiedades similares a la que consultaste.
              Puedes negarte a esta finalidad secundaria escribiendo al correo
              indicado arriba, sin que ello afecte la atención de tu solicitud.
            </p>
          </Section>

          <Section title="Transferencias">
            <p>
              Tus datos pueden compartirse con el asesor inmobiliario asignado a
              tu solicitud y con el propietario del inmueble que consultaste,
              únicamente para dar seguimiento a la operación. No vendemos ni
              comercializamos tus datos personales con terceros.
            </p>
            <p>
              Utilizamos proveedores de servicios tecnológicos para alojar el
              sitio y administrar las solicitudes de contacto, quienes tratan
              los datos por cuenta nuestra y bajo las mismas obligaciones de
              confidencialidad.
            </p>
          </Section>

          <Section title="Derechos ARCO">
            <p>
              Tienes derecho a conocer qué datos personales tenemos de ti, para
              qué los usamos y las condiciones del uso que les damos
              (Acceso); a solicitar la corrección de tu información cuando esté
              desactualizada, sea inexacta o incompleta (Rectificación); a que
              la eliminemos de nuestros registros cuando consideres que no se
              está utilizando conforme a este aviso (Cancelación); así como a
              oponerte al uso de tus datos para fines específicos (Oposición).
            </p>
            <p>
              Para ejercer cualquiera de estos derechos, envía tu solicitud al
              correo indicado en el apartado del responsable, señalando tu
              nombre completo, el derecho que deseas ejercer y los datos
              personales involucrados. Responderemos en un plazo máximo de
              veinte días hábiles.
            </p>
          </Section>

          <Section title="Conservación de los datos">
            <p>
              Conservamos tus datos durante el tiempo necesario para atender tu
              solicitud y, en su caso, durante el periodo de prescripción legal
              aplicable a la operación inmobiliaria correspondiente. Concluido
              ese plazo, se eliminan o se anonimizan.
            </p>
          </Section>

          <Section title="Cambios a este aviso">
            <p>
              Cualquier modificación a este aviso de privacidad se publicará en
              esta misma página. Te sugerimos revisarla periódicamente.
            </p>
          </Section>
        </div>
      </div>
    </>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section>
      <h2 className="display text-xl text-ink">{title}</h2>
      <div className="mt-4 space-y-4">{children}</div>
    </section>
  );
}
