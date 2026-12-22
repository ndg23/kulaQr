-- Ajoute le rôle « caissier » au personnel.
-- A exécuter dans le SQL Editor de Supabase, après migration_complete.sql. Relançable sans risque.
BEGIN;

ALTER TABLE staff DROP CONSTRAINT IF EXISTS staff_role_check;
ALTER TABLE staff ADD CONSTRAINT staff_role_check
    CHECK (role IN ('manager', 'staff', 'waiter', 'kitchen', 'cashier'));

CREATE OR REPLACE FUNCTION create_staff_pin(
  p_username TEXT,
  p_establishment_id UUID,
  p_role TEXT DEFAULT 'staff'
)
RETURNS JSONB AS $$
DECLARE
  new_pin VARCHAR(4);
  pin_exists BOOLEAN;
  new_id UUID;
BEGIN
  -- Vérifier que le rôle est valide
  IF p_role NOT IN ('waiter', 'kitchen', 'staff', 'manager', 'cashier') THEN
    RAISE EXCEPTION 'Rôle invalide. Les valeurs autorisées sont: waiter, kitchen, staff, manager, cashier';
  END IF;

  -- Générer un PIN unique pour cet établissement
  LOOP
    new_pin := generate_random_pin();
    
    -- Vérifier si le PIN existe déjà pour cet établissement
    SELECT EXISTS (
      SELECT 1 FROM staff 
      WHERE establishment_id = p_establishment_id AND pin = new_pin
    ) INTO pin_exists;
    
    EXIT WHEN NOT pin_exists;
  END LOOP;
  
  -- Insérer le nouveau membre avec PIN
  INSERT INTO staff (
    username,
    establishment_id,
    pin,
    role,
    is_active
  ) VALUES (
    p_username,
    p_establishment_id,
    new_pin,
    p_role,
    true
  ) RETURNING id INTO new_id;
  
  -- Retourner les informations
  RETURN jsonb_build_object(
    'id', new_id,
    'username', p_username,
    'pin', new_pin,
    'role', p_role
  );
END;
$$ LANGUAGE plpgsql;

COMMIT;
