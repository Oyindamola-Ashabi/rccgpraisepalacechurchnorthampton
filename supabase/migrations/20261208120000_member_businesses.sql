-- Member Businesses directory
-- Stores businesses owned / operated by Praise Palace church members.
-- Public visitors can read published entries only; staff can read all and write.

CREATE TABLE IF NOT EXISTS public.member_businesses (
  id               uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  business_name    text        NOT NULL,
  slug             text        NOT NULL UNIQUE,
  category         text        NOT NULL DEFAULT 'Other',
  short_description text,
  full_description text,
  website_url      text        NOT NULL,
  linkedin_url     text,
  image_url        text,
  location         text,
  service_area     text,
  member_name      text,
  member_role      text,
  email            text,
  phone            text,
  is_published     boolean     NOT NULL DEFAULT false,
  display_order    integer     NOT NULL DEFAULT 0,
  created_at       timestamptz NOT NULL DEFAULT now(),
  updated_at       timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT member_businesses_website_url_scheme  CHECK (website_url  ~ '^https?://.+'),
  CONSTRAINT member_businesses_linkedin_url_scheme CHECK (linkedin_url IS NULL OR linkedin_url ~ '^https?://.+')
);

GRANT SELECT                       ON public.member_businesses TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.member_businesses TO authenticated;
GRANT ALL                          ON public.member_businesses TO service_role;

ALTER TABLE public.member_businesses ENABLE ROW LEVEL SECURITY;

-- Public visitors: published only
DROP POLICY IF EXISTS "Public reads published member businesses" ON public.member_businesses;
CREATE POLICY "Public reads published member businesses" ON public.member_businesses
  FOR SELECT TO anon USING (is_published = true);

-- Signed-in: published, plus all if staff
DROP POLICY IF EXISTS "Staff reads all member businesses" ON public.member_businesses;
CREATE POLICY "Staff reads all member businesses" ON public.member_businesses
  FOR SELECT TO authenticated USING (is_published = true OR private.is_staff(auth.uid()));

-- Staff can create
DROP POLICY IF EXISTS "Staff inserts member businesses" ON public.member_businesses;
CREATE POLICY "Staff inserts member businesses" ON public.member_businesses
  FOR INSERT TO authenticated WITH CHECK (private.is_staff(auth.uid()));

-- Staff can edit
DROP POLICY IF EXISTS "Staff updates member businesses" ON public.member_businesses;
CREATE POLICY "Staff updates member businesses" ON public.member_businesses
  FOR UPDATE TO authenticated
  USING  (private.is_staff(auth.uid()))
  WITH CHECK (private.is_staff(auth.uid()));

-- Admins (and super_admin) can delete
DROP POLICY IF EXISTS "Admins delete member businesses" ON public.member_businesses;
CREATE POLICY "Admins delete member businesses" ON public.member_businesses
  FOR DELETE TO authenticated USING (
    private.has_role(auth.uid(), 'super_admin'::app_role)
    OR private.has_role(auth.uid(), 'admin'::app_role)
  );

-- Auto-maintain updated_at
DROP TRIGGER IF EXISTS member_businesses_updated_at ON public.member_businesses;
CREATE TRIGGER member_businesses_updated_at
  BEFORE UPDATE ON public.member_businesses
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
