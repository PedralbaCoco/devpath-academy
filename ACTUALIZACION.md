# Actualización integral — 16/12/2026

## Cambios
- Resaltado de sintaxis local en los ejemplos del manual, las soluciones orientativas y los bloques de código del tutor (con lenguaje reconocido). Funciona sin red tras activar la caché v3, conserva el código original y no añade bibliotecas ni peticiones externas. El editor básico mantiene su textarea; el editor avanzado CodeMirror sigue disponible.
- Compatibilidad con el formato devpath-v1 original y campos no reconocidos; validación previa a la importación y copia anterior. Un fallo de lectura protege los datos de las sobrescrituras; un fallo de escritura se muestra sin alertas repetidas.
- PWA versionada: precaché del HTML, scripts locales (incluidas URLs con versión), workers, icono y manifest; eliminación solo de cachés DevPath antiguas tras activar. No se fuerza la activación en mitad de una sesión. Tras cerrar todas las ventanas y abrir de nuevo, la versión nueva debe quedar activa.
- Menos peticiones y memoria: vídeos, CodeMirror y JVM bajo demanda, sin precargar automáticamente Java; límite de salida del programa y de sentencias SQL. Los workers se terminan al acabar o abandonar la sección.
- SQL: cancelación de pruebas anteriores al cambiar de reto, nueva evaluación o página; comparación real de resultados en dos conjuntos de datos. No se considera superado un resultado de error ni una modificación de datos.
- Aprendizaje: diagnóstico incluye los cuatro retos de Java además de SQL; cuestionarios con explicación tras un error y calendario local de repaso (0, 1, 3, 7, 14 días), sin utilizar IA. Los cuestionarios antiguos sin calendario se ofrecen para repasar.
- iPhone: entradas de al menos 16 px para reducir zoom al escribir, áreas seguras, controles de foco accesibles y alternativa al diálogo nativo para Java. Timeout y cancelación del tutor sin AbortSignal.any/timeout en el cliente, sin reintentos automáticos que gasten cuota. No se cambia el endpoint activo.
- La estructura de las 14 lecciones, IDs, código, retos, proyectos, vídeos, perfiles y funciones previas se conservan.

## Verificación
- Ejecutado localmente: 4 pruebas Node de regresión, análisis de sintaxis de scripts y comprobación de rutas precacheadas.
- Prueba de navegador móvil Chromium superada en GitHub Actions (ejecución 49882853593): navegación, conservación del progreso, aislamiento de retos SQL, recarga offline y ausencia de errores JS o peticiones de terceros automáticas. El entorno inicialmente falló al instalar Playwright en Ubuntu 26.04; corregido fijando Ubuntu 24.04. La prueba de navegación y persistencia online se extiende a WebKit en CI; la ejecución inicial con prueba offline no concluyó durante la ventana de comprobación. Por ello, la recarga offline de Safari/iPhone se mantiene como validación manual independiente. Consultar los resultados del último commit. Ninguna emulación equivale a certificar Safari/iPhone.
- Pruebas manuales pendientes en iPhone: instalación desde Safari, reapertura offline, teclado y rotación, cambio de tema, importación/exportación, diálogo Scanner, Java con datos de entrada y pruebas, SQL y editor avanzado, vídeos, tutor real con una clave ya configurada.
- La gratuidad se mantiene en la arquitectura: no hay backend nuevo, suscripción, facturación ni dependencia de pago. Los servicios externos existentes pueden cambiar cuotas, condiciones o compatibilidad; no se ha verificado un cargo o ejecutado una API real.
- Java sigue siendo beta y puede necesitar BrowserCode como respaldo. El motor ejecuta Java real, no simula resultados. El compilador y las bibliotecas externas no se incluyen en la caché offline. El progreso está sujeto al almacenamiento del navegador y puede perderse si el sistema lo elimina; conserva exportaciones periódicas.
- No se recibió una lista detallada de las mejoras «descritas» aparte de la solicitud general. Esta entrega aborda los problemas observables en el código y las prioridades explícitas, no presume haber cumplido una lista desconocida.

## Entrenamiento avanzado — 17/12/2026
- Nuevo banco local de 56 preguntas únicas (4 por semana, tres niveles); prácticas guiadas y simulacros técnicos de 14 preguntas con corrección final, historial y reanudación. Cuatro preguntas abiertas con criterios de autoevaluación. Los resultados son formativos, no certificación.
- Cuatro nuevos retos Java y cuatro SQL sin cambiar las claves ni los índices antiguos. Los evaluadores comprueban casos de entrada/salida o resultados SQL; no verifican que el código utilice una clase o estructura concreta.
- Tutor adaptativo: añade resumen de temas practicados, últimos aciertos y errores a las consultas enviadas voluntariamente. No hace llamadas automáticas ni cambia el servicio existente.
- Fusión de progreso entre dispositivos mediante archivos privados: unión de logros y campos no presentes, prioridad al borrador local en conflictos; resultados fechados más recientes, contadores máximos (no sumados para evitar duplicados, por lo que pueden infravalorar intentos independientes). Conserva el archivo importado y la copia anterior. No hay sincronización automática ni servidor nuevo.
- Caché v4 incluye el entrenamiento y los nuevos retos; mantiene la clave histórica devpath-v1.
- Validación local: 10 pruebas Node de núcleo y 18 casos de referencia Java 21 superados. Las pruebas de navegador y CI comprueban práctica, reanudación, aislamiento de borradores y combinación de exportaciones. Validación física en iPhone de esta versión nueva pendiente. No se han ejecutado servicios de terceros ni habilitado facturación.

## DevPath Academy 2.0 — diseño y herramientas de estudio
- Inicio renovado con siguiente lección, indicadores calculados a partir de datos reales y sesión diaria sugerida (estudio, práctica, tarjetas). Los contenidos y las 14 claves de lección se mantienen.
- Sección Estudio: búsqueda local en manual y ejemplos, referencia agrupada por contexto, favoritos, apuntes por semana exportables, 28 tarjetas con repaso espaciado (0/1/3/7/14/30 días) y calendario de actividad de 28 días. Las tarjetas reaprovechan el temario y preguntas existentes; no requieren IA. Las notas no se envían al tutor.
- Manual: índice, accesos a teoría/práctica/evaluación, guardado de favoritos, copiado de ejemplos, estilo nuevo y navegación móvil de seis secciones. El editor, consola, vídeos y retos originales permanecen. La lectura sigue en una sola página para evitar ocultar el editor en móviles antiguos.
- Las extensiones studyNotes, bookmarks y flashReview se validan y forman parte de la exportación existente. Al combinar dispositivos se conservan notas locales en conflicto, se unen favoritos y se mantiene el repaso más temprano. Una copia importada puede reactivar favoritos eliminados; no hay sincronización automática. La actividad registra días, no duración de estudio.
- Caché v6 incluye las dos nuevas fuentes locales; no se añaden CDN, servicios, permisos ni cuotas. No se toca el Worker ni la protección de main. Prueba física de Safari/iPhone aconsejada tras actualización.

## 2.0.1 — Barra inferior de iPhone
- Corrige la superposición observada en la aplicación instalada: la navegación móvil deja de usar posicionamiento fijo y se sitúa como hermana del área de contenido desplazable, en el flujo flex. Se conserva la barra lateral en escritorio y el respeto por la zona segura inferior.
- Nueva regresión geométrica: posición inferior y ausencia de superposición en 320, 375 y 440 px de ancho, orientación horizontal de 667 px y tutor. La prueba automatizada no reemplaza la comprobación en un iPhone físico.
- Caché v7. Los datos locales, claves, ejercicios, seguridad y configuración del tutor no cambian.

## 2.1 — Aprendizaje comprensivo
- Amplía los 57 capítulos originales de las 14 semanas con explicaciones desde los fundamentos, desglose de los ejemplos existentes, resultados esperados cuando procede, errores habituales y una pregunta de recuperación activa con respuesta razonada desplegable.
- Objetivos semanales, orientación de estudio, primer programa Java completo y presentación en bloques legibles. La explicación principal se divide en párrafos cortos. Se conservan el manual técnico anterior, los retos, las preguntas, los índices y la navegación.
- El buscador local también encuentra el contenido pedagógico ampliado. No se envían consultas nuevas a la IA ni se requieren servicios externos. La caché v8 incluye todo el temario.
- Pruebas de cobertura del contenido, navegación y comprensión desplegable; validación física en iPhone sigue siendo recomendable. El material de Spring, JPA, JUnit y Docker incluye fragmentos ilustrativos que requieren un proyecto y dependencias apropiadas para ejecutarlos; no se presentan como programas autónomos.
