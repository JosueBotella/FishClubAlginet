-- Ejecutar en la copia de ensayo con psql -v ON_ERROR_STOP=1.
BEGIN;
DO $$
DECLARE
    next_id int;
BEGIN
    IF (SELECT count(*) FROM "Leagues") <> 1 OR (SELECT count(*) FROM "Competitions") <> 5
        OR (SELECT count(*) FROM "Fishermen") <> 52 OR (SELECT count(*) FROM "CompetitionResults") <> 1
        OR (SELECT count(*) FROM "AspNetUsers") <> 2 OR (SELECT count(*) FROM "AspNetUserRoles") <> 3
        THEN RAISE EXCEPTION 'La copia de ensayo no coincide con el inventario'; END IF;
    INSERT INTO "AspNetUserClaims" ("UserId", "ClaimType", "ClaimValue")
        SELECT "Id", 'test', 'test' FROM "AspNetUsers" LIMIT 1 RETURNING "Id" INTO next_id;
    IF next_id IS NULL THEN RAISE EXCEPTION 'Fallo de identidad'; END IF;
    IF nextval(pg_get_serial_sequence('"Fishermen"', 'Id')) <= (SELECT max("Id") FROM "Fishermen")
        THEN RAISE EXCEPTION 'Secuencia no sincronizada'; END IF;
END $$;
ROLLBACK;
