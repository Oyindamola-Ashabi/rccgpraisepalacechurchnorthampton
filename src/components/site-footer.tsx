import { Link } from "@tanstack/react-router";
import { MapPin, Phone, Mail, Facebook, Instagram, Youtube } from "lucide-react";
import logoAsset from "@/assets/logo.png";
import rccgLogoAsset from "@/assets/rccg-logo.png";
import { useSiteSettings } from "@/lib/cms";

export function SiteFooter() {
  const s = useSiteSettings();
  const copyright = (s.copyright_text ?? "").replace("{year}", String(new Date().getFullYear()));

  return (
    <footer className="mt-20 border-t bg-[#0f0a14] text-white/80">
      <div className="mx-auto max-w-7xl px-6 py-16 grid gap-10 md:grid-cols-2 lg:grid-cols-4">
        <div>
          <div className="flex items-center gap-2">
            <img src={rccgLogoAsset} alt="RCCG" className="h-12 w-12 object-contain bg-white/5 rounded-full p-0.5" />
            <img src={logoAsset} alt="Praise Palace" className="h-12 w-12 object-contain" />
            <div>
              <div className="font-display font-extrabold text-base text-white leading-tight">
                <span className="text-[#E13495]">RCCG</span>{" "}
                <span className="text-[#91D7F6]">Praise Palace</span>
              </div>
              <div className="text-[10px] tracking-[0.25em] text-[#F0DE51]">NORTHAMPTON</div>
            </div>
          </div>
          <p className="mt-4 text-sm leading-relaxed">{s.footer_text}</p>
          <div className="mt-5 flex gap-3">
            {s.facebook_url && <SocialIcon href={s.facebook_url} label="Facebook"><Facebook className="h-4 w-4" /></SocialIcon>}
            {s.instagram_url && <SocialIcon href={s.instagram_url} label="Instagram"><Instagram className="h-4 w-4" /></SocialIcon>}
            {s.youtube_url && <SocialIcon href={s.youtube_url} label="YouTube"><Youtube className="h-4 w-4" /></SocialIcon>}
          </div>
        </div>

        <div>
          <h4 className="font-display text-lg text-white mb-4">Explore</h4>
          <ul className="space-y-2 text-sm">
            <li><Link to="/" className="hover:text-[#F0DE51]">Home</Link></li>
            <li><Link to="/about" className="hover:text-[#F0DE51]">About Us</Link></li>
            <li><Link to="/events" className="hover:text-[#F0DE51]">Events</Link></li>
            <li><Link to="/media" className="hover:text-[#F0DE51]">Media</Link></li>
            <li><Link to="/sermons" className="hover:text-[#F0DE51]">Sermons</Link></li>
            <li><Link to="/contact" className="hover:text-[#F0DE51]">Contact</Link></li>
            <li><Link to="/plan-a-visit" className="hover:text-[#F0DE51]">Plan a Visit</Link></li>
            <li><Link to="/prayer-request" className="hover:text-[#F0DE51]">Prayer Request</Link></li>
            <li><Link to="/testimonies" className="hover:text-[#F0DE51]">Testimonies</Link></li>
            <li><Link to="/share-testimony" className="hover:text-[#F0DE51]">Share a Testimony</Link></li>
            <li><Link to="/member-businesses" className="hover:text-[#F0DE51]">Member Businesses</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="font-display text-lg text-white mb-4">Ministries</h4>
          <ul className="space-y-2 text-sm">
            <li><Link to="/ministries" className="hover:text-[#F0DE51]">All Ministries</Link></li>
            <li><a href="https://praisepalaceradio.com/" target="_blank" rel="noopener noreferrer" className="hover:text-[#F0DE51]">PraisePalace Radio ↗</a></li>
            <li><a href="https://praisepalacebusinessschool.com/" target="_blank" rel="noopener noreferrer" className="hover:text-[#F0DE51]">Business School ↗</a></li>
            <li><a href="https://raisingchampions.org.uk" target="_blank" rel="noopener noreferrer" className="hover:text-[#F0DE51]">Youth Camp ↗</a></li>
            <li><Link to="/ministries/mens-fellowship" className="hover:text-[#F0DE51]">Men Fellowship</Link></li>
            <li><Link to="/ministries/womens-fellowship" className="hover:text-[#F0DE51]">Women Fellowship</Link></li>
            <li><Link to="/events/couples" className="hover:text-[#F0DE51]">Couples Retreat</Link></li>
            <li><Link to="/book-appointment" className="hover:text-[#F0DE51]">Book Appointment</Link></li>
            <li><Link to="/give" className="hover:text-[#F0DE51]">Give</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="font-display text-lg text-white mb-4">Contact</h4>
          <ul className="space-y-3 text-sm">
            <li className="flex gap-3">
              <MapPin className="h-4 w-4 mt-0.5 shrink-0 text-[#E13495]" />
              {s.map_url ? (
                <a href={s.map_url} target="_blank" rel="noopener noreferrer" className="hover:text-[#F0DE51]">{s.address}</a>
              ) : (
                <span>{s.address}</span>
              )}
            </li>
            {s.phone && (
              <li className="flex gap-3">
                <Phone className="h-4 w-4 mt-0.5 shrink-0 text-[#E13495]" />
                <a href={`tel:${s.phone.replace(/\s+/g, "")}`} className="hover:text-[#F0DE51]">{s.phone}</a>
              </li>
            )}
            {s.email && (
              <li className="flex gap-3">
                <Mail className="h-4 w-4 mt-0.5 shrink-0 text-[#E13495]" />
                <a href={`mailto:${s.email}`} className="hover:text-[#F0DE51] break-all">{s.email}</a>
              </li>
            )}
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="mx-auto max-w-7xl px-6 py-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-white/60">
          <p>{copyright}</p>
          <p className="font-display italic text-[#F0DE51]">It Shall End In Praise</p>
        </div>
      </div>
    </footer>
  );
}

function SocialIcon({ href, label, children }: { href: string; label: string; children: React.ReactNode }) {
  return (
    <a
      href={href}
      aria-label={label}
      target="_blank"
      rel="noopener noreferrer"
      className="grid h-9 w-9 place-items-center rounded-full bg-white/10 hover:gradient-brand transition"
    >
      {children}
    </a>
  );
}
