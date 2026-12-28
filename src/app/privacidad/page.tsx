import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Política de Privacidad',
  alternates: { canonical: '/privacidad' },
};

export default function PrivacyPage() {
  return (
    <div className="max-w-4xl mx-auto py-12 px-4">
      <h1 className="text-3xl font-bold mb-8">Política de Privacidad</h1>

      <div className="prose prose-sm max-w-none space-y-6 text-sm">
        <section>
          <h2 className="text-xl font-semibold mt-6 mb-3">1. Responsable del Tratamiento</h2>
          <p>
            Leon Carpe Studios
            <br />
            Email: <a href="mailto:info@leoncarpe.com" className="text-[var(--color-accent)] underline">info@leoncarpe.com</a>
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold mt-6 mb-3">2. Información que Recopilamos</h2>
          <ul className="list-disc pl-5 space-y-2">
            <li>
              <strong>Cuenta:</strong> nombre, email y contraseña (guardada como hash, nunca en texto legible). Si entras con Google, recibimos tu nombre, email, foto de perfil e identificador de cuenta
            </li>
            <li>
              <strong>Sesión:</strong> dirección IP, navegador y fechas de inicio y caducidad, para mantener tu acceso y protegerlo
            </li>
            <li>
              <strong>Estudio:</strong> porcentaje leído, marcadores y notas de cada tema, y progreso de repaso de las flashcards
            </li>
            <li>
              <strong>Tests:</strong> modo, puntuación, número de preguntas y fecha de cada test, y las preguntas que has fallado
            </li>
            <li>
              <strong>Reseñas:</strong> valoración y comentario voluntarios. No se vinculan a tu cuenta y pueden ser visibles para otras personas: no incluyas datos personales
            </li>
            <li>
              <strong>Donaciones:</strong> importe y estado del pago. Los datos de tu tarjeta los trata Stripe; nosotros no los recibimos
            </li>
            <li>
              <strong>Navegación:</strong> páginas visitadas y datos técnicos de uso, solo si aceptas la analítica
            </li>
          </ul>
          <p className="my-2">
            No escribas datos sensibles (por ejemplo, de salud) en las notas de estudio.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold mt-6 mb-3">3. Finalidad y Base Legal</h2>
          <ul className="list-disc pl-5 space-y-2">
            <li>
              <strong>Ejecución del servicio (RGPD art. 6.1.b):</strong> crear tu cuenta, guardar tu progreso, notas y resultados, y procesar donaciones
            </li>
            <li>
              <strong>Consentimiento (RGPD art. 6.1.a):</strong> analítica de uso y reseñas
            </li>
            <li>
              <strong>Interés legítimo (RGPD art. 6.1.f):</strong> seguridad de la plataforma y prevención de abusos
            </li>
            <li>
              <strong>Obligación legal (RGPD art. 6.1.c):</strong> conservar la información fiscal y contable de las donaciones
            </li>
          </ul>
        </section>

        <section>
          <h2 className="text-xl font-semibold mt-6 mb-3">4. Proveedores y Cookies</h2>
          <p className="my-2">
            No vendemos tus datos. Los compartimos solo con los proveedores necesarios para prestar el servicio:
          </p>
          <ul className="list-disc pl-5 space-y-2">
            <li>
              <strong>Vercel:</strong> alojamiento de la web y, si la aceptas, analítica de uso (Vercel Analytics)
            </li>
            <li>
              <strong>Neon:</strong> base de datos donde se guardan tu cuenta, tu progreso y tus resultados
            </li>
            <li>
              <strong>Google:</strong> inicio de sesión, si eliges esa opción, y Google Analytics, si aceptas la analítica
            </li>
            <li>
              <strong>Stripe:</strong> procesa los pagos bajo su propia política de privacidad
            </li>
            <li>
              <strong>Telegram:</strong> nos avisa de cada reseña nueva, con su valoración y comentario
            </li>
          </ul>
          <p className="my-2">
            Usamos una cookie técnica para mantener tu sesión y guardamos en tu navegador tu elección sobre la analítica y los temas completados. Las cookies de Google Analytics solo se instalan si aceptas. Para cambiar tu elección, borra los datos de este sitio en tu navegador y el aviso volverá a aparecer.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold mt-6 mb-3">5. Transferencias Internacionales</h2>
          <p>
            Algunos de estos proveedores tratan datos fuera del Espacio Económico Europeo, entre otros
            países en Estados Unidos. Puedes escribirnos para pedir información sobre las garantías que
            se aplican a esas transferencias.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold mt-6 mb-3">6. Tus Derechos</h2>
          <ul className="list-disc pl-5 space-y-2">
            <li><strong>Acceso:</strong> solicitar copia de tus datos</li>
            <li><strong>Rectificación:</strong> corregir datos inexactos</li>
            <li><strong>Supresión:</strong> solicitar eliminar datos («derecho al olvido»)</li>
            <li><strong>Portabilidad:</strong> recibir datos en formato portable</li>
            <li><strong>Limitación:</strong> pedir que restrinjamos el uso de tus datos</li>
            <li><strong>Oposición:</strong> rechazar el procesamiento de datos</li>
            <li><strong>Revocación de Consentimiento:</strong> retirar consentimiento en cualquier momento</li>
          </ul>
          <p className="mt-2">
            Contacta a: <a href="mailto:info@leoncarpe.com" className="text-[var(--color-accent)] underline">info@leoncarpe.com</a> para ejercerlos o para eliminar tu cuenta.
            También puedes reclamar ante la Agencia Española de Protección de Datos (
            <a href="https://www.aepd.es" className="text-[var(--color-accent)] underline">aepd.es</a>).
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold mt-6 mb-3">7. Duración de Almacenamiento</h2>
          <ul className="list-disc pl-5 space-y-2">
            <li>
              <strong>Cuenta, estudio y tests:</strong> mientras mantengas tu cuenta o hasta que pidas su eliminación
            </li>
            <li>
              <strong>Reseñas:</strong> hasta que pidas su retirada, indicando su texto y fecha para poder localizarla
            </li>
            <li>
              <strong>Donaciones:</strong> durante los plazos que exige la normativa fiscal y contable
            </li>
            <li>
              <strong>Analítica:</strong> según los plazos de conservación de Vercel y Google
            </li>
          </ul>
        </section>

        <section>
          <h2 className="text-xl font-semibold mt-6 mb-3">8. Seguridad</h2>
          <ul className="list-disc pl-5 space-y-2">
            <li>
              <strong>Transporte:</strong> conexión cifrada mediante HTTPS
            </li>
            <li>
              <strong>Contraseñas:</strong> almacenadas como hash
            </li>
            <li>
              <strong>Acceso:</strong> la administración está limitada a cuentas autorizadas
            </li>
          </ul>
        </section>

        <section>
          <h2 className="text-xl font-semibold mt-6 mb-3">9. Cambios a esta Política</h2>
          <p>
            Nos reservamos el derecho de actualizar esta política. Notificaremos cambios significativos
            mediante notificación clara en el sitio.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold mt-6 mb-3">10. Contacto</h2>
          <p>
            Para preguntas sobre privacidad:
            <br />
            Email: <a href="mailto:info@leoncarpe.com" className="text-[var(--color-accent)] underline">info@leoncarpe.com</a>
          </p>
        </section>

        <div className="bg-[var(--color-paper)] border border-[var(--color-rule)] p-4 rounded mt-8">
          <p className="text-xs text-[var(--color-accent)]">
            <strong>Aviso Legal:</strong> Esta política requiere revisión y firma de un abogado especializado
            en GDPR/CCPA antes del lanzamiento. No es un documento jurídicamente vinculante sin verificación legal.
          </p>
        </div>
      </div>
    </div>
  );
}
