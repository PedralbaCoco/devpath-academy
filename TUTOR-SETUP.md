# Tutor IA gratuito

1. En Google AI Studio crea una clave en un proyecto sin facturación habilitada. Comprueba que el modelo elegido tiene cuota gratuita en tu región. No habilites facturación.
2. En Cloudflare utiliza exclusivamente Workers Free. Crea un Worker y sustituye su código por `worker/index.js`, o despliega desde la carpeta worker con Wrangler (`npx wrangler deploy`). No contrates planes de pago.
3. En Settings > Variables and Secrets del Worker añade GEMINI_API_KEY como secreto, TUTOR_TOKEN como secreto aleatorio largo y GEMINI_MODEL como variable con el identificador de un modelo gratuito disponible. No guardes los valores en GitHub.
4. Tras revisar y publicar la rama en GitHub Pages, abre Tutor IA, introduce la URL HTTPS workers.dev y el token personal. La conexión y el historial permanecen en memoria durante la sesión. No compartas el token.
5. Prueba una consulta y una revisión de ejercicio. Si aparece 429, espera a que se restablezca la cuota. No hay fallback de pago. La gratuidad depende de mantener ambos servicios en sus planes gratuitos.

El código y las consultas se envían a Google; evita datos personales o confidenciales. El tutor requiere internet. El progreso original permanece local. El Worker exige token y restringe el origen a https://pedralbacoco.github.io. No se ha desplegado ni probado contra Gemini todavía.

## Actualización de seguridad
GitHub Pages y Cloudflare se despliegan por separado. Para actualizar el Worker, revisar worker/index.js y worker/wrangler.toml, usar Wrangler 4.36 o posterior desde worker/ y conservar las variables/secrets existentes. Los bindings AUTH_LIMIT y TUTOR_LIMIT aplican límites aproximados por ubicación. Confirmar su disponibilidad en Workers Free antes de desplegar; no activar un plan de pago. Si se usa solo el editor del panel sin bindings, funciona con un fallback por instancia, no equivalente al límite distribuido. Comprobar la consulta legítima y la respuesta 429 con pruebas controladas. La contraseña del tutor se mantiene en memoria de la página, ya no en localStorage. Después de recargar se debe introducir nuevamente. Si procede, rotar TUTOR_TOKEN desde Secrets; no escribirlo en el repositorio. Ver SECURITY.md.
