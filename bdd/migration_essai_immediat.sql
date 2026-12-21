-- Un nouveau compte est actif dès l'inscription, pour un essai de 7 jours, sans validation par un administrateur.
-- A exécuter dans le SQL Editor de Supabase. Relançable sans risque. Les comptes existants ne changent pas.
BEGIN;

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO public.users (id, email, full_name, phone, role, subscription_tier, is_active, subscription_starts_at, subscription_ends_at)
    VALUES (
        NEW.id,
        NEW.email,
        COALESCE(
            NEW.raw_user_meta_data->>'full_name',
            NEW.raw_user_meta_data->>'name',
            SPLIT_PART(NEW.email, '@', 1),
            'Utilisateur'
        ),
        NEW.raw_user_meta_data->>'phone',
        'owner',
        'demo',
        true,
        NOW(),
        NOW() + INTERVAL '7 days'
    )
    ON CONFLICT (id) DO UPDATE SET
        email = EXCLUDED.email,
        full_name = EXCLUDED.full_name,
        updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

CREATE OR REPLACE FUNCTION protect_user_privileged_columns()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
    -- service_role, admin, trigger d'inscription (supabase_auth_admin) et acces direct : pas de restriction
    IF COALESCE(auth.role(), '') = 'service_role'
       OR session_user NOT IN ('authenticator', 'anon', 'authenticated')
       OR is_admin_user() THEN
        RETURN NEW;
    END IF;

    IF TG_OP = 'INSERT' THEN
        NEW.role := 'owner';
        NEW.status := 'active';
        NEW.is_active := true;
        NEW.subscription_tier := 'demo';
        NEW.subscription_status := 'active';
        NEW.subscription_starts_at := NOW();
        NEW.subscription_ends_at := NOW() + INTERVAL '7 days';
        RETURN NEW;
    END IF;

    IF NEW.role IS DISTINCT FROM OLD.role
       OR NEW.status IS DISTINCT FROM OLD.status
       OR NEW.is_active IS DISTINCT FROM OLD.is_active
       OR NEW.subscription_tier IS DISTINCT FROM OLD.subscription_tier
       OR NEW.subscription_status IS DISTINCT FROM OLD.subscription_status
       OR NEW.subscription_starts_at IS DISTINCT FROM OLD.subscription_starts_at
       OR NEW.subscription_ends_at IS DISTINCT FROM OLD.subscription_ends_at THEN
        RAISE EXCEPTION 'Modification du role, du statut ou de l''abonnement reservee aux administrateurs'
            USING ERRCODE = '42501';
    END IF;
    RETURN NEW;
END;
$$;

COMMIT;
