# Pesaje en gramos y kilos

Decisión del club. Gramos por defecto. Se puede elegir kg y se muestra la equivalencia antes de guardar. Aplica al mínimo de pieza mayor en creación y resultados, al peso total y a la mayor captura. La API conserva gramos enteros.

- En g, 2500 y 2.500 son 2500 g. El punto agrupa miles en bloques de tres. Una coma o un grupo incompleto como 2.5 impide guardar y sugiere elegir kg.
- En kg, 2,5 y 2.5 equivalen a 2500 g. Se admiten hasta tres decimales y un único separador. Los valores se muestran en formato español. Cambiar de unidad conserva el peso válido.
- Un campo opcional vacío elimina el mínimo o la pieza. Un total vacío, un mínimo no positivo, un valor negativo o fuera de rango, caracteres extraños y fracciones de gramo impiden guardar. Nunca convertir un error en cero o en vacío.
- Si no asistió se registra cero sin pieza. Una pieza no puede superar el total. El servidor rechazará cambios de peso en resultados validados y cantidades imposibles sin alterar el acta.
- Verificar los casos de auditoría, la conversión en ambos sentidos, mensajes visibles, teclado decimal y controles táctiles a 320 px. El recálculo de la clasificación en borrador requiere una decisión independiente.
