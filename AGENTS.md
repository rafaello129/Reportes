# Reportes · React y NestJS

El agente principal programa, integra y verifica. Trabaja en español. Antes de editar, revisa el estado de Git y localiza los archivos afectados. Conserva cambios ajenos. Si aún faltan las aplicaciones, indica qué existe y crea únicamente lo solicitado. Usa los scripts, gestor de paquetes y convenciones que encuentre el proyecto.

## Delegación selectiva

Resuelve directamente tareas acotadas. Delega cuando evite una exploración extensa o aporte una comprobación independiente. Usa un agente por tarea y hasta dos simultáneos si los trabajos son independientes. Los subagentes no delegan.

- Usa `investigador` para rastrear dependencias y contratos desconocidos entre React y NestJS.
- Usa `tester` para pruebas rutinarias aisladas y `documentador` para registrar cambios ya verificados.
- Reserva `arquitecto` para decisiones estructurales complejas y `auditor` para revisiones solicitadas o cambios con alto riesgo de regresión. Evita duplicar revisiones.

Entrega objetivo, alcance y hallazgos previos. Pide rutas, evidencia y dudas concretas. Reutiliza resultados, evita lecturas repetidas y resume registros extensos. Un solo responsable edita cada archivo. Si falta un modelo o perfil, continúa con el principal e indica qué quedó sin verificar. No afirmes que se ejecutó un agente sin evidencia.

## Implementación y pruebas

- En React contempla carga, error, datos vacíos y accesibilidad. Comprueba los filtros y la presentación de resultados cuando corresponda.
- En NestJS valida las entradas y aplica los permisos en el servidor. Comprueba que respuestas, tipos y errores coincidan con lo que consume React.
- Si hay exportaciones, comprueba que respeten permisos y filtros de la consulta. Usa datos ficticios en las pruebas y evita registrar información privada o credenciales.
- Ejecuta verificaciones enfocadas según el cambio. Distingue pruebas realizadas, fallos y pendientes.

## Configuración local

Abre la raíz como proyecto de confianza y crea una sesión nueva. [config.toml](.codex/config.toml) propone Sol 6.2 Medium y Luna High para delegaciones. Mantén la velocidad Standard en el cliente. Para comprobar la delegación, pide al investigador que enumere los perfiles disponibles sin editar y revisa su actividad.
