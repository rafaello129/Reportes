# Auditoría visual 02 — tablero de mantenimiento

## Veredicto
La pantalla comunica volumen y distribución, pero no prioriza con suficiente fuerza qué atender hoy.
El 580 domina; los rezagos, el taller crítico y la antigüedad requieren buscar debajo del primer pliegue.
El problema no es solo el tamaño: cuatro tarjetas compiten, mientras ejes y ayudas son pequeños.
El aviso de Excel mejora la interpretación, pero retrasa la acción en móvil y no confirma el corte operativo.
Primer cambio: llevar pendientes al primer plano sin confundir registros, unidades y vigencia.

## Alcance y primera impresión
Edge, tablero local, 24/12/2026. Exploración propia, no prueba con usuarios. Las cinco vistas fueron emuladas; no se probó teléfono físico.
A 1366×768 sin desplazar destacan las cifras, la línea y la dona; 580 domina. Se responde volumen y distribución, no el taller más rezagado: ranking bajo el pliegue. Las cuatro tarjetas compiten por igual.

## Vistas y zoom
1440×900: gráficos casi completos, ranking bajo pliegue. 1920×1080: asoma el ranking. A 390×844 y 360×800 hay dos columnas de KPI; a 360 el periodo se trunca.
El banner alto empuja gráficos y ranking en móvil. Con zoom del navegador 125% el lateral desplaza; a 200% colapsa y aumenta el recorrido vertical. No vi recorte horizontal en las zonas observadas.

## Medidas y escala
DevTools, CSS a 100%; no son píxeles físicos. Escala de Windows no medida. Las propuestas son objetivos, no mediciones.

| Elemento | Actual px | Propuesto px |
|---|---:|---:|
| H1 / H2 gráfico | 29.38 / 18 | 30 / 20 |
| Cifra / etiqueta KPI | 34 / 14 | 36 / 16 |
| Ayuda / eje | 12 / 11 | 14 / 13–14 |
| KPI botón | 250.16×153.2 | 220×120 mínimo |
| Select taller | 184×38.4 | 184×44 |
| SVG dona | 150×150 | 180×180 |
| SVG línea | 578×208 | 650×240 escritorio; 328×220 móvil |

El KPI usa Manrope; etiquetas Inter. Anillo visible ≈128 px estimados; SVG incluye márgenes, no es área de trazado. Auxiliar: contraste 5.21:1 medido, no certificación.

## Recorridos y lectura
Playa: rojo 62 abre 62 filas. Tras limpiar filtros y ordenar días descendente, el máximo observado fue 2051 en Bonfil, Otros; detalle abre y Escape vuelve. No implica detención vigente.
En 360 emulado la misma ruta requirió desplazarse; tarjetas muestran taller, días y «Ver detalle». El rojo representa rezagos. Ordenar y abrir detalle funcionó; no se probó tacto real.
Mes máximo: diciembre 2026, 121 frente a 8 en 2025 (+113). La interfaz advierte posible mes parcial y compara 1–31 diciembre de 2025. Pulsar el punto abre 121 filas; en móvil «Ver mes» también.
El aviso distingue 580 registros de 494 unidades distintas; 19 sin fecha válida se excluyen de gráficas mensuales. Estado por registro y días del Excel: corte operativo sin confirmar.
Teclado: Tab al SVG y flechas muestran valores; Enter en el SVG cerró el tooltip sin navegar. En «Máx 121 Dic», Enter abrió 121 filas. Falta probar lector de pantalla.
Playa fue el mayor rojo visible (62; Ruta 5, 38). Frente a AUDITORIA_UX_REPORTES, el recorrido móvil ya muestra taller, días y detalle; también aparece la cautela temporal. Vigencia aún sin verificar.

## Diagnóstico gráfico
Las cifras de 34 px funcionan; ejes de 11 y ayudas de 12 exigen acercarse. Lateral y aviso restan espacio. Separación y área de trazado no se midieron.
La línea muestra variación mensual; la dona, mezcla de estados. Barras ordenadas ayudan a comparar talleres. Sin corte vigente y con 19 fechas excluidas, no respaldan decisiones sobre actualidad.
Acompañar color con texto y cifras; hacer visibles los controles y el foco. Animación no evaluada: evitarla si no aporta y respetar movimiento reducido.

## Alternativas: esquemas aproximados en px CSS (ancho x alto)
```
A escritorio: evolución
[Cabecera 1120x64]
[Filtros 1120x48]
[Aviso 1120x64]
[4 KPI de 260x120]
[Línea 650x260 | Dona 400x260]
[Ranking 1120x300]

A móvil: evolución
[Cabecera 328x56]
[Filtros 328x96]
[Aviso 328x100]
[4 KPI, 2 columnas de 156x110]
[Línea 328x220]
[Dona 328x220]
[Ranking 328x300]

B escritorio: pendientes primero
[Cabecera 1120x64]
[Filtros 1120x48]
[Aviso 1120x64]
[Ranking 690x300 | Acción 414x300]
[4 KPI de 260x110]
[Línea 650x260 | Dona 400x260]

B móvil: pendientes primero
[Cabecera 328x56]
[Filtros 328x96]
[Aviso 328x72]
[Ranking 328x300]
[Acción 328x120]
[4 KPI, 2 columnas de 156x110]
[Línea y dona, 328x220 cada una]
```
A conserva el panorama, pero deja el ranking abajo. Recomiendo B: adelanta pendientes y detalle; tendencia y mezcla pasan bajo el pliegue. Son hipótesis por validar, no resultados medidos.

## Cinco mejoras priorizadas (impacto / esfuerzo)
Verificar cada cambio a 1366 y 360 px, al 100%.
1. Alto/medio – Resumen: ranking bajo pliegue. Adelantar pendientes y detalle; comprobar taller y apertura.
2. Alto/bajo – Resumen: aviso alto. Compactar sin ocultar corte ni exclusiones; comprobar advertencias y primer elemento visible.
3. Alto/bajo – Filtros: periodo truncado. Ancho completo en móvil y 44 px de alto; comprobar etiqueta y selección.
4. Medio/bajo – Gráficos: ejes de 11 px. Subir a 13–14 y adir valores y estados; verificar lectura y contraste de texto.
5. Medio/medio – Gráficos: clic ambiguo. Foco y control visibles; comprobar la misma lista con teclado y tacto.

## Conservar y validar
Conservar línea, dona y detalle; azul hielo y verde agua si contrastan. Pendiente: usuarios, teléfono real, lector, filas y espacios, y cotejo de Excel con la operación.
