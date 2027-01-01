# Casos propuestos de [FR-AUTH-008](../changes/004-acceso-correo/deltas.md)

| Situación | Resultado esperado |
|---|---|
| Socio válido, primer uso a los 9 min 59 s | Una sesión de socio |
| A los 10 min exactos o después | Enlace caducado, sin sesión |
| Dos confirmaciones simultáneas | Una única sesión |
| Vista previa automática del correo | Ninguna sesión y enlace aún válido |
| Reenvío autorizado | Solo funciona el enlace más reciente |
| Dirección desconocida, ficha ausente, cuenta bloqueada o con rol administrador | Mismo mensaje público, sin envío ni alta |
| Bloqueo y posterior desbloqueo antes de confirmar | Enlace anterior revocado |
| Límite de solicitudes alcanzado | Sin envío adicional ni revelación de la existencia de la cuenta |
| Varias fichas activas para una misma cuenta | No enviar ni confirmar hasta que administración aclare el vínculo. Las nuevas semillas asignan una sola ficha por cuenta. |
