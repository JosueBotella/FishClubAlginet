# Plan de implementación

1. Definir los colores, tipografía, foco y dimensiones en `fishclubalginet-frontend/src/theme/theme.ts`. Aplicarlos primero en `layout/AppLayout.tsx` y `pages/Login/LoginPage.tsx`. Mantener el contraste de acciones secundarias, errores y estados deshabilitados.
2. Extraer el paisaje SVG decorativo de [la referencia](maqueta.html) como recurso local. Adaptar `pages/Home/HomePage.tsx` con una tarjeta principal y un bloque de clasificación. Usar una columna en móvil y dos para los bloques secundarios cuando quepan.
3. Reutilizar consultas, permisos y rutas existentes. Verificar de dónde sale la próxima jornada y cómo se resuelven empates de fecha antes de programar la selección. Si falta información, documentar la decisión pendiente sin añadir datos de ejemplo.
4. Revisar perfil, tablas y formularios de gestión. Mantener el alcance de cada rol y la navegación por teclado. Ejecutar [las comprobaciones](tareas.md) antes de cerrar.
