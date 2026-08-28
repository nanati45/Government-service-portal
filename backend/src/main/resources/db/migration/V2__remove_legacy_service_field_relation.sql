DO $$
BEGIN
    IF to_regclass('service_fields') IS NOT NULL THEN
        ALTER TABLE service_fields DROP CONSTRAINT IF EXISTS service_fields_government_service_id_fkey;
        ALTER TABLE service_fields DROP COLUMN IF EXISTS government_service_id;
    END IF;
END $$;