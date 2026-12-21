-- Les commandes ne sont plus lisibles ni annulables par n'importe qui avec la clé publique.
-- A exécuter dans le SQL Editor de Supabase, avec la version de l'application qui utilise ces fonctions.
-- Relançable sans risque.
BEGIN;

DROP POLICY IF EXISTS "Clients read recent orders" ON orders;
DROP POLICY IF EXISTS "Clients cancel pending orders" ON orders;

CREATE OR REPLACE FUNCTION public.order_accepts_items(p_order_id UUID)
RETURNS BOOLEAN LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
    SELECT EXISTS (SELECT 1 FROM orders WHERE id = p_order_id AND status = 'pending' AND created_at > NOW() - INTERVAL '10 minutes');
$$;

DROP POLICY IF EXISTS "Order item creation" ON order_items;
CREATE POLICY "Order item creation" ON order_items
    FOR INSERT TO anon, authenticated WITH CHECK (order_accepts_items(order_id));

-- Le client connaît l'identifiant (aléatoire) de sa commande et rien d'autre
CREATE OR REPLACE FUNCTION public.client_order_status(p_order_id UUID)
RETURNS TEXT LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
    SELECT status::TEXT FROM orders WHERE id = p_order_id AND created_at > NOW() - INTERVAL '24 hours';
$$;

CREATE OR REPLACE FUNCTION public.client_cancel_order(p_order_id UUID)
RETURNS BOOLEAN LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
    UPDATE orders SET status = 'cancelled', updated_at = NOW()
    WHERE id = p_order_id AND status = 'pending' AND created_at > NOW() - INTERVAL '24 hours';
    RETURN FOUND;
END;
$$;

-- Commandes de l'établissement du membre connecté par PIN (p_order_id pour une seule)
CREATE OR REPLACE FUNCTION public.staff_orders(p_token UUID, p_order_id UUID DEFAULT NULL)
RETURNS JSON LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
DECLARE
    v_est_id UUID;
BEGIN
    SELECT s.establishment_id INTO v_est_id
    FROM staff_sessions ss JOIN staff s ON s.id = ss.staff_id
    WHERE ss.token = p_token AND ss.expires_at > NOW() AND s.is_active = TRUE;

    IF v_est_id IS NULL THEN
        RAISE EXCEPTION 'Session du personnel invalide ou expirée' USING ERRCODE = '28000';
    END IF;

    RETURN COALESCE((
        SELECT json_agg(row_to_json(r) ORDER BY r.created_at DESC)
        FROM (
            SELECT o.*,
                (SELECT json_build_object('id', t.id, 'table_number', t.table_number, 'type', t.type,
                        'section_name', t.section_name, 'floor_level', t.floor_level, 'capacity', t.capacity)
                   FROM tables t WHERE t.id = o.table_id) AS tables,
                COALESCE((SELECT json_agg(json_build_object(
                        'id', i.id, 'quantity', i.quantity, 'unit_price', i.unit_price, 'notes', i.notes,
                        'products', CASE WHEN p.id IS NULL THEN NULL ELSE json_build_object(
                            'id', p.id, 'name', p.name, 'description', p.description, 'price', p.price, 'image_url', p.image_url) END))
                    FROM order_items i LEFT JOIN products p ON p.id = i.product_id
                    WHERE i.order_id = o.id), '[]'::json) AS items
            FROM orders o
            WHERE o.establishment_id = v_est_id AND (p_order_id IS NULL OR o.id = p_order_id)
            ORDER BY o.created_at DESC
            LIMIT 50
        ) r
    ), '[]'::json);
END;
$$;

REVOKE EXECUTE ON FUNCTION public.order_accepts_items(UUID), public.client_order_status(UUID),
    public.client_cancel_order(UUID), public.staff_orders(UUID, UUID) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.order_accepts_items(UUID), public.client_order_status(UUID),
    public.client_cancel_order(UUID), public.staff_orders(UUID, UUID) TO anon, authenticated;

-- Temps réel : la base signale qu'une commande a changé, sans diffuser son contenu.
-- L'application relit ensuite les données avec ses propres droits.
CREATE OR REPLACE FUNCTION public.broadcast_order_change()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
    v_order_id UUID;
    v_est_id UUID;
BEGIN
    IF TG_TABLE_NAME = 'orders' THEN
        v_order_id := CASE WHEN TG_OP = 'DELETE' THEN OLD.id ELSE NEW.id END;
        v_est_id := CASE WHEN TG_OP = 'DELETE' THEN OLD.establishment_id ELSE NEW.establishment_id END;
    ELSE
        SELECT id, establishment_id INTO v_order_id, v_est_id FROM orders WHERE id = NEW.order_id;
    END IF;

    PERFORM realtime.send('{}'::jsonb, 'change', 'orders:' || v_est_id, FALSE);
    PERFORM realtime.send('{}'::jsonb, 'change', 'order:' || v_order_id, FALSE);
    RETURN NULL;
END;
$$;

DROP TRIGGER IF EXISTS orders_broadcast ON orders;
CREATE TRIGGER orders_broadcast AFTER INSERT OR UPDATE OR DELETE ON orders
    FOR EACH ROW EXECUTE FUNCTION public.broadcast_order_change();
DROP TRIGGER IF EXISTS order_items_broadcast ON order_items;
CREATE TRIGGER order_items_broadcast AFTER INSERT ON order_items
    FOR EACH ROW EXECUTE FUNCTION public.broadcast_order_change();

COMMIT;
