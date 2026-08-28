DO $$
BEGIN
    IF to_regclass('government_services') IS NOT NULL THEN
        CREATE TABLE IF NOT EXISTS service_versions (
            id BIGSERIAL PRIMARY KEY,
            service_id BIGINT NOT NULL REFERENCES government_services(id),
            version_number INTEGER NOT NULL,
            status VARCHAR(20) NOT NULL,
            created_at TIMESTAMP NOT NULL,
            published_at TIMESTAMP,
            CONSTRAINT uk_service_version_number UNIQUE (service_id, version_number)
        );

        CREATE TABLE IF NOT EXISTS form_steps (
            id BIGSERIAL PRIMARY KEY,
            service_version_id BIGINT NOT NULL REFERENCES service_versions(id),
            title VARCHAR(255) NOT NULL,
            description VARCHAR(2000),
            display_order INTEGER NOT NULL
        );
    END IF;

    IF to_regclass('service_fields') IS NOT NULL THEN
        CREATE TABLE IF NOT EXISTS field_options (
            id BIGSERIAL PRIMARY KEY,
            field_id BIGINT NOT NULL REFERENCES service_fields(id),
            label VARCHAR(255) NOT NULL,
            value VARCHAR(255) NOT NULL,
            display_order INTEGER NOT NULL
        );

        ALTER TABLE service_fields ADD COLUMN IF NOT EXISTS step_id BIGINT;
        ALTER TABLE service_fields ADD COLUMN IF NOT EXISTS field_key VARCHAR(255);
        ALTER TABLE service_fields ADD COLUMN IF NOT EXISTS label VARCHAR(255);
        ALTER TABLE service_fields ADD COLUMN IF NOT EXISTS help_text VARCHAR(2000);
        ALTER TABLE service_fields ADD COLUMN IF NOT EXISTS validation_config TEXT;

        UPDATE service_fields
        SET field_key = COALESCE(NULLIF(field_key, ''), field_name),
            label = COALESCE(NULLIF(label, ''), field_name)
        WHERE field_key IS NULL OR label IS NULL;
    END IF;
END $$;