import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Términos de Uso',
  alternates: { canonical: '/terminos' },
};

export default function TermsPage() {
  return (
    <div className="max-w-4xl mx-auto py-12 px-4">
      <h1 className="text-3xl font-bold mb-8">Términos de Uso</h1>

      <div className="prose prose-sm max-w-none space-y-6 text-sm">
        <section>
          <h2 className="text-xl font-semibold mt-6 mb-3">1. Aceptación de Términos</h2>
          <p>
            Al acceder y utilizar TAI Oposición, aceptas estos términos en su totalidad.
            Si no aceptas, no utilices la plataforma.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold mt-6 mb-3">2. Descripción del Servicio</h2>
          <p>
            TAI Oposición es una plataforma educativa gratuita que proporciona:
          </p>
          <ul className="list-disc pl-5 space-y-2">
            <li>Temario de Técnico Auxiliar de Informática (TAI) de la AGE</li>
            <li>Preguntas de examen y simulacros</li>
            <li>Estadísticas de progreso personal</li>
            <li>Acceso donaciones voluntarias</li>
          </ul>
        </section>

        <section>
          <h2 className="text-xl font-semibold mt-6 mb-3">3. Uso Permitido</h2>
          <p>Puedes usar la plataforma solamente para:</p>
          <ul className="list-disc pl-5 space-y-2">
            <li>Preparación personal para la oposición TAI</li>
            <li>Fines educativos no lucrativos</li>
            <li>Uso personal no comercial</li>
          </ul>
        </section>

        <section>
          <h2 className="text-xl font-semibold mt-6 mb-3">4. Uso Prohibido</h2>
          <p>No puedes:</p>
          <ul className="list-disc pl-5 space-y-2">
            <li>Redistribuir, vender o comercializar el contenido</li>
            <li>Intentar obtener acceso no autorizado</li>
            <li>Usar bots o herramientas de scraping</li>
            <li>Publicar contenido ofensivo, discriminatorio o ilegal</li>
            <li>Interferir con la operación de la plataforma</li>
          </ul>
        </section>

        <section>
          <h2 className="text-xl font-semibold mt-6 mb-3">5. Contenido Generado por Usuarios</h2>
          <p>
            Las reseñas y comentarios son responsabilidad del usuario. No nos hacemos responsables
            por contenido ofensivo o inexacto. Nos reservamos el derecho de moderar o eliminar
            contenido que viole estos términos.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold mt-6 mb-3">6. Disclaimer de Contenido</h2>
          <p>
            El contenido educativo (preguntas, temario, respuestas) se proporciona «tal cual».
            Aunque nos esforzamos por precisión, no garantizamos que sea completo ni que coincida
            exactamente con los exámenes oficiales de la AGE.
          </p>
          <p className="text-xs text-zinc-600 mt-2">
            [Nota: Incluye aviso que respuestas/explicaciones pueden contener IA generada]
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold mt-6 mb-3">7. Donaciones</h2>
          <p>
            Las donaciones son voluntarias y no obligatorias para usar la plataforma.
            Las donaciones se procesan a través de Stripe bajo sus términos y políticas.
            No se ofrecen reembolsos excepto según lo requerido por la ley.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold mt-6 mb-3">8. Exención de Responsabilidad</h2>
          <p>
            LA PLATAFORMA SE PROPORCIONA "TAL CUAL" SIN GARANTÍAS DE NINGÚN TIPO.
            NO GARANTIZAMOS:
          </p>
          <ul className="list-disc pl-5 space-y-2">
            <li>Disponibilidad ininterrumpida del servicio</li>
            <li>Ausencia de errores o bugs</li>
            <li>Que el contenido sea adecuado para tu propósito específico</li>
            <li>Resultado de examen o aprobar la oposición</li>
          </ul>
        </section>

        <section>
          <h2 className="text-xl font-semibold mt-6 mb-3">9. Limitación de Responsabilidad</h2>
          <p>
            En la medida permitida por la ley, no seremos responsables por daños indirectos,
            incidentales, especiales o consecuentes resultantes del uso o imposibilidad de usar
            la plataforma.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold mt-6 mb-3">10. Cambios a los Términos</h2>
          <p>
            Nos reservamos el derecho de actualizar estos términos en cualquier momento.
            Tu uso continuado de la plataforma constituye aceptación de los cambios.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold mt-6 mb-3">11. Ley Aplicable</h2>
          <p>
            Estos términos se rigen por las leyes de España.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold mt-6 mb-3">12. Contacto</h2>
          <p>
            Para cuestiones legales o términos:
            <br />
            Email: <a href="mailto:info@leoncarpe.com" className="text-[var(--color-accent)] underline">info@leoncarpe.com</a>
          </p>
        </section>

        <div className="bg-[var(--color-paper)] border border-[var(--color-rule)] p-4 rounded mt-8">
          <p className="text-xs text-[var(--color-accent)]">
            <strong>Aviso Legal:</strong> Estos términos requieren revisión de un abogado
            antes del lanzamiento. No reemplazan asesoramiento legal profesional.
          </p>
        </div>
      </div>
    </div>
  );
}
