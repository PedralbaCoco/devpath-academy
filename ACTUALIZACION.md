# Actualización integral — 16/12/2026

## Cambios
- Compatibilidad con el formato devpath-v1 original y campos no reconocidos; validación previa a la importación y copia anterior. Un fallo de lectura protege los datos de las sobrescrituras; un fallo de escritura se muestra sin alertas repetidas.
- PWA versionada: precaché del HTML, scripts locales (incluidas URLs con versión), workers, icono y manifest; eliminación solo de cachés DevPath antiguas tras activar. No se fuerza la activación en mitad de una sesión. Tras cerrar todas las ventanas y abrir de nuevo, la versión nueva debe quedar activa.
- Menos peticiones y memoria: vídeos, CodeMirror y JVM bajo demanda, sin precargar automáticamente Java; límite de salida del programa y de sentencias SQL. Los workers se terminan al acabar o abandonar la sección.
- SQL: cancelación de pruebas anteriores al cambiar de reto, nueva evaluación o página; comparación real de resultados en dos conjuntos de datos. No se considera superado un resultado de error ni una modificación de datos.
- Aprendizaje: diagnóstico incluye los cuatro retos de Java además de SQL; cuestionarios con explicación tras un error y calendario local de repaso (0, 1, 3, 7, 14 días), sin utilizar IA. Los cuestionarios antiguos sin calendario se ofrecen para repasar.
- iPhone: entradas de al menos 16 px para reducir zoom al escribir, áreas seguras, controles de foco accesibles y alternativa al diálogo nativo para Java. Timeout y cancelación del tutor sin AbortSignal.any/timeout en el cliente, sin reintentos automáticos que gasten cuota. No se cambia el endpoint activo.
- La estructura de las 14 lecciones, IDs, código, retos, proyectos, vídeos, perfiles y funciones previas se conservan.

## Verificación
- Ejecutado localmente: 4 pruebas Node de regresión, análisis de sintaxis de scripts y comprobación de rutas precacheadas.
- Prueba de navegador móvil Chromium superada en GitHub Actions (ejecución 49882853593): navegación, conservación del progreso, aislamiento de retos SQL, recarga offline y ausencia de errores JS o peticiones de terceros automáticas. El entorno inicialmente falló al instalar Playwright en Ubuntu 26.04; corregido fijando Ubuntu 24.04. La prueba se extiende a WebKit en CI; consultar los resultados del último commit. Ninguna emulación equivale a certificar Safari/iPhone.
- Pruebas manuales pendientes en iPhone: instalación desde Safari, reapertura offline, teclado y rotación, cambio de tema, importación/exportación, diálogo Scanner, Java con datos de entrada y pruebas, SQL y editor avanzado, vídeos, tutor real con una clave ya configurada.
- La gratuidad se mantiene en la arquitectura: no hay backend nuevo, suscripción, facturación ni dependencia de pago. Los servicios externos existentes pueden cambiar cuotas, condiciones o compatibilidad; no se ha verificado un cargo o ejecutado una API real.
- Java sigue siendo beta y puede necesitar BrowserCode como respaldo. El motor ejecuta Java real, no simula resultados. El compilador y las bibliotecas externas no se incluyen en la caché offline. El progreso está sujeto al almacenamiento del navegador y puede perderse si el sistema lo elimina; conserva exportaciones periódicas.
- No se recibió una lista detallada de las mejoras «descritas» aparte de la solicitud general. Esta entrega aborda los problemas observables en el código y las prioridades explícitas, no presume haber cumplido una lista desconocida.
