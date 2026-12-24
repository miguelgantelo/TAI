# Auditoría de seguridad — TAI Oposición

- **Fecha:** 2026-12-24
- **Repo:** `tai-app` · rama `main` · commit revisado `928b301`
- **Stack:** Next.js 16.3.4 (App Router, Vercel) · better-auth 1.7.x (+ admin) · Neon Postgres (`pg` y `@neondatabase/serverless`) · Stripe 23 · Telegram Bot API · GA4
- **Modo:** solo lectura. No se cambió código, datos, configuración ni despliegue.
- **Auditoría previa:** no existía `docs/SECURITY_AUDIT.md`. Este es el primer informe.

## 1. Riesgo global

**ALTO.** Hay un secreto de sesión con valor por defecto en el código, dependencias con CVE críticos por versión y varios endpoints públicos sin límite de uso. Ningún hallazgo permite hoy robar datos de usuarios sin una condición adicional, pero dos (SA-01 y SA-04) pueden llevar a suplantar cuentas si la configuración de producción no es la esperada.

### Los 5 problemas principales
1. **SA-01 (ALTA)** — `BETTER_AUTH_SECRET` cae a un valor hardcodeado si falta la variable. Con ese valor se pueden forjar sesiones.
2. **SA-02 (ALTA)** — `next` 16.3.4 y `better-auth` están en rangos con CVE críticos. Las funciones afectadas no se usan en el código, pero la versión debe subirse.
3. **SA-04 (MEDIA)** — El rol de administrador en la página de perfil se decide por email (`ADMIN_EMAIL`) y no hay verificación de email. Cualquiera puede registrarse con ese email antes que el admin.
4. **SA-03 (MEDIA)** — El temario, las preguntas y las respuestas correctas están en los bundles JS públicos. El login no protege ese contenido.
5. **SA-06 / SA-07 / SA-08 (MEDIA)** — Endpoints públicos o de usuario sin rate limit ni tamaño máximo (reseñas, checkout, historial de tests). Permiten spam, coste y DoS.

## 2. Inventario de puntos de entrada

| Entrada | Tipo | Autenticación | Autorización | Validación | Rate limit |
|---|---|---|---|---|---|
| `/api/auth/[...path]` | better-auth (login, registro, OAuth) | Propia de better-auth | — | Propia | No configurado en código (por verificar) |
| `/api/admin/stats` GET | API | Sesión | `role === 'admin'` | N/A (GET) | No |
| `/api/tests/failed` GET | API | Sesión | Filtra por `user.id` | N/A | No |
| `/api/tests/history` GET | API | Sesión | Filtra por `user.id` | N/A | No |
| `/api/tests/history` POST | API | Sesión | Escribe solo para `user.id` | **Ninguna** (tipos y tamaños) — SA-08 | No |
| `/api/reviews` GET | API | Ninguna (pública) | Pública | N/A | No |
| `/api/reviews` POST | API | **Ninguna** — SA-06 | — | Parcial (rating) — SA-12 | No |
| `/api/checkout` POST | API → Stripe | **Ninguna** | — | Mínimo (`amount ≥ 100`, sin tope) — SA-07 | No |
| `/api/webhook` POST | Webhook Stripe | Firma `stripe-signature` | — | Firma verificada | Stripe reintenta |
| `flashcards/actions.ts` (server actions) | Server action | Sesión | Por `user.id` | Mínima | No |
| `temario/actions.ts` (server actions) | Server action | Sesión | Por `user.id` | Mínima | No |
| `/perfil` | Página servidor | Sesión | Admin por `ADMIN_EMAIL` — SA-04 | — | — |
| `/admin` | Página servidor | Sesión | `role === 'admin'` (layout) | — | — |
| `src/proxy.ts` | Middleware de páginas | Sesión (fetch a `get-session`) | Redirige a `/login` | — | — |
| Páginas de contenido (`/temario`, `/examenes`, `/flashcards`, …) | Página cliente | Proxy (ver SA-05) | — | — | — |

Cron: no hay (`vercel.json` sin `crons`). Subidas de archivos: no hay. IA: no hay.

## 3. Hallazgos

Estado: **CONFIRMADO** = reproducido en código o en producción con GET. **PROBABLE** = código confirma la condición, falta una prueba (indicada).

### SA-01 · ALTA · Secreto de sesión con valor por defecto
- **CVSS 3.1 (estimado):** 8.8 · **CWE:** CWE-798, CWE-1188
- **Estado:** CONFIRMADO en código. PROBABLE en producción (falta ver `BETTER_AUTH_SECRET` en Vercel).
- **Archivo:** `src/lib/auth/server.ts:23`
  ```ts
  secret: process.env.BETTER_AUTH_SECRET || '<valor-redactado>',
  ```
- **Evidencia local:** `.env.local` no contiene `BETTER_AUTH_SECRET`, así que el entorno local usa el valor por defecto.
- **Explotación:** el valor está en el repo público o en el historial. Si producción tampoco define la variable, un atacante firma cookies de sesión con esa clave y se hace pasar por cualquier usuario, incluido el admin (`role` se lee de la sesión).
- **Impacto:** suplantación total de cuentas, incluido admin.
- **Corrección:** eliminar el fallback. Lanzar error al arrancar si falta la variable en producción.
  ```ts
  const secret = process.env.BETTER_AUTH_SECRET;
  if (!secret) throw new Error('BETTER_AUTH_SECRET no configurado');
  ```
  Rotar el secreto en producción aunque ya esté definido, por si el valor por defecto se usó alguna vez.
- **Test de regresión:** arrancar sin la variable debe fallar; con la variable, `auth.api.getSession` con cookie firmada con el valor antiguo debe devolver `null`.

### SA-02 · ALTA · Dependencias con CVE críticos y altos
- **CVSS:** según advisory · **CWE:** CWE-1395 (dependencias vulnerables)
- **Estado:** CONFIRMADO (`npm audit --omit=dev`): 2 críticos, 6 altos.
- **Críticos:**
  - `next` 16.3.4 dentro de 16.0.0–16.4.4 — GHSA-vcvr-r3jv-pc5j (RCE en `next/og` ImageResponse), GHSA-3w37-wq28-93x7 (`use cache` fuga de Draft Mode).
  - `better-auth` dentro de 0.4.12–1.7.15 — GHSA-r4xp-prcw-77qf (OAuth proxy), GHSA-44jh-23m7-hpcf (drizzle adapter).
- **Altos:** `es-toolkit` (GHSA-mc5p-3gj7-h877), `zod` <4.6.6 (GHSA-mrhx-c7xc-m3w5), `serialize-javascript` vía `@ducanh2912/next-pwa` (GHSA-5c6j-r48x-rmvq, dependencia de producción), `sharp` (CVE-2026-96889), `source-map-js`, `brace-expansion`.
- **Alcanzabilidad:** `next/og`, `use cache`, `oauthProxy` y `drizzle` no aparecen en `src/` ni en `next.config.ts` (grep sin resultados). Por eso la explotación hoy es improbable. Aun así la versión está en rango vulnerable.
- **Corrección:** `npm audit fix` o subir `next` y `better-auth` a la versión de corrección que indica `npm audit`. Probar build y login tras subir.
- **Test de regresión:** `npm audit --omit=dev` sin críticos ni altos en `next`/`better-auth`.

### SA-03 · MEDIA · Contenido y respuestas correctas en bundles públicos
- **CVSS (estimado):** 5.3 · **CWE:** CWE-200, CWE-284
- **Estado:** CONFIRMADO en build local (`.next/static`): el texto de `topics.json` aparece en 4 chunks cliente (p. ej. `app/page-2eda441885a5252f.js`, `app/flashcards/page-6f3cce88d87b331e.js`). El build de producción sale del mismo commit.
- **Archivos:** `src/app/temario/page.tsx:7`, `src/app/examenes/page.tsx:12-13`, `src/app/page.tsx:5` importan `topics.json` y `questions.json` en componentes cliente. `questions.json` incluye `correctAnswer`.
- **Explotación:** sin cuenta, se descarga el JS de la página y se extrae todo el temario y el banco de preguntas con su clave de respuestas. El proxy solo redirige la página HTML, no el bundle.
- **Impacto:** el "acceso con login" al contenido no existe. Afecta a la propuesta de valor y a la protección de la base de preguntas.
- **Corrección:** servir preguntas y temario desde API o server components con sesión, y no enviar `correctAnswer` al cliente hasta que el usuario responda. Si el contenido debe ser público, documentarlo como decisión.
- **Test de regresión:** buscar un texto de tema y el campo `correctAnswer` en los chunks de `/temario` y `/examenes` tras el cambio → 0 coincidencias.

### SA-04 · MEDIA · Admin por email sin verificación de email
- **CVSS (estimado):** 6.5 · **CWE:** CWE-287, CWE-640
- **Estado:** PROBABLE (falta confirmar si `ADMIN_EMAIL` está definida y el comportamiento de vinculación de cuentas en better-auth).
- **Archivos:**
  - `src/lib/auth/server.ts:13-15`: `emailAndPassword: { enabled: true }`, sin `requireEmailVerification`.
  - `src/app/perfil/page.tsx:19`: `const isAdmin = user.email === process.env.ADMIN_EMAIL;`
  - Mezcla con `role === 'admin'` en `api/admin/stats/route.ts:13` y `admin/layout.tsx:19`.
- **Explotación:** registrar la cuenta con el email del admin con contraseña, sin verificar email. Esa cuenta ve el panel de métricas de `/perfil`. Si el admin después entra con Google, better-auth puede vincular ambas cuentas por email.
- **Impacto:** acceso a métricas agregadas (usuarios y tests) y posible toma de la cuenta admin. La API `/api/admin/stats` usa `role` y no es explotable por esta vía.
- **Corrección:** `emailAndPassword: { enabled: true, requireEmailVerification: true }`. Usar solo `role === 'admin'` en `perfil`. Quitar `ADMIN_EMAIL` del flujo.
- **Test de regresión:** registro con email de admin sin verificar → sin acceso al panel; usuario con `role: 'user'` no ve el bloque admin en `/perfil`.

### SA-05 · MEDIA · Proxy de páginas fail-open
- **CVSS (estimado):** 5.3 · **CWE:** CWE-636
- **Estado:** CONFIRMADO en código; PROBABLE en explotación (requiere que la petición a `get-session` falle).
- **Archivo:** `src/proxy.ts:22-33`. Si el `fetch` lanza excepción, el `catch` solo hace `console.error` y continúa con `NextResponse.next()`.
- **Explotación:** si `get-session` falla (timeout, error de red, deploy en curso), cualquier usuario anónimo renderiza las páginas protegidas. Combinado con SA-03, el acceso ya es amplio.
- **Corrección:** en el `catch`, redirigir a `/login` (fail-closed).
- **Test de regresión:** simular `fetch` rechazado → la respuesta debe ser redirección a `/login`.

### SA-06 · MEDIA · `POST /api/reviews` sin autenticación, sin límite de tamaño ni rate limit
- **CVSS (estimado):** 5.3 · **CWE:** CWE-770, CWE-400
- **Estado:** CONFIRMADO en código. Sin prueba activa (ver §6).
- **Archivo:** `src/app/api/reviews/route.ts:9-11` (sin sesión, `comment` sin longitud máxima) y `:31-38` (cada reseña dispara un mensaje a Telegram).
- **Explotación:** bucle de POST → inserciones ilimitadas en `reviews` y un mensaje de Telegram por petición.
- **Impacto:** spam en el bot, crecimiento de la base de datos (coste en Neon) y ruido operativo.
- **Corrección:** límite de longitud de `comment` (p. ej. 1000), rate limit por IP en el edge de Vercel o con un almacén, y Turnstile si el abuso continúa.
- **Test de regresión:** 50 POST seguidos → respuestas 429 a partir del límite; `comment` de 5000 caracteres → 400.

### SA-07 · MEDIA · `POST /api/checkout` sin tope ni rate limit
- **CVSS (estimado):** 4.3 · **CWE:** CWE-20, CWE-770
- **Estado:** CONFIRMADO en código.
- **Archivo:** `src/app/api/checkout/route.ts:10` (`if (!amount || amount < 100)`) y `:25` (`unit_amount: amount`). Sin máximo, sin comprobación de tipo entero, sin rate limit.
- **Explotación:** crear sesiones de Stripe sin límite y con cualquier importe ≥1 €. Cada sesión consume cuota de la API de Stripe.
- **Impacto:** abuso de la cuenta de Stripe y ruido en el panel. El cliente paga lo que introduce, así que no hay pérdida directa para la empresa.
- **Corrección:** tope máximo (p. ej. 500 €), `Number.isInteger`, lista de importes permitidos y rate limit por IP.
- **Test de regresión:** `amount: 1e9` → 400; `amount: "100"` → 400; 100 peticiones seguidas → 429.

### SA-08 · MEDIA · `POST /api/tests/history` sin validación de entrada
- **CVSS (estimado):** 5.3 · **CWE:** CWE-20, CWE-400
- **Estado:** CONFIRMADO en código.
- **Archivo:** `src/app/api/tests/history/route.ts:17` (todo el body sin validar) y `:28-37` (bucle `for` con una consulta SQL por `failedIds`, sin límite).
- **Explotación:** `failedIds` con decenas de miles de elementos → miles de consultas secuenciales por petición. Es lento y consume la cuota de Neon.
- **Lo que sí está bien:** las consultas usan plantillas etiquetadas (parámetros), no hay inyección SQL.
- **Corrección:** esquema (zod) para `mode`, `scorePercent`, `netScore`, `totalQuestions`, `failedIds` y `correctIds`. Máximo de elementos (p. ej. 200) y una sola consulta con `unnest` o `INSERT ... SELECT`.
- **Test de regresión:** `failedIds` de 1000 elementos → 400; tipos incorrectos → 400.

### SA-09 · MEDIA · TLS a la base de datos sin verificar certificado
- **CVSS (estimado):** 5.9 · **CWE:** CWE-295
- **Estado:** PROBABLE (la condición está en código; requiere posición de red para explotar).
- **Archivo:** `src/app/api/reviews/route.ts:6`: `ssl: { rejectUnauthorized: false }`.
- **Explotación:** un MITM en la ruta hacia Neon puede interceptar credenciales de la base de datos.
- **Corrección:** `ssl: true` (o `{ rejectUnauthorized: true }`) y reutilizar `src/lib/db.ts` o la instancia de `auth` en lugar de un `Pool` nuevo.
- **Test de regresión:** conexión con certificado inválido → error de conexión.

### SA-10 · MEDIA · Cabeceras de seguridad ausentes en producción
- **CVSS (estimado):** 4.3 · **CWE:** CWE-693, CWE-1021
- **Estado:** CONFIRMADO (GET a `https://taioposicion.com/login`).
- **Resultado:** solo `strict-transport-security: max-age=63072000`. Faltan:
  - `Content-Security-Policy` (sin CSP, cualquier XSS tiene vía libre)
  - `X-Frame-Options` / `frame-ancestors` (clickjacking sobre `/donate` o `/login`)
  - `X-Content-Type-Options: nosniff`
  - `Referrer-Policy`
  - `Permissions-Policy`
- **Archivo:** `next.config.ts` no define `headers()`.
- **Corrección:** `headers()` en `next.config.ts` con las cabeceras anteriores. CSP con nonce o hash; probar `/login` y GA4 después.
- **Test de regresión:** `curl -sI https://taioposicion.com/login` debe incluir las cinco cabeceras.

### SA-11 · BAJA · Errores verbosos al cliente
- **CWE:** CWE-209
- **Estado:** CONFIRMADO en código.
- **Archivos:** `src/app/api/checkout/route.ts:39` (`{ error: error.message }`), `src/app/api/reviews/route.ts:44` y `:59` (`error.message` en 500).
- **Explotación:** los mensajes de Stripe o de Postgres salen al cliente y revelan detalles internos.
- **Corrección:** mensaje genérico al cliente, log detallado en servidor.
- **Test de regresión:** forzar un error de BD → respuesta sin texto de `pg`.

### SA-12 · BAJA · Validación de `rating` débil en reseñas
- **CWE:** CWE-20
- **Estado:** PROBABLE (falta prueba activa).
- **Archivo:** `src/app/api/reviews/route.ts:13`: `if (!rating || rating < 1 || rating > 5)`. Un string como `"abc"` no es `< 1` ni `> 5`, así que pasa y llega a la base de datos (→ 500, ver SA-11).
- **Corrección:** `Number.isInteger(rating) && rating >= 1 && rating <= 5`.
- **Test de regresión:** `rating: "abc"` → 400.

### SA-13 · BAJA · PII en logs y sin borrado de datos de usuario
- **CWE:** CWE-532, CWE-359
- **Estado:** CONFIRMADO (ausencia de borrado: grep de `deleteUser`/`delete-account` en `src/` sin resultados).
- **Archivos:** `src/app/api/reviews/route.ts:26` (`console.log('New review:', review)` incluye el comentario).
- **Impacto:** datos personales en logs de Vercel. No hay forma de que un usuario borre su cuenta o sus datos (RGPD art. 17).
- **Corrección:** quitar el log del contenido; añadir borrado de cuenta (better-auth `deleteUser` o endpoint propio que borre `test_history`, `failed_questions`, `topic_progress`, `flashcard_progress`).
- **Test de regresión:** borrar cuenta → 0 filas del usuario en todas las tablas.

### SA-14 · BAJA · Webhook de Stripe sin idempotencia ni registro
- **CWE:** CWE-294
- **Estado:** CONFIRMADO. Firma verificada en `src/app/api/webhook/route.ts:18` (correcto). Sin efecto de negocio hoy: `:29` y `:35` son `TODO`.
- **Riesgo:** cuando se guarden donaciones, Stripe reintenta eventos y puede duplicar registros.
- **Corrección:** tabla de eventos procesados con `event.id` único antes de cualquier escritura.
- **Test de regresión:** enviar el mismo evento dos veces → un solo registro.

### SA-15 · BAJA · CI sin permisos explícitos
- **CWE:** CWE-250
- **Estado:** CONFIRMADO en `.github/workflows/deploy.yml` (sin bloque `permissions:`; trigger `pull_request`). El workflow actual no usa secretos.
- **Corrección:** `permissions: contents: read` a nivel de workflow.
- **Test de regresión:** revisar el YAML: `permissions:` presente.

### Sin verificar (SA-16)
- Rate limit de `/api/auth/*` (login y contraseña) en producción: better-auth puede tener límites por defecto; no comprobado en código ni en producción.
- Política de contraseña mínima y recuperación de contraseña: no hay `sendResetPassword` configurado; la recuperación no existe en código.
- Rol por defecto de nuevos usuarios en la tabla `user`: no se pudo consultar la base de datos (ver §6).
- Configuración de Google OAuth en Google Cloud (URIs de redirección, pantalla de consentimiento).
- Webhook endpoint configurado en el panel de Stripe (URL y eventos).

## 4. Controles OK (verificados)

- `/api/admin/stats`, `/api/tests/history` (GET y POST) y `/api/tests/failed` devuelven 401 sin sesión (GET en producción: 401 en stats y history).
- `/api/tests/failed` y `/api/tests/history` filtran siempre por `session.user.id`: no hay IDOR en lectura ni escritura.
- Webhook de Stripe verifica firma antes de procesar.
- Ninguna ruta cliente importa secretos de servidor (grep de `DATABASE_URL`, `STRIPE_SECRET_KEY`, `TELEGRAM_BOT_TOKEN`, `BETTER_AUTH_SECRET`, `GOOGLE_CLIENT_SECRET` en componentes `'use client'`: sin resultados).
- Consultas SQL parametrizadas (`sql\`...\`` y `$1`): no se encontró inyección SQL.
- Sin claves hardcodeadas en `src/` (grep de patrones de Stripe, Google, GitHub y Telegram: sin resultados).
- `.env*` está en `.gitignore`. No hay archivos de secretos en el historial de git (`git log --all --name-only`).
- Source maps no públicos: los `.map` de los chunks devuelven 403 en producción.
- Cookies de sesión: `secure` en producción, `sameSite: lax`, httpOnly (valor por defecto de better-auth).
- Redirección `www` → apex con 308; HSTS presente.
- Sin open redirect: `callbackURL` fijo a `/` en `login/page.tsx`.

## 5. Controles ISO 27001 / ISO 5055

| Control ISO 27001:2022 | Hallazgos relacionados |
|---|---|
| A.5.15 Control de acceso | SA-03, SA-04, SA-05 |
| A.5.17 Información de autenticación | SA-01, SA-16 |
| A.5.23 Seguridad en servicios cloud | SA-10 |
| A.8.2 Derechos de acceso privilegiado | SA-04 |
| A.8.5 Autenticación segura | SA-01, SA-04, SA-16 |
| A.8.8 Gestión de vulnerabilidades técnicas | SA-02 |
| A.8.9 Gestión de configuración | SA-10, SA-15 |
| A.8.11 Enmascaramiento de datos | SA-11 |
| A.8.12 Prevención de fugas de datos | SA-03, SA-11, SA-13 |
| A.8.15 Registro | SA-13 |
| A.8.24 Uso de criptografía (TLS) | SA-09 |
| A.8.26 Requisitos de seguridad de aplicaciones | SA-06, SA-07, SA-08 |
| A.8.28 Codificación segura | SA-01, SA-06, SA-08, SA-12 |

ISO 5055 (debilidades de código): CWE-798 (SA-01), CWE-20 (SA-07, SA-08, SA-12), CWE-400/770 (SA-06, SA-08), CWE-209 (SA-11), CWE-295 (SA-09), CWE-636 (SA-05), CWE-284 (SA-03), CWE-287 (SA-04), CWE-1395 (SA-02).

## 6. Cobertura

**Revisado:**
- Todas las rutas de `src/app` (API, páginas, server actions), `src/proxy.ts`, `src/lib/auth/server.ts`, `src/lib/db.ts`, `next.config.ts`, `vercel.json`, `.github/workflows/`.
- `npm audit --omit=dev` (ejecutado).
- Grep de secretos, cliente vs servidor, logs, rate limit, borrado de datos.
- Producción, solo GET: cabeceras de `/login` y `/api/reviews`, respuestas anónimas de `/api/admin/stats`, `/api/tests/history`, `/api/webhook`, `/admin`, `/perfil`, `/temario`, mapas de código fuente de los chunks de `/login`, redirección de `www`.

**No revisado y por qué:**
- **Pruebas activas en local (anónimo, rol inferior, otro usuario):** NO ejecutadas. `.env.local` apunta a `ep-blue-frost-aemrsx8m-pooler.c-2.us-east-2.aws.neon.tech` (Neon). No tengo confirmación de que sea una base de datos de pruebas y no la de producción. Según las reglas, no se hacen pruebas activas si no se puede confirmar. Hace falta una base de datos de desarrollo separada.
- **Variables de entorno de producción en Vercel:** no visibles. Afecta a SA-01, SA-04.
- **Base de datos real:** esquema, roles de Postgres, RLS (no usado), rol por defecto de usuarios, permisos del rol de la app. Sin acceso a la BD.
- **Configuración de better-auth en producción:** rate limit y verificación de email efectivos.
- **Paneles externos:** Google Cloud (OAuth), Stripe (webhook endpoint, radar), Telegram, GA4.
- **Herramientas no instaladas:** `semgrep`, `gitleaks`, `trivy` no están en el sistema; no se instalaron (según la instrucción). Escaneo de contenido del historial git: no hecho (solo nombres de archivo).
- **Denial of service y pruebas de carga:** fuera de alcance, no ejecutadas.
- **Cloudflare / CDN / WAF:** no hay WAF delante de Vercel; no evaluado.

## 7. Plan

**Inmediato (24 h)**
- SA-01: confirmar `BETTER_AUTH_SECRET` en Vercel. Si no existe, definirlo, rotar sesiones y quitar el fallback del código.
- SA-02: subir `next` y `better-auth` a versiones sin CVE críticos; build y login después.

**7 días**
- SA-05: proxy fail-closed.
- SA-04: `requireEmailVerification` y admin solo por `role`.
- SA-06, SA-07, SA-08: límite de tamaño, validación con zod, rate limit.
- SA-09: TLS con verificación.
- SA-10: cabeceras de seguridad, con CSP probada en `/login` y GA4.
- SA-12: validación de `rating`.

**30 días**
- SA-03: decidir si temario y preguntas son públicos. Si no, mover datos al servidor y quitar `correctAnswer` del cliente.
- SA-11, SA-13: errores genéricos, quitar PII de logs, borrado de cuenta.
- SA-14: idempotencia del webhook cuando se guarden donaciones.
- SA-15: permisos mínimos en CI.
- SA-16: verificar en producción rate limit, reset de contraseña y rol por defecto; configurar reset si se quiere.

## 8. Resumen de hallazgos

| Severidad | Número | IDs |
|---|---|---|
| Crítica | 0 | — |
| Alta | 2 | SA-01, SA-02 |
| Media | 8 | SA-03, SA-04, SA-05, SA-06, SA-07, SA-08, SA-09, SA-10 |
| Baja | 5 | SA-11, SA-12, SA-13, SA-14, SA-15 |
| Sin verificar | 1 bloque | SA-16 |

## 9. Estado de correcciones (2026-12-24)

| ID | Estado | Cambio |
|---|---|---|
| SA-01 | Corregido en código | Sin valor por defecto. Producción falla al iniciar si falta `BETTER_AUTH_SECRET`. Desarrollo usa secreto aleatorio. **Pendiente: confirmar en Vercel que la variable existe y rotar sesiones.** |
| SA-02 | Corregido (parcial) | `next` 16.5.3, `better-auth` 1.7.32. Críticos: 0. Altos restantes: `serialize-javascript` vía `@ducanh2912/next-pwa` (requiere cambio mayor del plugin, pendiente). |
| SA-03 | Pendiente | Decisión de producto: temario y preguntas públicos o privados. |
| SA-04 | Corregido parcial | Admin solo por `role`, sin `ADMIN_EMAIL`. **Pendiente: verificación de email** (requiere proveedor de correo). |
| SA-05 | Corregido | Proxy fail-closed: error → redirección a `/login`. |
| SA-06 | Parcial | Longitud máxima de comentario (1000). Pendiente: rate limit. |
| SA-07 | Parcial | Importe entero entre 1 € y 500 €. Pendiente: rate limit. |
| SA-08 | Pendiente | Validación de `failedIds`. |
| SA-09 | Corregido | `rejectUnauthorized: true` en reseñas. |
| SA-10 | Corregido (CSP en Report-Only) | Cabeceras X-Frame-Options, nosniff, Referrer-Policy, Permissions-Policy, CSP Report-Only. Pasar a CSP enforce tras comprobar login, GA4 y Stripe en navegador. |
| SA-11 | Corregido | Errores genéricos en checkout y reseñas. |
| SA-12 | Corregido | `rating` entero 1–5. |
| SA-13 | Parcial | Quitado log del contenido de reseñas. Pendiente: borrado de cuenta. |
| SA-14 | Pendiente | Idempotencia del webhook (al guardar donaciones). |
| SA-15 | Corregido | `permissions: contents: read` en CI. |

**Verificación:** build OK con y sin `.env.local`. Local: cabeceras presentes en `/login`; reseñas y checkout rechazan entradas inválidas antes de tocar BD o Stripe. No hay suite de tests en el proyecto; no se han añadido tests de regresión.
