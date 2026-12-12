# Estilo visual «Embalse» para FishClub Alginet

Josué aprobó el 12 de diciembre de 2026 la implementación del diseño de la [maqueta](maqueta.html) de la revisión `f0997cb`. La interfaz está implementada en la rama de revisión. Queda pendiente su aceptación antes de integrar.

Se ha aplicado el método de Roberto Canales Mora, *Desarrollo agéntico de software basado en especificaciones*, versión 1.0, pp. 52–53, 69–71 y 133–135. El [informe de verificación](cierre.md) mantiene separadas la intención aprobada y la revisión de lo construido.

## Problema que resuelve

La portada y las pantallas principales actuales no destacan de un vistazo la próxima jornada ni orientan la acción prioritaria de cada rol desde el móvil. La portada debe responder inmediatamente a dos preguntas: **¿Cuál es el próximo concurso?** y **¿Qué puedo hacer ahora?** El socio verá el estado de su inscripción o el acceso a inscribirse; el administrador verá la ocupación y el acceso directo a la gestión de la jornada. La clasificación por puntos, por peso y la pieza mayor seguirán accesibles debajo.

## Actores afectados

- **Usuario anónimo**: acceso en `/login`.
- **Socio (`Fisherman`)**: cabecera, navegación sin secciones de administración, portada con próximo concurso, estado de su inscripción, resumen real de su temporada, clasificación y pieza mayor.
- **Administrador (`Admin`)**: cabecera, navegación completa con gestión, portada con próximo concurso, plazas ocupadas y enlaces a la gestión existente de concursos y resultados.

## Alcance

- Tema compartido de Mantine y estilos base Embalse (`fishclubalginet-frontend/src/theme/`).
- Recurso vectorial local del paisaje del embalse extraído de `maqueta.html` (`src/assets/embalse-hero.svg`).
- Pantalla de acceso (`src/pages/Login/LoginPage.tsx`), cabecera y navegación (`src/layout/AppLayout.tsx`), y portada adaptada al rol con datos reales y todos los estados (`src/pages/Home/HomePage.tsx`).
- Coherencia heredada por el resto de vistas de perfil, ligas, concursos, resultados y administración mediante el tema compartido, conservando rutas, permisos, contratos HTTP y pruebas existentes.

## Fuera de alcance

- Cambios en backend, base de datos, endpoints, roles o reglas deportivas.
- Nuevo método de acceso, recuperación de contraseña o registro público.
- Creación de un histórico de sorteos o de una simulación de cambio de rol (propios exclusivamente de `maqueta.html`).
- Cancelación de inscripción desde portada para socios (bloqueada por `ANOM-005` en backend).
- Nuevas dependencias de terceros (se mantiene el stack React + Mantine + Tabler actual).

## Referencias de organización de contenidos consultadas

- [Fishing Chaos](https://www.fishingchaos.com/tournaments) destaca pesajes y clasificaciones.
- [SportEasy](https://www.sporteasy.net/es/teams/plans/) reúne calendario, convocatorias y asistencia.

[Requisitos, escenarios y trazabilidad](deltas.md) · [Plan](plan.md) · [Tareas y comprobaciones](tareas.md)
