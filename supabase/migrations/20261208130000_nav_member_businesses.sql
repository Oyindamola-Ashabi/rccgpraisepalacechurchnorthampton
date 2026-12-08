-- Add Member Businesses to the managed header navigation (Connect dropdown).
-- Uses a conditional insert so it is safe to re-run.
INSERT INTO public.nav_items (parent_id, label, href, link_type, is_external, is_visible, sort_order, location)
SELECT
  '77fb4c71-96fb-48ba-a596-1b7177f155a7',
  'Member Businesses',
  '/member-businesses',
  'internal',
  false,
  true,
  5,
  'header'
WHERE NOT EXISTS (
  SELECT 1 FROM public.nav_items
  WHERE parent_id = '77fb4c71-96fb-48ba-a596-1b7177f155a7'
    AND label = 'Member Businesses'
    AND location = 'header'
);
