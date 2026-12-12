# Delta 002 — Bloqueo de usuarios y revocación de sesiones JWT (ANOM-001)

## Alcance
Resolución exclusiva de **ANOM-001**:
- Rechazar login de usuarios bloqueados en ASP.NET Core Identity.
- Revocar todos los JWT previamente emitidos al bloquear al usuario, manteniéndolos revocados incluso tras desbloquear.
- Permitir un nuevo login válido tras desbloquear.
- Mantener `options.MapInboundClaims = false` en `JwtBearerOptions`.

## Cambios aplicados

### Application
- `FishClubAlginet.Application/Constants/ApplicationConstants.cs`: añade `ApplicationConstants.Authentication.SecurityStampVersionClaimType = "ssv"`.
- `FishClubAlginet.Application/Abstractions/ITokenSessionValidator.cs`: contrato `IsSessionValidAsync(ClaimsPrincipal? principal)` para validar vigencia de sesión JWT frente a Identity.
- `FishClubAlginet.Application/GlobalUsing.cs`: añade `global using System.Security.Claims;`.

### Infrastructure
- `FishClubAlginet.Infrastructure/Services/SecurityStampVersionHasher.cs`: calcula y verifica en tiempo constante (`CryptographicOperations.FixedTimeEquals`) un hash SHA-256 con separación de dominio y enlace al `userId` (`fishclub:ssv:v1:{userId}:{securityStamp}`) codificado en Base64Url, evitando exponer el `SecurityStamp` en claro dentro del JWT.
- `FishClubAlginet.Infrastructure/Services/UserManagementService.cs`: `BlockUserAsync` activa `LockoutEnabled = true`, asigna `LockoutEnd = DateTimeOffset.MaxValue` y rota `SecurityStamp` con entropía CSPRNG (`RandomNumberGenerator.GetBytes(32)`) en una única llamada atómica a `_userManager.UpdateAsync(user)`, restaurando el estado en memoria si la persistencia falla. `UnblockUserAsync` mantiene el sello rotado para que los JWT anteriores sigan revocados.
- `FishClubAlginet.Infrastructure/Services/AuthService.cs`: `LoginAsync` rechaza usuarios bloqueados mediante `_userManager.IsLockedOutAsync(user)` antes de emitir tokens; `GenerateJwtTokenAsync` garantiza un `SecurityStamp` no vacío y emite el claim hasheado `ssv`.
- `FishClubAlginet.Infrastructure/Services/TokenSessionValidator.cs`: valida consistencia de sujeto (`sub`/`NameIdentifier`), presencia del claim `ssv`, existencia del usuario, ausencia de lockout (`!IsLockedOutAsync`) y coincidencia del hash `ssv` contra el `SecurityStamp` actual en Identity (fail-closed).
- `FishClubAlginet.Infrastructure/GlobalUsing.cs`: añade `global using System.Globalization;` y `global using System.Security.Cryptography;`.

### API
- `FishClubAlginet.API/Program.cs`: registra `ITokenSessionValidator` como `Scoped` y añade `JwtBearerEvents.OnTokenValidated` invocando `IsSessionValidAsync(context.Principal)` (fallando la autenticación si devuelve `false`), manteniendo `options.MapInboundClaims = false`.

### Tests de regresión
- `FishClubAlginet.Tests/Infrastructure/SessionLifecycleTests.cs` y `FishClubAlginet.Tests/GlobalUsing.cs`:
  - Ciclo completo login -> bloqueo (rechazo de login + revocación de JWT) -> desbloqueo (JWT previo sigue revocado) -> nuevo login válido, validando JWT con `MapInboundClaims = false` y preservación del claim `role`.
  - Revocación de múltiples JWT emitidos antes del bloqueo incluso tras desbloquear.
  - Bloqueo de usuarios con `LockoutEnabled = false`.
  - Verificación de rotación atómica de `SecurityStamp` y lockout en una sola llamada `UpdateAsync` y restauración en caso de fallo.
  - Verificación de que el claim `ssv` nunca revela el `SecurityStamp` en claro y rechazo de tokens sin `ssv`, con sello en claro, manipulado o con `sub`/`NameIdentifier` inconsistentes.

## FR-AUTH-001 y FR-AUTH-006 modificados

Cuando se bloquee una cuenta, el sistema DEBERÁ impedir nuevos inicios de sesión y rechazar todas las sesiones anteriores desde la siguiente petición protegida.

**DADO** un usuario conectado en dos dispositivos, **CUANDO** el administrador lo bloquea y luego lo desbloquea, **ENTONCES** ambas sesiones siguen revocadas y el usuario puede iniciar una nueva sesión con credenciales válidas.

Los tokens anteriores al despliegue carecen de versión y requieren iniciar sesión de nuevo. Los cambios de contraseña que roten el sello también invalidan las sesiones.

Verificación local en copia temporal con SDK 10.0.115 y EF InMemory. Compilación de API correcta y 269 pruebas superadas, incluidas siete de regresión.
