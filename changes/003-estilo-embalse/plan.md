# Plan de implementación — 003 Estilo Embalse

1. **Pruebas primero (TDD sin debilitar aserciones)**:
   - Añadir pruebas unitarias y de componentes para el tema Embalse (`src/theme/__tests__/theme.test.ts`), la selección determinista de próxima jornada (`src/pages/Home/__tests__/homeCompetitionUtils.test.ts`), el acceso (`src/pages/Login/__tests__/LoginPage.test.tsx`), la cabecera y navegación por rol (`src/layout/__tests__/AppLayout.test.tsx`) y todos los escenarios de portada por rol y estado (`src/pages/Home/__tests__/HomePage.test.tsx`).
2. **Recurso SVG local y tema compartido Mantine**:
   - Extraer el paisaje vectorial decorativo de [maqueta.html](maqueta.html) a `fishclubalginet-frontend/src/assets/embalse-hero.svg` (recurso local sin dependencias nuevas).
   - Definir los tokens de color, escalas Mantine (`embalse`, `ambar`), tipografía de `17 px`, radios y alturas táctiles `>= 48 px` en `src/theme/theme.ts`, más los estilos globales de foco visible (`4px solid #DB7734`), degradado protector del hero y reglas responsive móvil-primero en `src/theme/embalse.css`, importado desde `src/main.tsx`.
3. **Acceso, cabecera y navegación por rol**:
   - Adaptar `src/pages/Login/LoginPage.tsx` con superficie marfil sobre fondo arena, cabecera/ilustración Embalse que no bloquea el formulario en móvil (`min-height: 100dvh`), inputs >= 48 px, validación y alerta textual de errores, y CTA ámbar.
   - Adaptar `src/layout/AppLayout.tsx` con cabecera `#082F32`, marca `≈ FishClub Alginet`, burger y cierre de sesión accesibles >= 48 px, liga activa visible y menú lateral estilizado filtrando rutas exclusivamente por los roles existentes (`Admin` / `Fisherman`).
4. **Portada por rol con datos reales y estados**:
   - Crear `src/pages/Home/homeCompetitionUtils.ts` con la lógica pura `selectNextCompetition` (criterio documentado en `deltas.md`) y formateadores seguros que omiten campos ausentes.
   - Adaptar `src/pages/Home/HomePage.tsx` con tarjeta protagonista Embalse + SVG local, bloque de clasificación con alternancia `Puntos`/`Peso` manteniendo orden y unidades oficiales, bloque lateral por rol (`Inscripciones` con ocupación real para `Admin`, sin histórico de sorteos; `Tu temporada` con datos reales para `Fisherman`) y bloque de `Pieza Mayor del Año` siempre accesible, además de los estados diferenciados de carga, error (con reintento), ausencia de liga y ausencia de próximas jornadas.
5. **Verificación y cierre**:
   - Ejecutar `npm test -- --run` y `npm run build` en `fishclubalginet-frontend`, realizar revisión visual en Android/iOS y anchos de 320–412 px + 200 % texto, y registrar evidencias en el cierre del cambio.
