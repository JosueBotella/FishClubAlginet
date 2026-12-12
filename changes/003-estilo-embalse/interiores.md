# Ampliación SDD de NFR-008 — Pantallas interiores (Estilo Embalse y UX responsive)

- **Requisito ampliado**: `NFR-008` — Identidad visual «Embalse», accesibilidad y legibilidad móvil (en coordinación transversal con `NFR-007` — Navegación móvil en Android e iOS, y `FR-PORT-001`..`FR-PORT-007`)
- **Documentos base**: [deltas.md](deltas.md), [plan.md](plan.md) y referencia transversal `NFR-007` (`changes/001-usabilidad-movil/deltas.md`)
- **Estado de ratificación**:
  - **Intención aprobada**: ratificada por **Josué** el **2026-12-12** para extender el sistema visual «Embalse» y la UX responsive a todas las pantallas interiores de la aplicación web.
  - **Construcción y verificación**: **pendiente** (la implementación frontend se desarrolla en paralelo; este documento no declara ninguna prueba automatizada ni revisión manual como superada).

---

## 1. Intención aprobada y reglas transversales

Extender de forma homogénea el lenguaje visual «Embalse» y los criterios de usabilidad móvil (`NFR-008` + `NFR-007`) al conjunto completo de pantallas interiores del portal y la administración —**perfil, socios, usuarios, ligas, histórico, concursos, resultados y clasificaciones, formularios y diálogos**— garantizando lectura clara, operación táctil sin zoom manual y continuidad visual respecto al acceso (`/login`), la cabecera (`AppLayout`) y la portada (`/`).

### Sistema visual y accesibilidad obligatorios en vistas interiores

| Dimensión | Regla aplicable en todas las pantallas interiores |
|---|---|
| Paleta y contraste | Fondo de página arena `#F2F3E9`, paneles y fichas en marfil `#FFFEFA` con borde `#DFE4D8` y separadores `#DCE5DE`; cabeceras/títulos en `#082F32` / `#0C3636` y texto secundario en `#466762` (contraste mínimo `>= 4,5:1`). |
| Acciones y estados | Acción principal (CTA) en ámbar `#FFBF62` (hover `#F2AF4A`) con texto `#152F2D`; acción secundaria en `#DCE7DC` con `#143B3A`; selección y énfasis en verde `#126054` con texto `#FFFFFF`; estados abiertos/positivos en menta `#B4EDC9` con `#0C4237`. Los estados destructivos, cerrados o de error se comunican siempre con texto explícito además del color. |
| Tipografía y tactilidad | `Inter, system-ui, -apple-system, sans-serif`, texto base legible (`>= 17 px`, `line-height: 1.5`) y objetivos táctiles `>= 48 px` de alto en botones, enlaces de acción, controles de filtro, pestañas y entradas de formulario. |
| Foco y teclado | Anillo de foco visible `4px solid #DB7734` con `outline-offset: 3px` en todo control interactivo, con orden de tabulación lógico y sin trampas de teclado. |
| Disposición móvil | Prioridad móvil en anchos `320 px` a `412 px` CSS y con ampliación de texto al `200 %`, sin desplazamiento horizontal de la página completa ni recorte de texto. |

### Patrón responsive para colecciones de datos en móvil

1. **Listas simples → fichas (cards) apiladas**: en móvil, los listados de entidades con un número acotado de atributos (como socios, usuarios, ligas, histórico de temporadas/jornadas o concursos) se presentan como fichas marfil `#FFFEFA` con borde `#DFE4D8`, jerarquía clara de título, estado, metadatos etiquetados y acciones táctiles `>= 48 px`, evitando tablas comprimidas ilegibles.
2. **Matrices y tablas densas → desplazamiento horizontal interno**: las vistas tabulares comparativas o con múltiples jornadas/columnas (como resultados detallados y clasificaciones por jornadas, puntos y peso) conservan su estructura tabular completa dentro de un contenedor con desplazamiento horizontal propio, manteniendo identificable al socio y la jornada sin provocar desplazamiento horizontal de la página completa.

### Invariantes no negociables (alcance protegido)

- **Permisos intactos**: no se modifican las reglas de acceso ni la visibilidad de rutas o controles entre `Admin` y `Fisherman` (incluida la restricción de cancelación directa recogida en `ANOM-005`). Ninguna pantalla interior añade acciones no autorizadas ni flujos inventados.
- **Cálculos intactos**: permanecen inalterados todos los cálculos, descartes, ordenaciones oficiales, puntuaciones, pesos, conteos de plazas, estados de concurso (`Planned`, `RegistrationOpen`, `Closed`, `ResultsDraft`, `ResultsValidated`) y unidades explícitas (`pts`, `kg`).
- **Columnas intactas**: en escritorio se conservan todas las columnas existentes; en móvil, las fichas muestran toda la información equivalente de las listas simples y las matrices preservan todas sus columnas mediante desplazamiento horizontal interno.
- **Datos ausentes y errores**: cualquier campo opcional ausente se omite o se presenta con un texto claro sin mostrar literales nulos (`null`, `undefined`); los estados de carga, lista vacía y error se distinguen mediante texto explícito (`role="alert"` en fallos).

---

## 2. Criterios observables por pantalla y patrón (ampliación `NFR-008.4`..`NFR-008.12`)

### 2.1 Perfil (`NFR-008.4`)

- **Criterios observables**:
  - La vista de perfil (`/profile`) presenta los datos del usuario/socio y sus inscripciones sobre superficies marfil `#FFFEFA` y fondo arena `#F2F3E9`, con encabezados `#0C3636` y etiquetas `#466762`.
  - Si el socio no tiene ficha de pescador vinculada, muestra el aviso textual existente con claridad; si tiene inscripciones, las muestra en fichas legibles en móvil sin ocultar estado ni pesquera asignada (cuando `assignedSpotNumber` exista).
  - Se respetan los permisos vigentes: el socio consulta su perfil e inscripciones sin controles de administración y sin cancelación no autorizada (`ANOM-005`).
- **Escenario NFR-008.4 — Consulta móvil del perfil e inscripciones del socio**:
  - **DADO** un usuario autenticado con rol `Fisherman` que accede a `/profile` desde un móvil (`320–412 px`),
  - **CUANDO** revisa sus datos personales y el listado de sus inscripciones,
  - **ENTONCES** lee toda la información sin desplazamiento horizontal de página, distingue mediante texto los estados y datos presentes (sin imprimir `null`/`undefined`) y solo ve acciones permitidas a su rol con altura táctil `>= 48 px`.

### 2.2 Socios (`NFR-008.5`)

- **Criterios observables**:
  - La gestión de socios/pescadores permanece accesible exclusivamente para `Admin`, conservando todas las columnas en escritorio y todas las operaciones de alta, consulta y edición existentes.
  - En móvil, el listado de socios se muestra como fichas apiladas con la información completa de cada socio y acciones táctiles `>= 48 px` claramente etiquetadas (sin botones diminutos solo de icono sin texto o etiqueta accesible).
  - Los filtros o buscadores existentes se apilan limpiamente en móvil manteniendo entradas `>= 48 px` y foco visible.
- **Escenario NFR-008.5 — Listado y gestión móvil de socios**:
  - **DADO** un usuario con rol `Admin` en la sección de socios en pantalla estrecha,
  - **CUANDO** busca o revisa el padrón de socios,
  - **ENTONCES** cada socio se muestra en una ficha Embalse completa con los mismos datos que las columnas de escritorio, sin desplazamiento horizontal de página, manteniendo intactos permisos y acciones administrativas.

### 2.3 Usuarios (`NFR-008.6`)

- **Criterios observables**:
  - La vista de administración de usuarios permanece restringida a `Admin`, conservando todas las columnas (identificación, roles, vinculación/estado) y permisos actuales.
  - En móvil, cada usuario se representa en una ficha marfil con insignias de rol de alto contraste y acciones táctiles alcanzables (`>= 48 px`), evitando solapamiento entre correo/nombre, roles y botones.
  - Los mensajes de confirmación, error o restricción sobre cuentas de usuario se presentan como texto explícito legible.
- **Escenario NFR-008.6 — Gestión responsive de usuarios y roles**:
  - **DADO** un `Admin` que consulta el listado de usuarios en móvil o escritorio,
  - **CUANDO** inspecciona los roles asignados y abre la gestión de un usuario,
  - **ENTONCES** en escritorio conserva todas las columnas existentes, en móvil visualiza fichas ordenadas sin desbordamiento horizontal y los controles respetan tamaño táctil `>= 48 px` y foco `#DB7734`.

### 2.4 Ligas (`NFR-008.7`)

- **Criterios observables**:
  - La vista de ligas mantiene la separación de permisos (`Admin` gestiona y activa/edita ligas; los accesos no autorizados no exponen controles de edición) y conserva todas las columnas y métricas existentes (temporada, estado activo/inactivo, accesos a concursos y clasificaciones).
  - La liga activa se destaca con la semántica Embalse (`#126054` / menta `#B4EDC9` con `#0C4237`) y texto explícito.
  - En móvil, el listado de ligas adopta fichas apiladas con enlaces/botones `>= 48 px` hacia sus concursos (`/leagues/:leagueId/competitions`) y clasificación (`/leagues/:leagueId/standings`).
- **Escenario NFR-008.7 — Exploración y gestión de ligas en móvil y escritorio**:
  - **DADO** un usuario autorizado en la vista de ligas,
  - **CUANDO** identifica la liga activa y navega a sus concursos o clasificación desde móvil,
  - **ENTONCES** distingue la liga activa por contraste y texto, conserva todos los datos de las columnas existentes en formato ficha y ejecuta la navegación sin desplazamiento horizontal de página.

### 2.5 Histórico (`NFR-008.8`)

- **Criterios observables**:
  - Las vistas de histórico (ligas/temporadas anteriores y sus jornadas o resultados archivados) aplican la paleta Embalse y conservan íntegros los datos históricos, cálculos cerrados, columnas y permisos de solo lectura/consulta según rol.
  - Los listados simples del histórico se renderizan como fichas apiladas en móvil; si una vista histórica presenta una tabla comparativa o matriz de varias jornadas, utiliza desplazamiento horizontal interno sin desplazar la página completa.
  - Los selectores o filtros de temporada/liga mantienen altura táctil `>= 48 px` y contraste `>= 4,5:1`.
- **Escenario NFR-008.8 — Consulta móvil del histórico**:
  - **DADO** un usuario autenticado que consulta datos históricos desde Android o iOS,
  - **CUANDO** cambia de temporada o revisa el detalle histórico de jornadas/resultados,
  - **ENTONCES** los valores oficiales y columnas se mantienen sin alteración, las listas simples se leen en fichas y cualquier tabla densa usa desplazamiento interno manteniendo la página estable.

### 2.6 Concursos (`NFR-008.9`)

- **Criterios observables**:
  - La vista de concursos de una liga (`/leagues/:leagueId/competitions`) conserva todas las columnas existentes (ordinal/título, fecha, horario, embalse/zona cuando exista, estado, ocupación `participantCount`/`maxSpots` y acciones según rol).
  - En móvil, cada concurso se presenta como una ficha Embalse con estado legible en texto (`Planned`, `RegistrationOpen`, `Closed`, `ResultsDraft`, `ResultsValidated` traducidos/etiquetados con claridad), ocupación real y acceso a resultados (`/competitions/:competitionId/results`) o gestión solo cuando el rol lo permita.
  - Se respetan las reglas de inscripción, cierre de aforo y permisos (sin exponer acciones administrativas a `Fisherman` ni cancelación no permitida por `ANOM-005`).
- **Escenario NFR-008.9 — Consulta y gestión responsive de concursos**:
  - **DADO** un usuario (`Admin` o `Fisherman`) que abre el calendario de concursos de una liga en móvil,
  - **CUANDO** revisa las jornadas y sus estados,
  - **ENTONCES** cada jornada se muestra en una ficha completa con todos los datos equivalentes a las columnas de escritorio, sin campos nulos literales, sin scroll horizontal global y únicamente con las acciones permitidas a su rol.

### 2.7 Resultados y clasificaciones (`NFR-008.10`)

- **Criterios observables**:
  - Las pantallas de resultados de concurso (`/competitions/:competitionId/results`) y clasificaciones de liga (`/leagues/:leagueId/standings`, incluyendo alternancia `Puntos`/`Peso` y `Pieza Mayor`) conservan exactamente el orden oficial, los descartes, los totales, las unidades explícitas (`pts`, `kg`) y **todas las columnas** existentes.
  - En móvil (orientación vertical y horizontal), las matrices con múltiples columnas o jornadas utilizan **desplazamiento horizontal interno** dentro de su contenedor dedicado, manteniendo identificable al socio y la jornada sin desplazar horizontalmente la página completa (`NFR-007`).
  - Los controles de cambio de vista (`Puntos`/`Peso` con `aria-pressed`), encabezados de sección y acciones administrativas (p. ej. registro/validación de resultados solo para `Admin`) cumplen la paleta Embalse, contraste `>= 4,5:1`, foco visible y altura táctil `>= 48 px`.
- **Escenario NFR-008.10 — Lectura móvil de clasificaciones y matrices de resultados**:
  - **DADA** una clasificación de liga con múltiples jornadas o una tabla de resultados detallada,
  - **CUANDO** se consulta en móvil (`320–412 px`) en vertical u horizontal y se alterna entre `Puntos` y `Peso`,
  - **ENTONCES** se conservan todos los cálculos, unidades y columnas oficiales, la matriz se desplaza internamente sin provocar scroll horizontal de la página completa y siguen siendo identificables el socio y cada jornada.

### 2.8 Formularios (`NFR-008.11`)

- **Criterios observables**:
  - Todos los formularios interiores (altas, ediciones, carga de resultados y filtros) usan superficies marfil `#FFFEFA`, etiquetas visibles en `#0C3636` / `#466762`, entradas con altura `>= 48 px`, tipografía `>= 17 px` (evitando zoom automático en iOS) y foco `4px solid #DB7734`.
  - Los errores de validación y respuestas de fallo de la API se muestran con texto explícito asociado al campo o en alerta visible (`role="alert"`), nunca solo con cambio de color.
  - Con el teclado virtual desplegado en Android o iOS (`NFR-007`), el campo activo permanece visible, es posible corregir errores y los botones de guardar (CTA ámbar `#FFBF62`) y cancelar (secundario `#DCE7DC`) siguen siendo alcanzables sin quedar ocultos ni solapados.
- **Escenario NFR-008.11 — Edición de formularios con teclado en pantalla**:
  - **DADO** un usuario autorizado (por ejemplo, un `Admin` editando una ficha o resultado) desde un móvil con el teclado en pantalla abierto,
  - **CUANDO** introduce un valor inválido, corrige el error y envía el formulario,
  - **ENTONCES** identifica el fallo mediante texto claro, mantiene visible el campo activo y alcanza cómodamente los botones de guardar y cancelar (`>= 48 px`) sin desplazamiento horizontal de página.

### 2.9 Diálogos (`NFR-008.12`)

- **Criterios observables**:
  - Todos los diálogos y modales (confirmaciones de inscripción, confirmaciones destructivas de administración, creación/edición en modal) adoptan la estética Embalse (fondo marfil `#FFFEFA`, borde `#DFE4D8`, título `#0C3636`, botones `>= 48 px` con jerarquía primaria/secundaria clara).
  - En móvil (`320–412 px`), los diálogos se ajustan al ancho disponible con márgenes seguros, desplazamiento vertical interno cuando el contenido excede el alto visible (incluyendo teclado abierto) y cierre accesible mediante botón `>= 48 px` y tecla `Escape`.
  - Se preserva la gestión de foco al abrir y cerrar el diálogo y se muestran únicamente las acciones coherentes con los permisos del usuario.
- **Escenario NFR-008.12 — Confirmación y edición en diálogo móvil**:
  - **DADO** un usuario en móvil que abre un diálogo de confirmación o edición,
  - **CUANDO** revisa el contenido, desplaza verticalmente si hay formulario y confirma o cancela,
  - **ENTONCES** el diálogo no provoca desplazamiento horizontal de página, mantiene accesibles el cierre y las acciones principales (`>= 48 px`), conserva el foco visible y aplica únicamente la operación autorizada para su rol.

---

## 3. Tabla de verificaciones (pendiente de ejecución)

> [!NOTE]
> Todas las verificaciones figuran como **Pendiente** mientras continúa la implementación en paralelo. Ninguna prueba automatizada ni inspección manual se declara superada en este documento.

| Área / Vista | Escenario SDD | Patrón móvil previsto | Criterios verificables clave (Embalse, permisos, cálculos, columnas, accesibilidad) | Método de verificación previsto | Estado |
|---|---|---|---|---|---|
| **Perfil** (`/profile`) | `NFR-008.4` | Tarjetas/fichas apiladas | Paleta Embalse, foco `#DB7734`, botones/enlaces `>= 48 px`, aviso si no hay ficha vinculada, pesquera solo si existe, sin acciones `Admin` ni cancelación `ANOM-005` para `Fisherman`. | Pruebas de componente + inspección manual móvil (`320–412 px`, zoom `200 %`, teclado) con rol `Fisherman` y `Admin`. | Pendiente |
| **Socios** (Pescadores) | `NFR-008.5` | Fichas apiladas para lista simple | Acceso exclusivo `Admin`, todas las columnas conservadas en escritorio y todos los datos equivalentes en fichas móviles, filtros/acciones `>= 48 px`, sin scroll horizontal global. | Pruebas de rol/render + revisión responsive móvil/escritorio y teclado. | Pendiente |
| **Usuarios** | `NFR-008.6` | Fichas apiladas para lista simple | Acceso exclusivo `Admin`, todas las columnas y roles intactos, etiquetas de alto contraste (`>= 4,5:1`), acciones `>= 48 px`, alertas textuales en errores/cambios. | Pruebas de rol/componente + revisión en `320–412 px` y zoom `200 %`. | Pendiente |
| **Ligas** | `NFR-008.7` | Fichas apiladas para lista simple | Destacado accesible de liga activa (`#126054` / `#B4EDC9` + texto), conservación de columnas y datos, separación de permisos `Admin` vs consulta, enlaces a concursos y clasificaciones `>= 48 px`. | Pruebas de componente + recorrido móvil/escritorio y verificación de permisos por rol. | Pendiente |
| **Histórico** | `NFR-008.8` | Fichas para listas simples; desplazamiento interno en matrices | Conservación íntegra de temporadas, cálculos archivados y columnas; selectores `>= 48 px`; sin scroll horizontal de página completa; coherencia visual Embalse. | Revisión funcional con datos históricos + comprobación móvil vertical/horizontal y `200 %`. | Pendiente |
| **Concursos** (`/leagues/:leagueId/competitions`) | `NFR-008.9` | Fichas apiladas para lista simple | Todas las columnas conservadas en escritorio y equivalentes en ficha móvil; estados y ocupación real (`participantCount`/`maxSpots`) sin alterar; permisos por rol y `ANOM-005` respetados; omisión limpia de campos vacíos. | Pruebas de componente/rol + comprobación manual en `320–412 px` y Android/iOS. | Pendiente |
| **Resultados y clasificaciones** (`/competitions/:competitionId/results`, `/leagues/:leagueId/standings`) | `NFR-008.10` | Desplazamiento horizontal interno en matrices | Orden oficial, descartes, cálculos, `Pieza Mayor`, unidades (`pts`, `kg`) y **todas las columnas** intactas; alternancia `Puntos`/`Peso` con `aria-pressed`; socio y jornada identificables en vertical/horizontal sin scroll horizontal de página; edición/validación solo `Admin`. | Comparación de cifras/columnas contra datos reales + pruebas en `320–412 px` vertical/horizontal y zoom `200 %`. | Pendiente |
| **Formularios** (altas, ediciones, resultados, filtros) | `NFR-008.11` | Campos apilados en columna única | Entradas y botones `>= 48 px`, fuente `>= 17 px`, contraste `>= 4,5:1`, anillo `#DB7734`, errores textuales (`role="alert"`), campo activo y botones guardar/cancelar alcanzables con teclado virtual abierto (`NFR-007`). | Pruebas de validación/foco + prueba manual con teclado virtual en Android e iOS. | Pendiente |
| **Diálogos** (confirmaciones y modales de edición) | `NFR-008.12` | Modal adaptado al ancho móvil con scroll vertical interno | Superficie `#FFFEFA`, borde `#DFE4D8`, acciones `>= 48 px`, cierre accesible (`Escape` y botón), foco gestionado, sin desbordamiento horizontal con teclado abierto, solo acciones permitidas al rol. | Pruebas de interacción/teclado + comprobación manual en `320–412 px` y Android/iOS. | Pendiente |
