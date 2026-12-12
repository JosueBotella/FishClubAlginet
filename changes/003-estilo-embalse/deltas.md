# Deltas del cambio: 003 — Estilo visual «Embalse»

- **Capacidad**: `portal-socio` y calidad transversal de interfaz (`NFR-008`, `FR-PORT-007`)
- **Base revisada**: commit `c6bf688` (línea base `changes/000-linea-base-existente/deltas.md` sección `FR-PORT-001`..`FR-PORT-006`, `ADR-004`, y propuesta transversal `NFR-007` en `changes/001-usabilidad-movil/deltas.md`)
- **Motivo del cambio**: [propuesta.md](propuesta.md) — adoptar la dirección visual aprobada en [maqueta.html](maqueta.html) con prioridad móvil y portada orientada a la próxima jornada y al rol real del usuario
- **Estado de ratificación**:
  - **Ratificación de la intención**: ratificada por **Josué** el **2026-12-12** sobre la propuesta `f0997cb` y la base de código `c6bf688`. Las decisiones de selección y priorización de rol se presentan a revisión al final de este documento.
  - **Ratificación de la construcción**: pendiente de revisión humana. Ver [evidencias](cierre.md) y [casos de presentación](../../cases/NFR-008-estilo-embalse.md).

---

## Añadidos

### NFR-008 — Identidad visual Embalse, accesibilidad y legibilidad móvil

Cuando una persona acceda o navegue por la aplicación web en cualquier dispositivo (con prioridad móvil), la interfaz DEBERÁ aplicar de forma coherente el sistema visual «Embalse» (paleta, tipografía, jerarquía, foco visible, objetivos táctiles y degradado protector sobre la ilustración decorativa) desde el acceso (`/login`) hasta la cabecera, la navegación y las vistas del portal y administración, sin añadir dependencias externas ni desplazamiento horizontal de la página completa.

| Elemento | Especificación aprobada (referencia `maqueta.html`) |
|---|---|
| Cabecera y texto principal | Verde profundo `#082F32` (cabecera) y `#0C3636` (texto principal); texto secundario `#466762` (contraste >= 4,5:1) |
| Fondo y superficies de lectura | Arena `#F2F3E9` (fondo de página) y marfil `#FFFEFA` (tarjetas y paneles) con borde `#DFE4D8` y separador `#DCE5DE` |
| Tarjeta protagonista (hero) | Fondo verde embalse `#0B4445` con texto blanco `#FFFFFF` |
| Acción principal (CTA) | Ámbar `#FFBF62` (hover `#F2AF4A`) con texto oscuro `#152F2D` |
| Selección y estado abierto | Verde `#126054` con texto blanco `#FFFFFF`; etiqueta abierta en menta `#B4EDC9` con verde oscuro `#0C4237`; botón secundario `#DCE7DC` con `#143B3A` |
| Ilustración de portada | Paisaje vectorial local del embalse (`src/assets/embalse-hero.svg`), puramente decorativo (`alt=""`, `aria-hidden="true"`), con degradado oscuro bajo el texto en escritorio y móvil |
| Controles y foco | Tipografía `Inter, system-ui, -apple-system, sans-serif`, cuerpo de `17 px` (`line-height: 1.5`), objetivos táctiles de al menos `48 px` de alto en botones, entradas y navegación, y anillo de foco visible `4px solid #DB7734` con `outline-offset: 3px` |

- **Escenario NFR-008.1 — Acceso móvil con validación y errores textuales**
  - **DADO** un usuario no autenticado que abre `/login` desde un móvil,
  - **CUANDO** envía credenciales vacías o recibe un error de autenticación o conexión,
  - **ENTONCES** identifica los campos con error y el mensaje de fallo mediante texto explícito (`role="alert"`), mantiene el botón de acceso alcanzable con el teclado abierto (`min-height: 100dvh`, controles >= 48 px, fuente >= 17 px) y no existen acciones no autorizadas (sin registro público ni flujos inventados).

- **Escenario NFR-008.2 — Cabecera, menú móvil y navegación coherente por rol**
  - **DADO** un usuario autenticado que navega en móvil o escritorio,
  - **CUANDO** abre la aplicación y despliega o utiliza el menú de navegación,
  - **ENTONCES** la cabecera muestra la marca `FishClub Alginet` sobre `#082F32`, el cierre de sesión accesible y la liga activa si existe; el menú muestra solo las secciones permitidas a su rol (`Admin` ve `Usuarios`, `Pescadores`, `Ligas`; `Fisherman` no los ve) y marca con contraste alto la ruta activa.

- **Escenario NFR-008.3 — Legibilidad de la ilustración en pantallas estrechas y tablas anchas**
  - **DADA** una pantalla estrecha (320 px a 430 px CSS) o con texto ampliado al 200 %,
  - **CUANDO** se apilan la ilustración del embalse, el título, la tarjeta protagonista y los bloques de contenido,
  - **ENTONCES** el texto permanece sobre el degradado oscuro sin superponerse a la zona clara de la ilustración, no se recorta el texto y las tablas anchas conservan su desplazamiento interno sin desplazar horizontalmente la página completa.

- **Escenarios `NFR-008.4`..`NFR-008.12` — Pantallas interiores, formularios y diálogos**: detallados en [interiores.md](interiores.md) (Perfil, Socios, Usuarios, Ligas, Histórico, Concursos, Resultados y Clasificaciones, Formularios y Diálogos: fichas apiladas en móvil para listas simples, desplazamiento horizontal interno con columna de pescador fija para matrices, objetivos táctiles `>= 48 px`, nombres accesibles y paleta Embalse sin `!important` en botones/navegación).

---

### FR-PORT-007 — Portada adaptada al rol con datos reales y estados

Cuando una persona autenticada abre la portada (`/`), el sistema DEBERÁ consultar la liga activa (`GET /api/leagues/active`), sus concursos (`GET /api/competitions?leagueId=...`), su clasificación (`GET /api/leagues/{id}/standings`), su pieza mayor (`GET /api/leagues/{id}/biggest-catch`) y, para socios, sus inscripciones y ficha (`GET /api/competitions/my-registrations`, `GET /api/fishermen/my-profile`), seleccionando de forma determinista la próxima jornada visible y mostrando su título, fecha, horario, estado y únicamente acciones permitidas al rol actual. Si algún campo opcional falta, el sistema DEBERÁ omitirlo sin inventar valores.

#### Regla determinista de selección de próxima jornada (`selectNextCompetition`)

1. Son candidatas las jornadas de la liga activa cuyo estado sea `RegistrationOpen`, `Planned` o `Closed` (se excluyen `ResultsDraft` y `ResultsValidated`, que corresponden a jornadas ya celebradas).
2. De entre las candidatas, se seleccionan aquellas cuya fecha calendario sea hoy o posterior (`YYYY-MM-DD >= hoy`).
3. Para elegir una única jornada y resolver empates de forma reproducible se ordena ascendentemente por:
   1. Fecha calendario (`date`).
   2. Hora de inicio (`startTime`, ausente al final).
   3. Prioridad de estado: `RegistrationOpen` antes que `Planned` y `Closed`.
   4. Ordinal del concurso (`competitionNumber`).
   5. Identificador (`id`) como último desempate determinista.
4. Si no existe ninguna jornada candidata, la función devuelve `null` y la portada entra en el estado de *liga sin próximas jornadas*.

- **Escenario FR-PORT-007.1 — Socio sin inscripción con concurso abierto y plazas libres**
  - **DADO** un usuario con rol `Fisherman` (sin `Admin`), con ficha de pescador vinculada y no inscrito en la próxima jornada en estado `RegistrationOpen` con `participantCount < maxSpots`,
  - **CUANDO** abre `/` y pulsa la acción principal `Inscribirme`,
  - **ENTONCES** se abre una confirmación clara con los datos reales de la jornada; al confirmar se invoca `POST /api/competitions/{id}/register` con su `fishermanId`, se muestra confirmación visible y la tarjeta pasa a reflejar `Inscripción confirmada`. Si el socio no tiene ficha vinculada, se le indica explícitamente y se ofrece acceso a `/profile`.

- **Escenario FR-PORT-007.2 — Socio ya inscrito**
  - **DADO** un socio cuya lista real de inscripciones incluye la próxima jornada,
  - **CUANDO** abre `/`,
  - **ENTONCES** ve el estado `Inscripción confirmada`, su pesquera asignada únicamente si `assignedSpotNumber` no es nulo, el enlace `Ver mi inscripción` hacia `/profile`, y no se ofrece cancelación directa (restringida por `ANOM-005`) ni controles de administración.

- **Escenario FR-PORT-007.3 — Socio ante concurso con aforo completo, cerrado o planificado**
  - **DADO** un socio no inscrito ante una próxima jornada con `participantCount >= maxSpots` (`RegistrationOpen`), o en estado `Closed` o `Planned`,
  - **CUANDO** abre `/`,
  - **ENTONCES** ve el motivo explícito (`Aforo completo`, `Inscripción cerrada` o `Inscripción aún no abierta`), no se le ofrece ningún botón para inscribirse y solo dispone de navegación de consulta permitida a su rol.

- **Escenario FR-PORT-007.4 — Administrador consultando la próxima jornada**
  - **DADO** un usuario con rol `Admin` y una próxima jornada visible,
  - **CUANDO** abre `/`,
  - **ENTONCES** ve el resumen de plazas ocupadas (`participantCount de maxSpots`), la barra de ocupación y plazas restantes, puede abrir la gestión existente de concursos (`/leagues/:leagueId/competitions`) y el detalle de inscritos/resultados (`/competitions/:competitionId/results`), y no aparece ningún control inexistente como *Histórico de sorteos*.

- **Escenario FR-PORT-007.5 — Estados diferenciados: carga, error, ausencia de liga y ausencia de jornadas**
  - **DADA** la carga inicial de `/`,
  - **CUANDO** la consulta está en curso, falla por error de red/servidor, devuelve que no hay liga activa (`null`) o la liga activa no tiene próximas jornadas,
  - **ENTONCES** cada situación muestra un mensaje diferenciado y claro; en error de consulta ofrece reintentar; en ausencia de próximas jornadas mantiene visibles y operativas la clasificación y la pieza mayor de la liga activa.

- **Escenario FR-PORT-007.6 — Clasificación oficial por puntos/peso y Pieza Mayor accesible**
  - **DADA** una liga activa con clasificación (`byPoints`, `byWeight`) y pieza mayor (`SeasonBiggestCatchDto` o `null`),
  - **CUANDO** el usuario alterna entre `Puntos` y `Peso` (`aria-pressed`),
  - **ENTONCES** se conserva el orden y las cifras oficiales recibidas de la API con su unidad explícita (`pts` para puntos tras descartes y `kg` para peso), sigue disponible el enlace a la clasificación completa (`/leagues/:leagueId/standings`) y el bloque de Pieza Mayor del Año muestra la captura real o un mensaje explícito si aún no existe.

- **Escenario FR-PORT-007.7 — Omisión de campos ausentes y resumen real del socio**
  - **DADA** una jornada sin `name` o sin `zone`, o un socio sin resultados puntuados todavía en `standings`,
  - **CUANDO** se renderiza la portada,
  - **ENTONCES** la interfaz usa `venue` o el ordinal de jornada como título sin imprimir literales nulos (`null`, `undefined`) ni inventar puesto, puntos o historial del socio.

---

### FR-PORT-007.8 — Inscripción sin verificar

Cuando falle la consulta de inscripciones, la portada DEBERÁ ofrecer reintentar antes de permitir una nueva alta.

**DADO** un concurso abierto con plazas, **CUANDO** falla la comprobación de la inscripción del socio, **ENTONCES** se muestra un aviso y se oculta la acción de inscripción hasta recuperar el estado.

## Trazabilidad del Cambio 003

| Requisito | Escenarios | Código de producción | Pruebas automatizadas (nuevas) | Comprobación manual (`tareas.md`) |
|---|---|---|---|---|
| `NFR-008` | `NFR-008.1`..`NFR-008.12` | `src/theme/theme.ts`, `src/theme/embalse.css`, `src/theme/interiores.css`, `src/main.tsx`, `src/assets/embalse-hero.svg`, `src/pages/Login/LoginPage.tsx`, `src/layout/AppLayout.tsx`, `src/pages/Profile/ProfilePage.tsx`, `src/pages/AdminLeagues/*`, `src/pages/AdminUsers/*`, `src/pages/AdminFishermen/AdminFishermenPage.tsx`, `src/pages/AdminCompetitions/*`, `src/components/ConfirmationModal.tsx`, `src/pages/NotFound/NotFoundPage.tsx` | `src/theme/__tests__/theme.test.ts`, `src/pages/Login/__tests__/LoginPage.test.tsx`, `src/layout/__tests__/AppLayout.test.tsx`, `src/pages/Profile/__tests__/ProfilePage.test.tsx`, `src/pages/AdminUsers/__tests__/AdminUsersPage.test.tsx`, `src/pages/AdminUsers/__tests__/EditUserModal.test.tsx`, `src/pages/AdminFishermen/__tests__/AdminFishermenPage.test.tsx`, `src/pages/AdminLeagues/__tests__/AdminLeaguesPage.test.tsx`, `src/pages/AdminLeagues/__tests__/LeagueStandingsPage.test.tsx`, `src/pages/AdminCompetitions/__tests__/AdminCompetitionsPage.test.tsx`, `src/pages/AdminCompetitions/__tests__/CompetitionResultsPage.test.tsx`, `src/components/__tests__/ConfirmationModal.test.tsx`, `src/pages/NotFound/__tests__/NotFoundPage.test.tsx` | Contraste >= 4,5:1, foco teclado, 320–430 px, apaisado, Android/iOS reales y zoom 200 % |
| `FR-PORT-007` | `FR-PORT-007.1`..`FR-PORT-007.8` | `src/pages/Home/homeCompetitionUtils.ts`, `src/pages/Home/HomePage.tsx`, `src/pages/Home/HomeHeroCard.tsx`, `src/pages/Home/HomeSecondaryPanels.tsx` | `src/pages/Home/__tests__/homeCompetitionUtils.test.ts`, `src/pages/Home/__tests__/HomePage.test.tsx` | Flujo completo con datos reales, comparación contra clasificación existente y prueba con socio |

---

## Nota para revisión de construcción (`E-11`)

Antes de ratificar la construcción e integrar el cambio, conviene responder estas tres preguntas revisando el código y la prueba visual:
1. **Desempate y vigencia de próxima jornada**: ¿es adecuado considerar como próxima jornada solo concursos `RegistrationOpen | Planned | Closed` con fecha hoy o futura, desempatando por `date → startTime → estado (RegistrationOpen > Planned > Closed) → competitionNumber`?
2. **Inscripción directa del socio en portada vs `ANOM-005`**: el socio puede inscribirse desde la portada con confirmación previa usando `POST /api/competitions/{id}/register` (si tiene ficha vinculada), pero no se ofrece cancelar inscripción desde portada porque `DELETE /api/competitions/results/{resultId}` exige rol `Admin` (`ANOM-005`). ¿Se mantiene así hasta resolver `ANOM-005` en backend?
3. **Usuario con doble rol (`Admin` + `Fisherman`)**: la portada prioriza la vista de gestión (`Admin`) cuando el usuario tiene rol `Admin`, conservando acceso a `Mi perfil` desde la navegación. ¿Es el comportamiento esperado para administradores que también compiten?
