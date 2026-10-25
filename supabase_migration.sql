-- Malazar Perfume Store: Additive Migration for Per-Size Pricing and Offers
-- Run this script in the Supabase SQL Editor for your project.

-- 1. Add additive columns to product_sizes table if they do not exist
ALTER TABLE IF EXISTS product_sizes
  ADD COLUMN IF NOT EXISTS old_price NUMERIC NULL,
  ADD COLUMN IF NOT EXISTS is_offer BOOLEAN DEFAULT false;

-- 2. Create or replace sync_product_sizes RPC function (SECURITY INVOKER)
CREATE OR REPLACE FUNCTION sync_product_sizes(p_product_id UUID, p_sizes JSONB)
RETURNS VOID
LANGUAGE plpgsql
SECURITY INVOKER
AS $$
BEGIN
  DELETE FROM product_sizes WHERE product_id = p_product_id;
  
  IF p_sizes IS NOT NULL AND jsonb_array_length(p_sizes) > 0 THEN
    INSERT INTO product_sizes (product_id, size, price, old_price, is_offer)
    SELECT
      p_product_id,
      (elem->>'size')::text,
      (elem->>'price')::numeric,
      NULLIF(elem->>'oldPrice', '')::numeric,
      COALESCE((elem->>'isOffer')::boolean, false)
    FROM jsonb_array_elements(p_sizes) AS elem;
  END IF;
END;
$$;
