# Auditoría UX del tablero de mantenimiento

24 de diciembre de 2026. Útil para orientar la reunión, no para afirmar por sí solo qué unidades siguen detenidas hoy. Confirmar corte y vigencia antes de asignar recursos. Priorizar la revisión de rezagos y refacciones, la claridad del corte y el detalle móvil.

## Alcance y fuente
Prueba de lectura en Edge del tablero local: escritorio 1366x768 y 1440x900; móvil emulado 360x800, 390x844 y 393x852. No se probó teléfono físico. Fuente indicada: Excel modificado el 24/12/2026 a las 10:22:52, con 580 filas de 12 hojas. La guía aclara que cada fila con unidad/Eco cuenta, una unidad puede repetirse y los días son el valor guardado en Excel, no necesariamente calculado hoy.

## Recorridos y resultados
| Tarea | Equipo | Resultado |
|---|---|---|
| Resumen y estados | Escritorio | 580 registros, 494 unidades únicas; 145 reparación, 78 refacción y 117 rezagados. Los estados se pueden activar y desactivar. |
| Rezagos y refacciones | Escritorio | Playa: 62 de 117 rezagados; clic abre 62 filas. Bonfil: 33 de 78 refacciones; clic abre 33. Detalle muestra hoja/fila y Escape vuelve a la lista. |
| Comparar mes | Escritorio y 393x852 | Diciembre 2026: 121 ingresos frente a 8 en 2025 (+113); el punto abre 121 filas con año/mes. El gráfico usa fecha de entrada. |
| Filtrar y buscar | Escritorio | Ambos pendientes: 195 registros, 188 únicas; las barras suman 195. Búsqueda ficticia sin coincidencias muestra cero y mensaje; X devuelve 580. |
| Consultar detalle | 360x800 emulado | Segmento Playa abre 62 filas y al tocar una se abre detalle. En la tabla no aparecen días ni taller y no es evidente que la fila abra detalle. |

## Valoración (1 a 5)
Juicio exploratorio, no certificación: utilidad 4/5 (prioriza y permite llegar a filas); navegación 3/5 (detalle funciona, pero su entrada móvil es poco evidente); gráficos 3/5 (ranking y tendencia útiles, comparación temporal requiere contexto); diseño 4/5 (reacomodo sin solapamiento observado); móvil 3/5 (detalle funciona con información omitida). Precisión sin verificar independientemente frente al Excel; accesibilidad y rendimiento sin puntuar por falta de pruebas completas o mediciones.

## Hallazgos y tres mejoras prioritarias
No se observó un P0 en este recorrido. **1. P1 — corte y significado:** abrir resumen, lista y guía. Se ven 580 filas frente a 494 unidades y valores de días altos; la guía dice que los días vienen guardados y que las filas sin fecha entran en todos los períodos. Esperado: entender corte y unidad de medida junto al dato. Impacto: confundir histórico con situación actual. Propuesta: mostrar fecha de fuente, definición de días, filas frente a únicas y aviso de fechas ausentes junto a filtros. Esfuerzo M. Aceptación: un usuario distingue esos conceptos sin salir del tablero; no cambiar el cálculo sin validar con negocio.

**2. P2 — lista móvil:** a 360x800, abrir Rezagados y tocar Playa. La lista muestra 62 filas y la fila probada abre detalle, pero la tabla no muestra días ni taller y no señala claramente que la fila abre detalle. Esperado: priorizar y descubrir el detalle sin ensayo. Impacto: más pasos para evaluar antigüedad y ubicación. Propuesta: tarjeta compacta con días, taller y control «Ver detalle». Esfuerzo M. Aceptación: a 360–393 px esos campos y la acción son visibles sin desbordamiento; abrir y volver conserva filtros.

**3. P2 — comparación temporal (riesgo):** seleccionar diciembre 2026 en tendencia: 121 frente a 8 en 2025 (+113). Al 24/12 el mes está en curso; no se verificó si las ventanas son equivalentes. Esperado: saber si los períodos son parciales y su corte. Impacto: interpretar mal la variación. Propuesta: etiquetar intervalos y parcialidad; si negocio lo valida, ofrecer acumulados al mismo día de corte. Esfuerzo M. Aceptación: períodos explícitos y pruebas de mes parcial y sin año previo; no afirmar error de cálculo sin conciliación.

## Orden ideal de pantalla
Fuente y corte → filtros persistentes con aviso de fechas ausentes → KPIs de filas y unidades únicas → ranking de pendientes y rezagados → tendencia con intervalos → lista accionable con días y taller → detalle con hoja/fila y regreso → glosario y estado de carga.

## Pendiente y límites
Conciliar totales, estados y fechas con Excel y negocio; probar sin fecha, sin año previo, filtros combinados, recarga y errores. Quedan teclado, lector de pantalla, contraste, zoom al 200%, teléfono físico y medición de rendimiento, red y consola. No se probó cierre de sesión aislado. Esta revisión exploratoria no certifica precisión ni accesibilidad.