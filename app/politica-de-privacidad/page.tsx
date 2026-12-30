import type { Metadata } from "next"
import Link from "next/link"
import { ArrowLeft, ArrowUpRight, ShieldCheck } from "lucide-react"
import { ClientFooter } from "@/components/client-footer"
import { ClientHeader } from "@/components/client-header"
import { Button } from "@/components/ui/button"

export const metadata: Metadata = {
  title: "Política de Privacidad | Roland and Rou's",
  description:
    "Conoce cómo Roland and Rou's recopila, utiliza, protege y trata tus datos personales de acuerdo con la legislación colombiana.",
  robots: { index: true, follow: true },
}

const sections = [
  { id: "responsable", title: "Identificación del responsable" },
  { id: "datos", title: "Datos personales que recopilamos" },
  { id: "finalidades", title: "Finalidad del tratamiento" },
  { id: "encargados", title: "Transferencia y encargados" },
  { id: "cookies", title: "Almacenamiento local y cookies" },
  { id: "derechos", title: "Derechos de los titulares" },
  { id: "consultas", title: "Consultas y reclamos" },
  { id: "seguridad", title: "Conservación y seguridad" },
  { id: "vigencia", title: "Vigencia y cambios" },
]

export default function PrivacyPolicyPage() {
  return (
    <div className="min-h-screen bg-[#121214]">
      <ClientHeader />
      <main className="bg-[#121214]">
        <div className="container mx-auto px-4 py-10 sm:py-14 lg:py-16">
          <div className="mx-auto max-w-5xl">
            <div className="max-w-3xl">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#D87F7F]">
                Privacidad y confianza
              </p>
              <h1 className="mt-4 font-display text-4xl font-bold uppercase leading-[0.94] tracking-tight text-[#ECE8E1] sm:text-5xl">
                Política de privacidad
              </h1>
              <p className="mt-5 max-w-2xl text-base leading-7 text-[#9E9890] sm:text-lg">
                En Roland and Rou&apos;s cuidamos la información que compartes
                con nosotros para preparar y entregar tus pedidos. Esta política
                explica de forma clara cómo tratamos tus datos personales.
              </p>
              <div className="mt-6 flex flex-wrap items-center gap-3">
                <span className="inline-flex items-center gap-2 rounded-sm border border-[rgba(79,138,100,0.35)] bg-[rgba(79,138,100,0.14)] px-3 py-1.5 text-sm text-[#ECE8E1]">
                  <ShieldCheck className="h-4 w-4 text-[#4F8A64]" />
                  Tratamiento responsable de tus datos
                </span>
                <span className="text-sm text-[#9E9890]">
                  Última actualización: Diciembre de 2026
                </span>
              </div>
              <Button asChild variant="outline" className="mt-7 min-h-11 border-[#32323A] bg-transparent text-[#ECE8E1] hover:bg-[#212126]">
                <Link href="/menu">
                  <ArrowLeft className="h-4 w-4" />
                  Volver al menú
                </Link>
              </Button>
            </div>

            <div className="mt-10 grid gap-8 lg:mt-14 lg:grid-cols-[260px_minmax(0,1fr)] lg:gap-12">
              <aside className="h-fit rounded-sm border border-[#2D2D33] bg-[#19191D] p-5 lg:sticky lg:top-24">
                <h2 className="font-display text-lg uppercase text-[#ECE8E1]">
                  En esta página
                </h2>
                <nav aria-label="Índice de la política" className="mt-4">
                  <ol className="space-y-1">
                    {sections.map((section, index) => (
                      <li key={section.id}>
                        <a
                          href={`#${section.id}`}
                          className="flex min-h-[44px] items-center gap-2 rounded-sm px-2 text-sm text-[#9E9890] hover:bg-[#212126] hover:text-[#D87F7F]"
                        >
                          <span className="w-5 shrink-0 text-xs text-[#5A5550]">
                            {String(index + 1).padStart(2, "0")}
                          </span>
                          <span>{section.title}</span>
                        </a>
                      </li>
                    ))}
                  </ol>
                </nav>
              </aside>

              <article className="min-w-0 max-w-3xl rounded-sm border border-[#2D2D33] bg-[#19191D] px-5 py-7 sm:px-8 sm:py-10">
                <p className="border-b border-[#2D2D33] pb-6 text-sm leading-6 text-[#9E9890]">
                  Esta política se establece conforme a la Ley Estatutaria 1581
                  de 2012, el Decreto 1377 de 2013 y las demás normas
                  colombianas que regulan la protección de datos personales.
                  Cuando nos entregas tus datos, los tratamos según las
                  finalidades descritas a continuación y con las medidas
                  razonables de seguridad aplicables.
                </p>

                <section
                  id="responsable"
                  className="scroll-mt-24 border-b border-[#2D2D33] py-7 sm:py-8"
                >
                  <SectionHeading number="01" title="Identificación del responsable" />
                  <p>
                    <strong>Roland and Rou&apos;s</strong> es un establecimiento
                    gastronómico ubicado en Cartagena de Indias, Bolívar,
                    Colombia, y responsable del tratamiento de los datos
                    personales que recoge a través de su sitio web y canales de
                    atención.
                  </p>
                  <ul className="mt-4 space-y-2">
                    <li>
                      <strong>WhatsApp / teléfono:</strong>{" "}
                      <a className="text-[#D87F7F] hover:underline" href="tel:+573008548502">
                        +57 300 8548 502
                      </a>
                    </li>
                    <li>
                      <strong>Instagram:</strong>{" "}
                      <a
                        className="text-[#D87F7F] hover:underline"
                        href="https://www.instagram.com/rolandandrous/"
                        target="_blank"
                        rel="noreferrer"
                      >
                        @rolandandrous
                        <ArrowUpRight className="ml-1 inline h-3.5 w-3.5" />
                      </a>
                    </li>
                    <li>
                      <strong>Correo:</strong>{" "}
                      <a
                        className="text-[#D87F7F] hover:underline"
                        href="mailto:contacto@rolandrous.com"
                      >
                        contacto@rolandrous.com
                      </a>
                    </li>
                  </ul>
                </section>

                <section
                  id="datos"
                  className="scroll-mt-24 border-b border-[#2D2D33] py-7 sm:py-8"
                >
                  <SectionHeading number="02" title="Datos personales que recopilamos" />
                  <p>
                    Recopilamos únicamente información relacionada con la
                    prestación de nuestros servicios y la operación del
                    restaurante:
                  </p>
                  <ul className="mt-4 space-y-4">
                    <li>
                      <strong>Clientes:</strong> nombre completo y número de
                      teléfono o WhatsApp. Si solicitas un domicilio, también
                      dirección de entrega y coordenadas de ubicación (latitud y
                      longitud) que suministras voluntariamente. Conservamos,
                      además, el detalle de los pedidos y las observaciones o
                      instrucciones de preparación asociadas.
                    </li>
                    <li>
                      <strong>Personal autorizado:</strong> correo electrónico
                      y credenciales cifradas necesarias para acceder al panel
                      administrativo.
                    </li>
                  </ul>
                  <p className="mt-4">
                    La información de ubicación solo se solicita cuando es
                    necesaria para cotizar o realizar una entrega a domicilio.
                  </p>
                </section>

                <section
                  id="finalidades"
                  className="scroll-mt-24 border-b border-[#2D2D33] py-7 sm:py-8"
                >
                  <SectionHeading number="03" title="Finalidad del tratamiento" />
                  <p>Tratamos los datos personales para:</p>
                  <ul className="mt-4 list-disc space-y-2 pl-5 marker:text-[#A83232]">
                    <li>Procesar y entregar pedidos a domicilio o para recoger en tienda.</li>
                    <li>Calcular distancias y tarifas de envío mediante geolocalización.</li>
                    <li>
                      Enviar confirmaciones, actualizaciones del estado del pedido
                      y brindar soporte al cliente a través de WhatsApp Business
                      (Meta Cloud API).
                    </li>
                    <li>Cumplir obligaciones contables, tributarias y legales.</li>
                    <li>
                      Proteger la seguridad de la operación y atender solicitudes
                      relacionadas con tus pedidos o tus datos personales.
                    </li>
                  </ul>
                  <p className="mt-4">
                    El suministro de datos de contacto es necesario para
                    gestionar un pedido. Los datos de ubicación solo son
                    necesarios si eliges el servicio a domicilio.
                  </p>
                </section>

                <section
                  id="encargados"
                  className="scroll-mt-24 border-b border-[#2D2D33] py-7 sm:py-8"
                >
                  <SectionHeading number="04" title="Transferencia y encargados del tratamiento" />
                  <p>
                    <strong>
                      Roland and Rou&apos;s no vende ni comercializa datos
                      personales.
                    </strong>{" "}
                    Para prestar nuestros servicios, algunos datos pueden ser
                    tratados por proveedores tecnológicos que actúan como
                    encargados, incluyendo proveedores de infraestructura cloud
                    y Meta Platforms, Inc., cuyos servicios de mensajería
                    utilizamos para enviar notificaciones de pedidos por
                    WhatsApp.
                  </p>
                  <p className="mt-4">
                    Estos proveedores deben tratar la información con
                    confidencialidad y aplicar medidas de seguridad adecuadas.
                    El uso de servicios tecnológicos puede implicar el
                    procesamiento o almacenamiento de información fuera de
                    Colombia, de acuerdo con las condiciones y salvaguardas
                    aplicables a cada proveedor.
                  </p>
                </section>

                <section
                  id="cookies"
                  className="scroll-mt-24 border-b border-[#2D2D33] py-7 sm:py-8"
                >
                  <SectionHeading number="05" title="Almacenamiento local y cookies" />
                  <p>
                    El sitio utiliza el almacenamiento local (
                    <code className="rounded-sm bg-[#212126] px-1.5 py-0.5 text-[0.9em] text-[#ECE8E1]">
                      localStorage
                    </code>
                    ) de tu navegador para recordar los productos del carrito y
                    el teléfono que hayas ingresado, facilitando que retomes tu
                    pedido en el mismo dispositivo.
                  </p>
                  <p className="mt-4">
                    También pueden utilizarse cookies técnicas estrictamente
                    necesarias, incluidas cookies{" "}
                    <code className="rounded-sm bg-[#212126] px-1.5 py-0.5 text-[0.9em] text-[#ECE8E1]">
                      httpOnly
                    </code>{" "}
                    para proteger las sesiones administrativas. No usamos
                    cookies invasivas de rastreo publicitario de terceros.
                  </p>
                </section>

                <section
                  id="derechos"
                  className="scroll-mt-24 border-b border-[#2D2D33] py-7 sm:py-8"
                >
                  <SectionHeading number="06" title="Derechos de los titulares" />
                  <p>
                    De acuerdo con la legislación colombiana, como titular
                    puedes conocer, actualizar y rectificar tus datos; solicitar
                    prueba de la autorización otorgada; conocer el uso que se
                    les ha dado; presentar consultas y reclamos; solicitar la
                    revocatoria de la autorización o la supresión de tus datos
                    cuando sea procedente; y acceder gratuitamente a la
                    información objeto de tratamiento.
                  </p>
                  <p className="mt-4">
                    Estos derechos pueden ejercerse sin perjuicio de los datos
                    que debamos conservar por obligación legal, contable o
                    tributaria.
                  </p>
                </section>

                <section
                  id="consultas"
                  className="scroll-mt-24 border-b border-[#2D2D33] py-7 sm:py-8"
                >
                  <SectionHeading number="07" title="Consultas y reclamos" />
                  <p>
                    Puedes presentar una consulta o reclamo sobre tus datos
                    escribiendo a{" "}
                    <a
                      className="text-[#D87F7F] hover:underline"
                      href="mailto:contacto@rolandrous.com"
                    >
                      contacto@rolandrous.com
                    </a>{" "}
                    o a través de nuestro{" "}
                    <a
                      className="text-[#D87F7F] hover:underline"
                      href="https://wa.me/573008548502"
                      target="_blank"
                      rel="noreferrer"
                    >
                      WhatsApp +57 300 8548 502
                      <ArrowUpRight className="ml-1 inline h-3.5 w-3.5" />
                    </a>
                    . Incluye tu nombre, medio de contacto, descripción clara
                    de la solicitud y, si aplica, los documentos que la
                    respalden.
                  </p>
                  <p className="mt-4">
                    Las consultas se atenderán dentro de los diez (10) días
                    hábiles siguientes a su recepción; si no es posible
                    responder en ese plazo, te informaremos el motivo y la
                    fecha de respuesta, que no superará los cinco (5) días
                    hábiles adicionales. Los reclamos se tramitarán dentro de
                    los quince (15) días hábiles siguientes a su recepción
                    completa; si se requiere más tiempo, te avisaremos y el
                    plazo adicional no excederá ocho (8) días hábiles.
                  </p>
                </section>

                <section
                  id="seguridad"
                  className="scroll-mt-24 border-b border-[#2D2D33] py-7 sm:py-8"
                >
                  <SectionHeading number="08" title="Conservación y seguridad" />
                  <p>
                    Conservamos los datos durante el tiempo necesario para
                    cumplir las finalidades informadas, atender solicitudes y
                    cumplir los periodos de conservación exigidos por la ley.
                    Cuando la información deja de ser necesaria y no existe una
                    obligación legal de conservarla, se elimina o se anonimiza
                    de forma segura.
                  </p>
                  <p className="mt-4">
                    Aplicamos medidas administrativas y técnicas razonables
                    para proteger los datos frente a pérdida, acceso,
                    modificación o uso no autorizado, y limitamos su acceso al
                    personal y proveedores que lo necesitan para las finalidades
                    descritas.
                  </p>
                </section>

                <section
                  id="vigencia"
                  className="scroll-mt-24 pt-7 sm:pt-8"
                >
                  <SectionHeading number="09" title="Vigencia y cambios" />
                  <p>
                    Esta política rige desde su publicación y puede actualizarse
                    para reflejar cambios en nuestros servicios o en las normas
                    aplicables. Publicaremos la versión vigente en esta página
                    e indicaremos su fecha de actualización.
                  </p>
                  <p className="mt-4">
                    Si tienes preguntas sobre esta política o sobre el
                    tratamiento de tu información, contáctanos en{" "}
                    <a
                      className="text-[#D87F7F] hover:underline"
                      href="mailto:contacto@rolandrous.com"
                    >
                      contacto@rolandrous.com
                    </a>
                    .
                  </p>
                </section>
              </article>
            </div>
          </div>
        </div>
      </main>
      <ClientFooter />
    </div>
  )
}

function SectionHeading({
  number,
  title,
}: {
  number: string
  title: string
}) {
  return (
    <h2 className="mb-4 flex items-baseline gap-3 font-display text-xl font-semibold uppercase leading-snug text-[#ECE8E1] sm:text-2xl">
      <span className="font-sans text-xs font-medium tracking-wider text-[#D87F7F]">
        {number}
      </span>
      {title}
    </h2>
  )
}
