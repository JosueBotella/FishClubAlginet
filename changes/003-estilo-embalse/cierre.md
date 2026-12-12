# Comprobación técnica del cambio 003 · 12 de diciembre de 2026

**Estado** — Implementado en rama y pendiente de aceptación. No se ha integrado ni promovido a especificación vigente.

## Referencia y alcance

- Intención aprobada sobre la maqueta de `f0997cb`. Árbol Git verificado de `fishclubalginet-frontend/src` en la rama de revisión, `df3479802dbb45475436e5f70024e32ca78215d1`.
- Antigravity consultó las copias de referencia de la guía SDD, la línea base, el cambio de usabilidad móvil, las decisiones de arquitectura y las páginas del libro indicadas en la propuesta. Esos documentos de referencia se consultaron desde la rama documental. No se distribuye el PDF.
- Se contrastaron propuesta, delta, plan, tareas y maqueta con las rutas, el tema Mantine, el acceso, la navegación, las páginas Home y Profile, los clientes de API, los tipos y las pruebas mencionadas en el delta. Se comprobaron también el contrato de perfil del backend y el flujo de inscripciones del socio.

## Resultados

| Comprobación | Resultado |
|---|---|
| Antes del cambio | 55 pruebas superadas. La compilación fallaba con nueve errores de TypeScript. |
| Corrección previa `37ab0ce` | Se corrigieron los tipos de acceso y perfil, la consulta de liga activa y la lectura de la inscripción. Se ajustaron los datos simulados sin retirar aserciones. La prueba nueva de inscripción duplicada falló antes de corregir y pasó después. |
| `npm test -- --run` | 15 archivos y 91 pruebas superadas. También se verificó el reintento tras fallar la consulta de inscripciones. |
| `npm run build` | TypeScript y Vite completados. Aviso de paquete JavaScript superior a 500 kB. |
| Chromium con API simulada | Acceso y dos portadas en 320, 360, 390, 412, 844 y 1366 px, sin desbordamiento de página. Comprobación adicional con tamaño de fuente raíz al 200 % en 390 y 1366 px. |
| `npm run lint` | No ejecutable desde la línea base por faltar la configuración de ESLint 9. |
| `git diff --check` | Sin errores de formato. |

## Pendiente antes de aceptar

Revisión de los tres criterios indicados en el [delta](deltas.md), comprobaciones V2 a V5 de [tareas](tareas.md), especialmente dispositivos reales, lector humano y recorrido con datos del club. Los cambios de estilo heredados por otras vistas no equivalen a haber revisado todas sus pantallas. No se han cambiado permisos, endpoints ni reglas de puntuación.
