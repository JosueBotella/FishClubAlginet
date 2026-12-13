# Tareas y comprobaciones — 003 Estilo Embalse

## Tareas de implementación

- [x] **T1 · Expediente SDD 003** (`NFR-008`, `FR-PORT-007`) — Actualizar `changes/003-estilo-embalse/{propuesta.md,deltas.md,plan.md,tareas.md}` con ratificación de intención (`2026-12-12`), escenarios EARS, criterio de selección de próxima jornada, trazabilidad y nota de revisión.
- [x] **T2 · Pruebas nuevas primero (sin debilitar aserciones)** (`NFR-008`, `FR-PORT-007`) — Crear:
  - `fishclubalginet-frontend/src/theme/__tests__/theme.test.ts`
  - `fishclubalginet-frontend/src/pages/Home/__tests__/homeCompetitionUtils.test.ts`
  - `fishclubalginet-frontend/src/pages/Login/__tests__/LoginPage.test.tsx`
  - `fishclubalginet-frontend/src/layout/__tests__/AppLayout.test.tsx`
  - `fishclubalginet-frontend/src/pages/Home/__tests__/HomePage.test.tsx`
  - *Comprobación*: `npm test -- --run` desde `fishclubalginet-frontend`.
- [x] **T3 · SVG local y tema Embalse** (`NFR-008`) — Crear `fishclubalginet-frontend/src/assets/embalse-hero.svg` y `fishclubalginet-frontend/src/theme/embalse.css`; actualizar `fishclubalginet-frontend/src/theme/theme.ts` y `fishclubalginet-frontend/src/main.tsx`.
  - *Comprobación*: `theme.test.ts` en verde y `npm run build`.
- [x] **T4 · Acceso, cabecera y navegación por rol** (`NFR-008`) — Actualizar `fishclubalginet-frontend/src/pages/Login/LoginPage.tsx` y `fishclubalginet-frontend/src/layout/AppLayout.tsx`.
  - *Comprobación*: `LoginPage.test.tsx` y `AppLayout.test.tsx` en verde.
- [x] **T5 · Portada por rol con datos reales y estados** (`FR-PORT-007`, `NFR-008`) — Crear `fishclubalginet-frontend/src/pages/Home/homeCompetitionUtils.ts` y actualizar `fishclubalginet-frontend/src/pages/Home/HomePage.tsx`.
  - *Comprobación*: `homeCompetitionUtils.test.ts` y `HomePage.test.tsx` en verde.
- [x] **T6 · Tema táctil 48 px, limpieza CSS sin `!important` y modularización de portada** (`NFR-008`, `FR-PORT-007`) — Ajustar `ActionIcon` y `PasswordInput` a >= 48 px con etiqueta accesible en `theme.ts`, eliminar `!important` en `embalse.css`, añadir `.embalse-text-link`, extraer `HomeHeroCard.tsx` y `HomeSecondaryPanels.tsx`, y conectar `theme` en `renderWithProviders.tsx`.
  - *Comprobación*: `theme.test.ts` y `HomePage.test.tsx` en verde.
- [x] **T7 · Coherencia visual Embalse en Perfil, Clasificación, Confirmaciones y 404** (`NFR-008.4`, `NFR-008.10`, `NFR-008.12`) — Alinear `ProfilePage.tsx`, `LeagueStandingsPage.tsx`, `ConfirmationModal.tsx` y `NotFoundPage.tsx` con la paleta Embalse, contraste >= 4,5:1 en cabeceras oscuras e insignias, objetivos táctiles >= 48 px y `aria-label`.
  - *Comprobación*: `ProfilePage.test.tsx`, `LeagueStandingsPage.test.tsx`, `ConfirmationModal.test.tsx` y `NotFoundPage.test.tsx` en verde.
- [x] **T8 · Pantallas interiores responsive, tablas/fichas, filtros y modales** (`NFR-008.5`..`NFR-008.12`) — Aplicar `interiores.css` (fichas en móvil para listas simples y `.club-matrix` con columna fija en matrices), corregir contraste de `#N` en resultados y ortografía/acciones en modales (`CreateUserModal`, `CreateEditLeagueModal`), y ampliar pruebas de regresión.
  - *Comprobación*: `AdminUsersPage.test.tsx`, `AdminFishermenPage.test.tsx`, `AdminLeaguesPage.test.tsx`, `AdminCompetitionsPage.test.tsx` y `CompetitionResultsPage.test.tsx` en verde; auditoría Chromium headless (API simulada) con `0` desbordamientos, `0` controles < 48 px y `0` botones sin nombre accesible en 99 comprobaciones.

## Verificación y revisión pendiente

- [x] **V1 · Batería automatizada y compilación**: ejecutar `npm test -- --run` y `npm run build` desde `fishclubalginet-frontend`. Comprobar que todas las pruebas nuevas pasan y que ninguna prueba existente se ha visto degradada.
- [ ] **V2 · `NFR-008` Teclado y contraste**: revisar el tema y las pantallas de acceso, cabecera, navegación, portada, perfil y gestión con teclado, foco visible (`#DB7734`) y contraste de texto normal >= 4,5:1.
- [ ] **V3 · `NFR-008` / `NFR-007` Móvil real**: probar Chrome en Android y Safari en iOS, vertical y horizontal, en anchos de 320, 360, 390 y 412 px CSS, y una pasada independiente con texto al 200 %. Guardar capturas.
- [ ] **V4 · `FR-PORT-007` Contraste con datos reales**: comprobar en vivo socio inscrito, sin inscripción, concurso cerrado, aforo completo, administrador, ausencia de liga/jornadas y coincidencia de puntos, pesos y pieza mayor con `/standings`.
- [ ] **V5 · Prueba con socio**: verificar el recorrido de localización e inscripción con una persona poco habituada a la tecnología y registrar hallazgos en `cierre.md`.
