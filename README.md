# DevPath Academy
Academia personal estática en español: 14 semanas de Java, SQL y backend con teoría, ejercicios, vídeos, cuestionarios, proyectos, editor, consola y tutor opcional.

## Uso gratuito
- GitHub Pages: publica desde `main` y la raíz del repositorio. No requiere servidor ni base de datos de pago.
- Para desarrollo: `python3 -m http.server 8765` y abre http://localhost:8765/ (abrir el HTML directamente limita workers y PWA).
- iPhone: abre la URL HTTPS en Safari → Compartir → Añadir a pantalla de inicio. Guarda una copia de progreso antes de actualizar y verifica tus datos después.
- El progreso y el código se conservan en el almacenamiento local con la clave histórica `devpath-v1`. Desde Progreso puedes exportar e importar. No hay sincronización automática ni se incluyen contraseñas o conversaciones del tutor en esa copia. La importación sustituye los datos y conserva el valor previo en `devpath-v1-before-import`; si no se puede guardar, no sustituye el progreso en memoria.
- El editor básico funciona sin red; activa CodeMirror solo si necesitas sus funciones avanzadas. La aplicación, teoría, cuestionarios y repaso programado funcionan offline tras instalar la caché y recargar. Los vídeos, Java/CheerpJ, SQLite/sql.js y el tutor pueden necesitar acceso a servicios externos; no se garantiza su disponibilidad offline ni su gratuidad futura.
- El tutor es opcional: consulta [TUTOR-SETUP.md](TUTOR-SETUP.md). No habilites facturación. No compartas secretos ni datos sensibles.

## Pruebas
`node --test tests/core.test.cjs` (Node 22 o superior, sin dependencias).
Prueba de navegación móvil automatizada: `npm install --no-save --package-lock=false playwright@1.58.2`, `npx playwright install chromium`, servidor local en puerto 8765 y `node tests/browser.cjs`. En CI también se prueba la navegación y persistencia online en WebKit; la recarga offline y la instalación requieren validación en Safari/iPhone real.

Consulta [ACTUALIZACION.md](ACTUALIZACION.md) para el alcance, limitaciones y lista de comprobaciones.
