import { randomBytes } from "node:crypto";
import { betterAuth } from "better-auth";
import { admin } from "better-auth/plugins/admin";
import { Pool } from "pg";

// Sin secreto en producción better-auth falla al iniciar (no hay valor por defecto).
// En desarrollo se genera uno aleatorio por proceso: las sesiones caducan al reiniciar.
const authSecret =
  process.env.BETTER_AUTH_SECRET ||
  (process.env.NODE_ENV === "production" ? undefined : randomBytes(32).toString("hex"));

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

const appUrl = process.env.BETTER_AUTH_URL || (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : 'http://localhost:3000');

export const auth = betterAuth({
  database: pool,
  emailAndPassword: {
    enabled: true,
  },
  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID as string,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,
    },
  },
  baseURL: appUrl,
  secret: authSecret,
  trustedOrigins: [
    'https://www.taioposicion.com',
    'https://taioposicion.com',
    'https://tai-ten-xi.vercel.app',
    'http://localhost:3000',
    ...(process.env.VERCEL_URL ? [`https://${process.env.VERCEL_URL}`] : []),
  ],
  advanced: {
    crossSubDomainCookies: {
      enabled: false,
    },
    useSecureCookies: process.env.NODE_ENV === 'production',
    defaultCookieAttributes: {
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
    },
  },
  plugins: [
    admin()
  ]
});

