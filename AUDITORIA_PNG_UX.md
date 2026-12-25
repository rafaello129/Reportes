# Auditoría PNG y UX

Fecha: 24-12-2026. Comparación manual de los siete PNG de Propuestas-visuales con la aplicación local en Edge, emulando 1440 × 900 y 390 × 844 CSS px. Las capturas son recortes de la vista reducida para caber en pantalla, no imágenes a escala nativa. No se modificó código.

Alcance: la fuente precargada no se pudo verificar como ficticia. Los recorridos positivos usan esa sesión, no una fixture controlada; se omitieron IDs en capturas. Búsqueda ficticia: UX-TEST-INEXISTENTE. El rechazo de usuario y clave inventados se observó en la vista integrada, antes de la corrección a Edge; acceso válido ficticio en Edge quedó sin probar.

## Comparación con PNG
01 y 04 Resumen: se mantienen barras, panel y tarjetas; la barra lateral oscura sustituye navegación superior y el encabezado ocupa más altura. En móvil el menú está oculto y nombres largos se parten, aumentando desplazamiento. 02 y 05 Unidades: tabla y tarjetas legibles, pero ficha modal sustituye panel lateral; móvil omite el tipo visible en la propuesta y el buscador dice «unidad», no «unidad o falla». 06 Ficha: modal con estado, falla, observaciones y fuente en vez de página completa con volver e ilustración. 03 y 07 Talleres: cuadrícula alfabética de tarjetas en vez de ranking ordenado, selección, matriz y dona; se dificulta comparar prioridades.

## Pruebas y hallazgos
En 1440, Resumen > primer segmento rojo abre Unidades con 62 filtradas. Buscar UX-TEST-INEXISTENTE da cero resultados, pero el aviso sigue en 62 sin distinguir el total previo a la búsqueda. Impacto medio: parece contradictorio (captura 153715).

Con búsqueda borrada y filtro activo, ordenar Días ascendente (75, 83, 98...), ir a página 2 (13-24 de 62), abrir una fila y cerrar con Escape conserva página y orden. Pero Resumen > Unidades devuelve página 1 y orden descendente, aunque los filtros globales permanecen. Impacto alto: se pierde el punto de trabajo. Esta secuencia no tiene captura.

En 390, Resumen > segmento naranja de Bonfil abre 33 unidades; al elegir 2026 quedan 28. La ficha abre como modal y X vuelve a la lista. En 1440, una tarjeta de Talleres abre Unidades. Las cifras dependen de la sesión. Para volver entre vistas se usó el menú lateral, no atrás del navegador.

## Sin probar
Acceso válido en Edge y recorridos completos con una fixture ficticia controlada; búsqueda positiva por falla; atrás del navegador; paginación móvil y extremos; lector de pantalla, teclado completo, dispositivo físico y otros navegadores.

## Tres mejoras primero
1. Persistir búsqueda, orden, página y posición al regresar: evita perder el trabajo. 2. Separar total filtrado y coincidencias de búsqueda: elimina la contradicción aparente. 3. Recuperar ranking y desglose de Talleres adaptable a móvil: facilita comparar prioridades y acerca la jerarquía a los PNG.

## Capturas
![Resumen 1440](<capturas-auditoria-png-ux/Captura de pantalla 2026-12-24 153709.png>) ![Búsqueda 1440](<capturas-auditoria-png-ux/Captura de pantalla 2026-12-24 153715.png>) ![Resumen 390](<capturas-auditoria-png-ux/Captura de pantalla 2026-12-24 153739.png>) ![Talleres 390](<capturas-auditoria-png-ux/Captura de pantalla 2026-12-24 153746.png>)