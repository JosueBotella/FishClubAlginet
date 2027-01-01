# Comprobaciones pendientes

- [ ] Probar primero la denegación del registro público y la conservación del alta administrativa.
- [x] Cubrir los [casos de acceso](../../cases/FR-AUTH-008-acceso-correo.md) con reloj controlado y un remitente de prueba. Verificar el consumo concurrente con almacenamiento relacional.
- [ ] Verificar el recorrido desde el correo en Safari de iOS y Chrome de Android, incluidos reenvío y caducidad.
- [x] Ejecutar las pruebas del backend y frontend, compilar y registrar resultados antes de cerrar el cambio.

## Ensayo aislado con PostgreSQL 16

Se restauró la copia y se comprobó la referencia previa de ambas cuentas, concursos y fotos. Las dos cuentas de demostración tienen dos fichas activas cada una. Se ensayó la vinculación única exclusivamente en la copia temporal. Antes de activar el correo, administración debe confirmar los vínculos correctos. La cola de envío es local al proceso y las solicitudes pendientes se pierden al reiniciar.

Con un receptor HTTPS local en lugar de Brevo, dos confirmaciones simultáneas devolvieron 200 y 400. La reutilización volvió a devolver 400. La petición de envío número 31 en un minuto devolvió 429. El registro público dejó de estar disponible. Se mantienen el alta administrativa y el acceso por contraseña. Quedan pendientes el ensayo del alta administrativa completa, dispositivos reales y entrega en buzón real.

Pasaron 295 pruebas del backend y 124 de interfaz. Compilaron la solución, el migrador y la web.
