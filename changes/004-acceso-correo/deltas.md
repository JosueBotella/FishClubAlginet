# Cambio 004 · Acceso de socios

Base técnica `c6bf688`. Resuelve la decisión de alta de PREG-002. Canal aprobado por Josué. Los detalles de caducidad, reenvíos y compatibilidad quedan propuestos para revisión.

## Modificados

### FR-AUTH-002 — Alta administrativa

Cuando se solicite el alta de un socio, el sistema DEBERÁ reservar al administrador la creación de la cuenta y su vinculación a la ficha correspondiente.

**DADO** un visitante sin cuenta, **CUANDO** solicite el registro público, **ENTONCES** no se creará ningún usuario ni se emitirá una sesión.

## Añadidos

### FR-AUTH-008 — Entrar al club desde el correo

Cuando un socio activo con ficha vinculada y sin privilegios administrativos solicite acceso, el sistema DEBERÁ enviar a su dirección registrada un enlace de un solo uso, con una vigencia propuesta de diez minutos. La pantalla mostrará el mismo mensaje para todas las direcciones con formato válido.

**DADO** un socio que abre el correo en el móvil, **CUANDO** pulse «Entrar al club» y confirme el acceso en la web, **ENTONCES** accederá a su perfil sin introducir contraseña ni copiar códigos. La simple previsualización del enlace no consumirá el acceso.

**DADO** un enlace usado, caducado o revocado, **CUANDO** se intente confirmar el acceso, **ENTONCES** no se abrirá una sesión y se ofrecerá solicitar otro enlace.

**DADA** una cuenta bloqueada después del envío, **CUANDO** se intente utilizar el enlace anterior incluso después del desbloqueo, **ENTONCES** el sistema rechazará el acceso. Se mantiene la revocación del cambio 002.

[Casos límite](../../cases/FR-AUTH-008-acceso-correo.md)
