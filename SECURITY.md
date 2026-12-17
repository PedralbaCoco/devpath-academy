# Seguridad de DevPath Academy
Actualización de diciembre de 2026. La plataforma sigue siendo estática, gratuita y sin cuentas de alumnos.

## Medidas aplicadas
- Esquema de progreso: se validan tipos de campos conocidos, contadores, respuestas, claves peligrosas en todos los niveles y complejidad. Las extensiones válidas desconocidas se conservan. Si hay corrupción, el original no se sobreescribe; Exportar progreso descarga el original para recuperarlo. Se mantiene la copia previa a la importación.
- Los contadores se normalizan también al mostrarlos. HTML dinámico no interpreta valores de progreso como código.
- CSP de HTML con orígenes permitidos explícitos, sin scripts inline, eval ni manejadores ejecutables en atributos; actions.js despacha únicamente acciones permitidas. Las hojas de estilo inline permanecen por compatibilidad con el editor. No bloquear estilos ni dependencias sin validar.
- La contraseña del tutor se migra una sola vez a memoria y se elimina del almacenamiento persistente. Tras recargar o cerrar, se vuelve a introducir. No se toca el historial ni el progreso. No usar credenciales reales en ejercicios.
- El laboratorio externo usa sandbox (scripts, mismo origen externo, formularios, descargas; no navegación superior). Java y SQL limitan entradas y salida; mantienen cancelación y tiempo límite. No son cajas de aislamiento para ejecutar código de desconocidos.
- El Worker limita flujo de bytes antes de analizar JSON, valida estructura y contenido, limita respuesta, evita redirecciones al proveedor y no devuelve errores internos. Usa dos bindings nativos de rate limiting (20 solicitudes de autenticación/min/IP y 12 peticiones válidas/min por ubicación). El fallback en memoria es aproximado por instancia; no es una cuota global. La política CORS no reemplaza autenticación.
- CI con permisos mínimos, acciones fijadas por SHA, checkout sin credenciales persistentes y sin contenedor mutable. Pruebas de seguridad con Gemini simulado y comprobaciones de Chromium/WebKit.
- Caché v5 mantiene recursos de una misma versión; para aplicar una corrección, cerrar todas las ventanas de la app y volver a abrir. No borrarla ni limpiar datos del sitio.

## Despliegue del Worker (independiente de GitHub Pages)
Seguir TUTOR-SETUP.md. El código publicado en GitHub no actualiza automáticamente Cloudflare. Usar Wrangler >=4.36 desde worker/ para activar bindings, comprobar que el panel permite los límites en el plan gratuito y no habilitar facturación. Validar 401/429 y una consulta legítima. Si hay una sospecha de exposición del token, rotarlo en Secrets y usar el nuevo en el navegador; nunca introducirlo en GitHub. No registrar el cuerpo de peticiones ni secretos.

## Pendiente operativo y riesgos residuales
- Activar protección de main con PR y comprobaciones obligatorias en GitHub, 2FA, y alertas gratuitas de seguridad disponibles; no hay permisos de administración desde el conector.
- GitHub Pages no ofrece control arbitrario de cabeceras del servidor; la CSP por meta no admite frame-ancestors ni Report-Only. Verificar HTTPS, HSTS y protección contra framing en el alojamiento real. No afirmar que estén activos sin inspección.
- Dependencias de terceros (ESM, YouTube y herramientas Java/SQL); las versiones se mantienen fijadas cuando el proveedor lo permite, pero no se certifica su integridad transitiva. El JS de proveedores permitido tiene privilegios; usar solo cuando sea necesario. Un origen propio separado sería necesario para aislar otros sitios Pages del mismo usuario. No migrar dominio y perder almacenamiento local sin exportación/importación deliberada.
- El Worker es una defensa adicional, no garantía de cuota global ni inmunidad a DDoS. Mantener Gemini sin facturación y revisar cuota real. El programa de aprendizaje no certifica resultados y el progreso sigue editable por el usuario.
- Las pruebas automáticas de WebKit no sustituyen un iPhone físico; probar el editor avanzado, vídeos, Java real, SQL y tutor tras despliegue. Antes de probar en producción exportar el progreso.
