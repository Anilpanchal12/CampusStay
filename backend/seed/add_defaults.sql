DO $$ 
DECLARE
    t_name text;
BEGIN
    FOR t_name IN (SELECT table_name FROM information_schema.columns WHERE column_name = 'created_at') LOOP
        EXECUTE format('ALTER TABLE %I ALTER COLUMN created_at SET DEFAULT CURRENT_TIMESTAMP;', t_name);
    END LOOP;
    FOR t_name IN (SELECT table_name FROM information_schema.columns WHERE column_name = 'updated_at') LOOP
        EXECUTE format('ALTER TABLE %I ALTER COLUMN updated_at SET DEFAULT CURRENT_TIMESTAMP;', t_name);
    END LOOP;
END $$;
