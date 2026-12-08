import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Loader2, Plus } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { canManage, isStaff, useAdminSession } from "@/lib/admin-auth";
import {
  AdminHeading,
  Alert,
  DeleteButton,
  Field,
  ImageField,
  SaveButton,
  TextArea,
  Toggle,
} from "@/components/admin/cms-ui";
import { BUSINESS_CATEGORIES, slugify, type MemberBusiness } from "@/lib/cms";

export const Route = createFileRoute("/admin/member-businesses")({
  ssr: false,
  component: AdminMemberBusinessesPage,
});

const EMPTY_DRAFT = {
  business_name: "",
  category: "Other",
  website_url: "",
};

function AdminMemberBusinessesPage() {
  const { roles } = useAdminSession();
  const editable = isStaff(roles);
  const canDelete = canManage(roles);
  const [rows, setRows] = useState<MemberBusiness[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [draft, setDraft] = useState(EMPTY_DRAFT);
  const [creating, setCreating] = useState(false);

  async function load() {
    setLoading(true);
    const { data, error: err } = await supabase
      .from("member_businesses" as any)
      .select("*")
      .order("display_order")
      .order("business_name");
    if (err) setError(err.message);
    else {
      setError(null);
      setRows((data as any[]) ?? []);
    }
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  function validateUrl(url: string): string | null {
    if (!url.trim()) return "Website URL is required.";
    try {
      const u = new URL(url.trim());
      if (u.protocol !== "https:" && u.protocol !== "http:") return "Only http:// and https:// links are allowed.";
    } catch {
      return "Please enter a valid URL including https://.";
    }
    return null;
  }

  async function create(e: React.FormEvent) {
    e.preventDefault();
    if (creating || !draft.business_name.trim()) return;
    const urlErr = validateUrl(draft.website_url);
    if (urlErr) {
      setError(urlErr);
      return;
    }
    setCreating(true);
    const slug = slugify(draft.business_name);
    const { error: err } = await supabase.from("member_businesses" as any).insert({
      business_name: draft.business_name.trim(),
      slug,
      category: draft.category,
      website_url: draft.website_url.trim(),
      display_order: rows.length,
    });
    setCreating(false);
    if (err) {
      setError(
        err.message.includes("unique")
          ? `A business with the name "${draft.business_name}" already exists. Please use a different name.`
          : "Could not add business: " + err.message,
      );
      return;
    }
    setError(null);
    setDraft(EMPTY_DRAFT);
    load();
  }

  return (
    <div>
      <AdminHeading
        title="Member Businesses"
        description="Add, edit and publish the businesses owned or run by members of Praise Palace. Only published businesses appear on the public directory."
      />
      <Alert error={error} />

      {loading ? (
        <div className="mt-10 flex justify-center">
          <Loader2 className="h-6 w-6 animate-spin text-[#E13495]" />
        </div>
      ) : (
        <ul className="mt-6 space-y-4">
          {rows.length === 0 && (
            <p className="text-sm text-muted-foreground">
              No businesses yet — add the first one below.
            </p>
          )}
          {rows.map((biz) => (
            <BusinessCard
              key={biz.id}
              business={biz}
              editable={editable}
              canDelete={canDelete}
              onChanged={load}
              onError={setError}
            />
          ))}
        </ul>
      )}

      {editable && (
        <form
          onSubmit={create}
          className="mt-8 rounded-2xl bg-card p-6 shadow-card ring-1 ring-black/5"
        >
          <h2 className="font-display text-lg font-bold">Add a business</h2>
          <div className="mt-4 flex flex-wrap items-end gap-3">
            <div className="min-w-[220px] flex-1">
              <Field
                label="Business name"
                value={draft.business_name}
                onChange={(v) => setDraft({ ...draft, business_name: v })}
                required
                placeholder="e.g. Acme Consulting Ltd"
              />
            </div>
            <div className="min-w-[200px]">
              <label className="block">
                <span className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                  Category
                </span>
                <select
                  value={draft.category}
                  onChange={(e) => setDraft({ ...draft, category: e.target.value })}
                  className="mt-1 w-full rounded-xl border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#E13495]"
                >
                  {BUSINESS_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            <div className="min-w-[220px] flex-1">
              <Field
                label="Website URL"
                value={draft.website_url}
                onChange={(v) => setDraft({ ...draft, website_url: v })}
                required
                placeholder="https://example.com"
                type="url"
              />
            </div>
            <button
              type="submit"
              disabled={creating}
              className="inline-flex items-center gap-2 rounded-full gradient-brand px-5 py-2.5 text-sm font-semibold text-white shadow-elegant disabled:opacity-60"
            >
              {creating ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Plus className="h-4 w-4" />
              )}
              Add business
            </button>
          </div>
        </form>
      )}
    </div>
  );
}

type BusinessCardProps = {
  business: MemberBusiness;
  editable: boolean;
  canDelete: boolean;
  onChanged: () => void;
  onError: (m: string | null) => void;
};

function BusinessCard({ business, editable, canDelete, onChanged, onError }: BusinessCardProps) {
  const [form, setForm] = useState({ ...business });
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  function set<K extends keyof typeof form>(k: K, v: (typeof form)[K]) {
    setForm((f) => ({ ...f, [k]: v }));
    setSaved(false);
  }

  function validateUrl(url: string, label: string): string | null {
    if (!url.trim()) return null;
    try {
      const u = new URL(url.trim());
      if (u.protocol !== "https:" && u.protocol !== "http:")
        return `${label}: only http:// and https:// links are allowed.`;
    } catch {
      return `${label}: please enter a valid URL including https://.`;
    }
    return null;
  }

  async function save() {
    if (saving) return;
    if (!form.website_url.trim()) {
      onError("Website URL is required.");
      return;
    }
    const websiteErr = validateUrl(form.website_url, "Website URL");
    if (websiteErr) { onError(websiteErr); return; }
    const linkedinErr = form.linkedin_url ? validateUrl(form.linkedin_url, "LinkedIn URL") : null;
    if (linkedinErr) { onError(linkedinErr); return; }

    setSaving(true);
    const { error } = await supabase
      .from("member_businesses" as any)
      .update({
        business_name: form.business_name.trim(),
        slug: form.slug || slugify(form.business_name),
        category: form.category,
        short_description: form.short_description?.trim() || null,
        full_description: form.full_description?.trim() || null,
        website_url: form.website_url.trim(),
        linkedin_url: form.linkedin_url?.trim() || null,
        image_url: form.image_url?.trim() || null,
        location: form.location?.trim() || null,
        service_area: form.service_area?.trim() || null,
        member_name: form.member_name?.trim() || null,
        member_role: form.member_role?.trim() || null,
        email: form.email?.trim() || null,
        phone: form.phone?.trim() || null,
        is_published: form.is_published,
        display_order: Number(form.display_order) || 0,
      })
      .eq("id", business.id);
    setSaving(false);
    if (error) onError("Could not save: " + error.message);
    else {
      onError(null);
      setSaved(true);
    }
  }

  return (
    <li className="rounded-2xl bg-card p-6 shadow-card ring-1 ring-black/5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <h3 className="font-display text-lg font-bold">{business.business_name}</h3>
          {business.is_published ? (
            <span className="rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-emerald-700">
              Published
            </span>
          ) : (
            <span className="rounded-full bg-muted px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
              Draft
            </span>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Toggle
            label="Published"
            checked={form.is_published}
            onChange={(v) => set("is_published", v)}
            disabled={!editable}
          />
          {canDelete && (
            <DeleteButton
              confirmText={`Delete the business "${business.business_name}"? This cannot be undone.`}
              onConfirm={async () => {
                const { error } = await supabase
                  .from("member_businesses" as any)
                  .delete()
                  .eq("id", business.id);
                if (error) onError(error.message);
                else onChanged();
              }}
            />
          )}
        </div>
      </div>

      {/* Business details */}
      <div className="mt-4 space-y-1 mb-2">
        <p className="text-xs font-semibold uppercase tracking-widest text-[#E13495]">Business Details</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field
          label="Business name"
          value={form.business_name}
          onChange={(v) => set("business_name", v)}
          disabled={!editable}
          required
        />
        <label className="block">
          <span className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
            Category
          </span>
          <select
            value={form.category}
            onChange={(e) => set("category", e.target.value)}
            disabled={!editable}
            className="mt-1 w-full rounded-xl border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#E13495] disabled:opacity-70"
          >
            {BUSINESS_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </label>
        <Field
          label="Location"
          value={form.location ?? ""}
          onChange={(v) => set("location", v)}
          disabled={!editable}
          placeholder="e.g. Northampton"
        />
        <Field
          label="Service area"
          value={form.service_area ?? ""}
          onChange={(v) => set("service_area", v)}
          disabled={!editable}
          placeholder="e.g. UK-wide, East Midlands"
        />
      </div>
      <div className="mt-4 space-y-4">
        <TextArea
          label="Short description"
          rows={2}
          value={form.short_description ?? ""}
          onChange={(v) => set("short_description", v)}
          disabled={!editable}
          placeholder="A brief one or two sentence summary shown on the directory card."
        />
        <TextArea
          label="Full description (optional)"
          rows={3}
          value={form.full_description ?? ""}
          onChange={(v) => set("full_description", v)}
          disabled={!editable}
          placeholder="A longer description — not currently shown on the public directory but useful for records."
        />
      </div>

      {/* Online presence */}
      <div className="mt-6 space-y-1 mb-2">
        <p className="text-xs font-semibold uppercase tracking-widest text-[#E13495]">Online Presence</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field
          label="Website URL"
          value={form.website_url}
          onChange={(v) => set("website_url", v)}
          disabled={!editable}
          required
          placeholder="https://example.com"
          type="url"
        />
        <Field
          label="LinkedIn URL (optional)"
          value={form.linkedin_url ?? ""}
          onChange={(v) => set("linkedin_url", v)}
          disabled={!editable}
          placeholder="https://linkedin.com/company/…"
          type="url"
        />
      </div>

      {/* Member information */}
      <div className="mt-6 space-y-1 mb-2">
        <p className="text-xs font-semibold uppercase tracking-widest text-[#E13495]">Member Information</p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field
          label="Member name (optional)"
          value={form.member_name ?? ""}
          onChange={(v) => set("member_name", v)}
          disabled={!editable}
          placeholder="Displayed publicly if entered"
          hint="Only enter this if the member has consented to being named publicly."
        />
        <Field
          label="Role / title (optional)"
          value={form.member_role ?? ""}
          onChange={(v) => set("member_role", v)}
          disabled={!editable}
          placeholder="e.g. Founder & CEO"
        />
        <Field
          label="Contact email (optional)"
          value={form.email ?? ""}
          onChange={(v) => set("email", v)}
          disabled={!editable}
          type="email"
          hint="Not shown publicly — for admin records only."
        />
        <Field
          label="Contact phone (optional)"
          value={form.phone ?? ""}
          onChange={(v) => set("phone", v)}
          disabled={!editable}
          hint="Not shown publicly — for admin records only."
        />
      </div>

      {/* Media */}
      <div className="mt-6 space-y-1 mb-2">
        <p className="text-xs font-semibold uppercase tracking-widest text-[#E13495]">Logo / Image</p>
      </div>
      <ImageField
        label="Business logo or image"
        value={form.image_url ?? ""}
        onChange={(v) => set("image_url", v)}
        disabled={!editable}
        hint="Upload a logo, photo or flyer. JPEG, PNG or WebP recommended."
      />

      {/* Publishing */}
      <div className="mt-6 space-y-1 mb-2">
        <p className="text-xs font-semibold uppercase tracking-widest text-[#E13495]">Publishing</p>
      </div>
      <div className="flex flex-wrap items-center gap-6">
        <Toggle
          label="Published — visible on the public directory"
          checked={form.is_published}
          onChange={(v) => set("is_published", v)}
          disabled={!editable}
        />
        <div className="w-28">
          <Field
            label="Display order"
            type="number"
            value={String(form.display_order)}
            onChange={(v) => set("display_order", Number(v) || 0)}
            disabled={!editable}
            hint="Lower numbers appear first."
          />
        </div>
      </div>

      {editable && (
        <div className="mt-6">
          <SaveButton saving={saving} saved={saved} onClick={save} />
        </div>
      )}
    </li>
  );
}
