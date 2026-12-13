# Comprobación técnica del cambio 003 · 12 de diciembre de 2026

**Estado** — Implementado en rama (`codex/estilo-embalse`, PR #36) y pendiente de aceptación humana (ratificación de la construcción). No se ha integrado ni promovido a `specs/`.

## Referencia y alcance

- Intención aprobada por Josué sobre la maqueta de `f0997cb` y ampliada a todas las pantallas interiores en [interiores.md](interiores.md) (`NFR-008.4`..`NFR-008.12`).
- Documentación de referencia consultada desde `docs/sdd-baseline-specifications`: `docs/relevo.md`, `docs/constitucion.md`, `docs/arquitectura.md`, `docs/glosario.md`, `docs/guia-de-pruebas.md`, `docs/definicion-de-listo.md`, `tests/dientes.yaml`, `changes/001-usabilidad-movil/deltas.md`, `cases/NFR-007-usabilidad-movil.md` y la skill `.agents/skills/sdd-especificaciones/SKILL.md`.
- Se contrastaron propuesta, deltas (`deltas.md` + `interiores.md`), plan, tareas, casos (`cases/NFR-008-estilo-embalse.md`) y maqueta frente a todas las páginas, componentes compartidos, modales, tema Mantine, hojas CSS (`embalse.css`, `interiores.css`) y pruebas de `fishclubalginet-frontend/src/`.

## Resultados verificados

| Comprobación | Tipo | Resultado |
|---|---|---|
| Antes del cambio (`c6bf688`) | Unitarias / compilación | 55 pruebas superadas; compilación fallaba con 9 errores TS. |
| Corrección previa (`37ab0ce`) | Unitarias | Alineados tipos de acceso y perfil, lectura de liga activa e inscripción; añadida prueba de inscripción duplicada. |
| Primera entrega Embalse (`6903f77`) | Unitarias + Chromium simulado | 15 archivos / 91 pruebas; auditoría independiente posterior en 11 rutas × 9 viewports exactos detectó 45 desbordamientos en pantallas interiores, `ActionIcon` de 44 px, `PasswordInput` `innerInput` de 46 px, enlace de clasificación de 26 px, 29 botones sin `aria-label` y 12 usos de `!important`. |
| `npm test -- --run` (actual) | Pruebas automatizadas simuladas (Vitest + RTL + jsdom con tema Embalse) | **20 archivos y 98 pruebas superadas (0 fallos)**. Incluye nuevas pruebas de `AdminUsersPage`, `AdminFishermenPage`, `AdminLeaguesPage`, `ConfirmationModal`, `NotFoundPage`, escenario `Planned` en `HomePage` y objetivos táctiles `>= 48 px` en `theme.test.ts`. |
| `npm run build` (actual) | Compilación TypeScript + Vite | **Correcto** (`tsc -b && vite build`, bundle CSS 219.02 kB, JS 699.70 kB con aviso informativo preexistente > 500 kB). |
| `npm run lint` (actual) | Análisis estático | **No ejecutable (incidencia preexistente)**: ESLint `9.39.4` falla por ausencia de `eslint.config.(js\|mjs\|cjs)` desde la línea base. Se documenta sin ocultar el error. |
| Chromium headless (API simulada) | Comprobación visual y layout simulado | **99 / 99 comprobaciones** en 11 rutas (`login`, `home-socio`, `home-admin`, `profile`, `standings`, `admin-users`, `admin-fishermen`, `admin-leagues`, `admin-archived-leagues`, `competitions`, `competition-results`) × 9 viewports exactos (`320`, `360`, `375`, `390`, `412`, `430 px`, `844 × 390` apaisado, `1366 × 850` escritorio y `390 × 844` con texto al `200 %`): **0 desbordamientos horizontales**, **0 controles interactivos `< 48 px`**, **0 botones sin nombre accesible**. Contrastes verificados visualmente en capturas antes/después (incluyendo subtítulos e insignias sobre `.club-heading`). |
| Integración live / dispositivos físicos | Pruebas reales | **Pendiente** — no se sustituyen con Chromium simulado. |
| `git diff --check` | Formato | Sin errores de formato. |

## Pendiente antes de aceptar e integrar en `main`

1. **Ratificación de los 3 criterios abiertos** en [deltas.md](deltas.md): desempate/vigencia de próxima jornada, ausencia de cancelación directa desde portada por `ANOM-005`, y prioridad de vista `Admin` para usuarios con doble rol (`Admin` + `Fisherman`).
2. **Verificaciones V2–V5** en [tareas.md](tareas.md): prueba con teclado y lector en entorno real, verificación en dispositivos físicos Android (Chrome) e iOS (Safari) con teclado virtual desplegado, contraste con datos reales del club en vivo y prueba de uso con un socio poco habituado a la tecnología.
3. No se han modificado contratos HTTP, backend, permisos ni reglas deportivas.
