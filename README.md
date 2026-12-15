# MEDIANEXT — MVP 0.1
Landing responsive, catálogo dinámico, formulario de interesados, contador real cuando se configura una fecha y administrador con CRM básico. Sin dependencias de ejecución ni servicios de pago.

## Instalación en Cloudflare (plan Free)
1. Instala Node.js LTS. Abre una terminal en esta carpeta.
2. `npx wrangler login`
3. `npx wrangler d1 create medianext` (copia el database_id real al archivo wrangler.jsonc, sustituyendo REEMPLAZAR_CON_ID_D1).
4. `npx wrangler d1 execute medianext --remote --file=schema.sql`
5. `npx wrangler secret put ADMIN_TOKEN` (genera una clave aleatoria larga, al menos 32 caracteres; no la guardes en el código).
6. `npx wrangler secret put RATE_SALT` (otra clave aleatoria independiente).
7. `npx wrangler deploy`
8. Abre la URL workers.dev y /admin.html. Desde Cloudflare Workers > Settings > Domains & Routes añade el dominio medianext.digital cuando esté en tu cuenta Cloudflare. No hay que cambiar DNS sin revisar otros servicios existentes.

## Desarrollo local
`npx wrangler d1 execute medianext --local --file=schema.sql` tras configurar el ID D1. Crea `.dev.vars` con ADMIN_TOKEN y RATE_SALT de prueba y ejecuta `npx wrangler dev`. No subas .dev.vars a Git.

## Antes de publicar
- Completar aviso de privacidad, definir responsable, retención y contacto. El formulario inicial es para mayores de edad (decisión conservadora provisional). Revisar campos y consentimiento según público.
- Los talleres de ejemplo se cargan como próximos/ocultos; precios, duración y fechas no son oficiales. Activar únicamente los confirmados.
- Las fotos son recortes de la maqueta generada previamente, de resolución limitada; reemplazar por originales de alta resolución antes del lanzamiento. No se muestran alianzas comerciales no confirmadas.
- Verificar el dominio y marca, comprobar flujos reales y configurar copias de seguridad. Añadir Cloudflare Turnstile antes de campañas masivas; el límite básico por IP y el honeypot no son suficientes ante ataques distribuidos. El token administrativo se mantiene en memoria, no en almacenamiento local; para producción se recomienda Cloudflare Access y MFA. No se incluye gestión de usuarios ni recuperación de clave.
- Los datos son contactos interesados, no matrículas pagadas. No hay pasarela, campus, clases, envío de correos ni certificados en esta versión. No se han publicado ni conectado servicios.
- D1 y Workers tienen cuotas gratuitas. Mantener el plan Free y revisar límites. El dominio, publicidad y servicios opcionales pueden generar costos.
