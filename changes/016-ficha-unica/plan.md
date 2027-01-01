# Una cuenta por ficha de pescador

Cada cuenta puede vincularse a una única ficha, incluidas las bajas. Se permiten varias fichas sin cuenta. La migración debe fallar ante vínculos ambiguos para que administración decida cómo resolverlos.

En la base local se conserva el vínculo de administración con la ficha 26 y el de socio con la 2. Se desvinculan 1 y 25 sin eliminar fichas ni alterar fotos, inscripciones o resultados. Los nuevos datos de demostración deben reproducir esta asignación sin sobrescribir vínculos previos.

Verificar la copia restaurada, repetir la inicialización, comprobar la inscripción de la ficha 2 y ensayar en transacción que PostgreSQL rechaza un vínculo repetido.
