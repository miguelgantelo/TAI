export default function PrivacyPage() {
  return (
    <div className="max-w-4xl mx-auto py-12 px-4">
      <h1 className="text-3xl font-bold mb-8">Política de Privacidad</h1>

      <div className="prose prose-sm max-w-none space-y-6 text-sm">
        <section>
          <h2 className="text-xl font-semibold mt-6 mb-3">1. Responsable del Tratamiento</h2>
          <p>
            [COMPLETAR: Nombre de la persona/entidad responsable]
            <br />
            [COMPLETAR: Domicilio completo]
            <br />
            [COMPLETAR: Email de contacto]
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold mt-6 mb-3">2. Información que Recopilamos</h2>
          <ul className="list-disc pl-5 space-y-2">
            <li>
              <strong>Datos de Navegación:</strong> mediante Vercel Analytics (con consentimiento previo)
            </li>
            <li>
              <strong>Reseñas:</strong> calificación y comentarios voluntarios sobre la plataforma
            </li>
            <li>
              <strong>Donaciones:</strong> procesadas por Stripe con consentimiento explícito
            </li>
            <li>
              <strong>Autenticación:</strong> nombre, email (si implementada)
            </li>
          </ul>
        </section>

        <section>
          <h2 className="text-xl font-semibold mt-6 mb-3">3. Base Legal del Tratamiento</h2>
          <ul className="list-disc pl-5 space-y-2">
            <li>
              <strong>Consentimiento (GDPR Art. 6.1.a):</strong> para Vercel Analytics y estadísticas
            </li>
            <li>
              <strong>Ejecución de Contrato (GDPR Art. 6.1.b):</strong> para procesar donaciones
            </li>
            <li>
              <strong>Interés Legítimo (GDPR Art. 6.1.f):</strong> mejorar la plataforma
            </li>
          </ul>
        </section>

        <section>
          <h2 className="text-xl font-semibold mt-6 mb-3">4. Trackers y Servicios de Terceros</h2>
          <ul className="list-disc pl-5 space-y-2">
            <li>
              <strong>Vercel Analytics:</strong> requiere consentimiento explícito antes de cargar
            </li>
            <li>
              <strong>Stripe:</strong> procesa pagos bajo su política de privacidad
            </li>
            <li>
              <strong>Groq API:</strong> procesa consultas de IA (consultar DPA/SCCs en Groq)
            </li>
          </ul>
        </section>

        <section>
          <h2 className="text-xl font-semibold mt-6 mb-3">5. Transferencias Internacionales (CCPA/GDPR)</h2>
          <p>
            Algunos datos se procesan en servidores fuera de la UE mediante:
          </p>
          <ul className="list-disc pl-5 space-y-2">
            <li>
              <strong>Standard Contractual Clauses (SCCs):</strong> para transferencias GDPR-compliant
            </li>
            <li>
              <strong>Mecanismos de Seguridad:</strong> cifrado en tránsito (HTTPS), control de acceso
            </li>
          </ul>
          <p className="text-xs text-gray-600 mt-2">
            [COMPLETAR: Verificar DPA con proveedores (Vercel, Stripe, Groq) antes del lanzamiento]
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold mt-6 mb-3">6. Derechos de los Usuarios (GDPR/CCPA)</h2>
          <ul className="list-disc pl-5 space-y-2">
            <li><strong>Acceso:</strong> solicitar copia de tus datos</li>
            <li><strong>Rectificación:</strong> corregir datos inexactos</li>
            <li><strong>Supresión:</strong> solicitar eliminar datos («derecho al olvido»)</li>
            <li><strong>Portabilidad:</strong> recibir datos en formato portable</li>
            <li><strong>Oposición:</strong> rechazar el procesamiento de datos</li>
            <li><strong>Revocación de Consentimiento:</strong> retirar consentimiento en cualquier momento</li>
          </ul>
          <p className="mt-2">
            Contacta a: [COMPLETAR: Email de contacto para ejercer derechos]
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold mt-6 mb-3">7. Duración de Almacenamiento</h2>
          <ul className="list-disc pl-5 space-y-2">
            <li><strong>Analytics:</strong> hasta 2 años (Vercel default)</li>
            <li><strong>Reseñas:</strong> indefinidamente (identificadores anónimos)</li>
            <li><strong>Donaciones:</strong> según obligaciones fiscales (7 años)</li>
          </ul>
        </section>

        <section>
          <h2 className="text-xl font-semibold mt-6 mb-3">8. Seguridad</h2>
          <p>
            Empleamos medidas técnicas y organizativas para proteger tus datos:
          </p>
          <ul className="list-disc pl-5 space-y-2">
            <li>Conexión HTTPS obligatoria</li>
            <li>Almacenamiento cifrado de datos sensibles</li>
            <li>Acceso limitado a personal autorizado</li>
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
            Email: [COMPLETAR]
            <br />
            Dirección: [COMPLETAR]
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
