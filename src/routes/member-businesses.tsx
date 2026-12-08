import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Search, ExternalLink, Linkedin, MapPin, Building2 } from "lucide-react";
import { PageHero, Section, SectionHeader } from "@/components/section-ui";
import { usePublishedMemberBusinesses, type MemberBusiness, BUSINESS_CATEGORIES } from "@/lib/cms";
import { Skeleton } from "@/components/ui/skeleton";

export const Route = createFileRoute("/member-businesses")({
  head: () => ({
    meta: [
      { title: "Member Businesses | RCCG Praise Palace Northampton" },
      {
        name: "description",
        content:
          "Discover businesses, professionals and organisations connected to the Praise Palace church community in Northampton.",
      },
      { property: "og:title", content: "Member Businesses | RCCG Praise Palace Northampton" },
      {
        property: "og:description",
        content:
          "Discover businesses, professionals and organisations connected to the Praise Palace church community in Northampton.",
      },
      { property: "og:type", content: "website" },
    ],
    links: [{ rel: "canonical", href: "/member-businesses" }],
  }),
  component: MemberBusinessesPage,
});

function safeWebsiteUrl(url: string): string | null {
  try {
    const u = new URL(url);
    if (u.protocol !== "https:" && u.protocol !== "http:") return null;
    return u.toString();
  } catch {
    return null;
  }
}

function MemberBusinessesPage() {
  const { rows: businesses, loading } = usePublishedMemberBusinesses();
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState<string>("All");

  const categories = useMemo(() => {
    const used = new Set(businesses.map((b) => b.category).filter(Boolean));
    return ["All", ...BUSINESS_CATEGORIES.filter((c) => used.has(c))];
  }, [businesses]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return businesses.filter((b) => {
      const matchesCategory = activeCategory === "All" || b.category === activeCategory;
      if (!matchesCategory) return false;
      if (!q) return true;
      return (
        b.business_name.toLowerCase().includes(q) ||
        (b.short_description ?? "").toLowerCase().includes(q) ||
        (b.category ?? "").toLowerCase().includes(q) ||
        (b.location ?? "").toLowerCase().includes(q) ||
        (b.service_area ?? "").toLowerCase().includes(q)
      );
    });
  }, [businesses, search, activeCategory]);

  return (
    <>
      <PageHero
        eyebrow="OUR CHURCH COMMUNITY"
        title="Discover Businesses Within Our Church Family"
        subtitle="Meet the businesses, professionals and organisations connected to the Praise Palace community — and support one another by shopping, partnering and connecting."
      />

      <Section>
        {/* Search */}
        <div className="mx-auto mb-8 max-w-xl">
          <div className="relative">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search businesses…"
              aria-label="Search member businesses"
              className="w-full rounded-full border bg-background py-3 pl-11 pr-5 text-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-[#E13495]"
            />
          </div>
        </div>

        {/* Category filters */}
        {categories.length > 1 && (
          <div className="mb-10 flex flex-wrap justify-center gap-2">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`rounded-full border px-4 py-1.5 text-sm font-medium transition ${
                  activeCategory === cat
                    ? "gradient-brand border-transparent text-white shadow-sm"
                    : "hover:border-[#E13495] hover:text-[#E13495]"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        )}

        {/* Results */}
        {loading ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <Skeleton key={i} className="h-72 rounded-2xl" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <EmptyState hasSearch={search.trim().length > 0 || activeCategory !== "All"} />
        ) : (
          <>
            {(search.trim() || activeCategory !== "All") && (
              <p className="mb-6 text-center text-sm text-muted-foreground">
                {filtered.length} {filtered.length === 1 ? "business" : "businesses"} found
              </p>
            )}
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {filtered.map((biz) => (
                <BusinessCard key={biz.id} business={biz} />
              ))}
            </div>
          </>
        )}
      </Section>
    </>
  );
}

function BusinessCard({ business: b }: { business: MemberBusiness }) {
  const websiteHref = safeWebsiteUrl(b.website_url);
  const linkedinHref = b.linkedin_url ? safeWebsiteUrl(b.linkedin_url) : null;

  return (
    <article className="flex flex-col overflow-hidden rounded-2xl bg-card shadow-card ring-1 ring-black/5 transition-shadow hover:shadow-elegant">
      {/* Logo / image */}
      <div className="relative h-40 w-full overflow-hidden bg-gradient-to-br from-[#E13495]/10 to-[#996DB5]/10">
        {b.image_url ? (
          <img
            src={b.image_url}
            alt={b.business_name}
            className="h-full w-full object-cover"
            loading="lazy"
          />
        ) : (
          <div className="flex h-full items-center justify-center">
            <Building2 className="h-12 w-12 text-[#996DB5]/40" />
          </div>
        )}
        {b.category && (
          <span className="absolute right-3 top-3 rounded-full bg-white/90 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#E13495] shadow-sm backdrop-blur">
            {b.category}
          </span>
        )}
      </div>

      {/* Content */}
      <div className="flex flex-1 flex-col p-5">
        <h3 className="font-display text-lg font-bold leading-snug">{b.business_name}</h3>

        {b.short_description && (
          <p className="mt-2 line-clamp-3 text-sm text-muted-foreground leading-relaxed">
            {b.short_description}
          </p>
        )}

        {/* Meta */}
        <div className="mt-3 space-y-1.5">
          {(b.location || b.service_area) && (
            <div className="flex items-start gap-1.5 text-xs text-muted-foreground">
              <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#E13495]" />
              <span>{[b.location, b.service_area].filter(Boolean).join(" · ")}</span>
            </div>
          )}
          {b.member_name && (
            <div className="text-xs text-muted-foreground">
              {b.member_role ? `${b.member_name} · ${b.member_role}` : b.member_name}
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="mt-auto flex flex-wrap items-center gap-2 pt-5">
          {websiteHref && (
            <a
              href={websiteHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full gradient-brand px-4 py-2 text-sm font-semibold text-white shadow-sm hover:opacity-95 transition"
            >
              Visit Website
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          )}
          {linkedinHref && (
            <a
              href={linkedinHref}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${b.business_name} on LinkedIn`}
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border hover:border-[#0077b5] hover:text-[#0077b5] transition"
            >
              <Linkedin className="h-4 w-4" />
            </a>
          )}
        </div>
      </div>
    </article>
  );
}

function EmptyState({ hasSearch }: { hasSearch: boolean }) {
  if (hasSearch) {
    return (
      <div className="mx-auto max-w-md py-16 text-center">
        <div className="mx-auto mb-4 grid h-14 w-14 place-items-center rounded-full bg-secondary">
          <Search className="h-6 w-6 text-muted-foreground" />
        </div>
        <h3 className="font-display text-lg font-semibold">No businesses found</h3>
        <p className="mt-2 text-sm text-muted-foreground">
          Try a different search term or browse all categories.
        </p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-lg py-20 text-center">
      <div className="mx-auto mb-5 grid h-16 w-16 place-items-center rounded-full gradient-brand text-white shadow-elegant">
        <Building2 className="h-7 w-7" />
      </div>
      <div className="mb-3 text-[11px] font-semibold uppercase tracking-[0.25em] text-[#E13495]">
        COMING SOON
      </div>
      <h3 className="font-display text-2xl font-bold">Businesses Are Coming Soon</h3>
      <p className="mx-auto mt-4 max-w-sm text-sm text-muted-foreground leading-relaxed">
        Members of our church community are building businesses, organisations and services that we
        are proud to support. Check back soon to discover them.
      </p>
    </div>
  );
}
