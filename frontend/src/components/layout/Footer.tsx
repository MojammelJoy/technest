import { Link } from "react-router-dom";
import {
  Zap, Mail, Phone, MapPin, Twitter, Facebook,
  Instagram, Youtube, Github, ArrowRight, Shield,
  Truck, RefreshCw, Headphones,
} from "lucide-react";
import { ROUTES, SOCIAL_LINKS, CONTACT_INFO } from "@/constants";
import { siteConfig } from "@/config/site";

/* ── Footer link groups ── */
const footerLinks = [
  {
    title: "Shop",
    links: [
      { label: "All Products", href: ROUTES.PRODUCTS },
      { label: "New Arrivals", href: `${ROUTES.PRODUCTS}?filter=new` },
      { label: "Best Sellers", href: `${ROUTES.PRODUCTS}?filter=bestseller` },
      { label: "Today's Deals", href: `${ROUTES.PRODUCTS}?onSale=true` },
      { label: "Brands", href: ROUTES.BRANDS },
      { label: "Categories", href: ROUTES.CATEGORIES },
    ],
  },
  {
    title: "Support",
    links: [
      { label: "Help Center", href: "#" },
      { label: "Track Your Order", href: "#" },
      { label: "Returns & Refunds", href: "#" },
      { label: "Warranty Info", href: "#" },
      { label: "Contact Us", href: ROUTES.CONTACT },
      { label: "Live Chat", href: "#" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About TechNest", href: ROUTES.ABOUT },
      { label: "Careers", href: "#" },
      { label: "Press", href: "#" },
      { label: "Blog", href: "#" },
      { label: "Affiliates", href: "#" },
      { label: "Investors", href: "#" },
    ],
  },
  {
    title: "Legal",
    links: [
      { label: "Privacy Policy", href: "#" },
      { label: "Terms of Service", href: "#" },
      { label: "Cookie Policy", href: "#" },
      { label: "Accessibility", href: "#" },
      { label: "Sitemap", href: "#" },
    ],
  },
];

/* ── Trust badges ── */
const trustBadges = [
  { icon: Shield, label: "Secure Payments", sub: "SSL Encrypted" },
  { icon: Truck, label: "Fast Shipping", sub: "2-5 Business Days" },
  { icon: RefreshCw, label: "Easy Returns", sub: "30-Day Policy" },
  { icon: Headphones, label: "24/7 Support", sub: "Always Here" },
];

/* ── Social links ── */
const socials = [
  { icon: Twitter, href: SOCIAL_LINKS.twitter, label: "Twitter" },
  { icon: Facebook, href: SOCIAL_LINKS.facebook, label: "Facebook" },
  { icon: Instagram, href: SOCIAL_LINKS.instagram, label: "Instagram" },
  { icon: Youtube, href: SOCIAL_LINKS.youtube, label: "YouTube" },
  { icon: Github, href: "#", label: "GitHub" },
];

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="mt-auto border-t border-border bg-card">
      {/* ── Trust badges ── */}
      <div className="border-b border-border">
        <div className="container mx-auto py-8">
          <div className="grid grid-cols-2 gap-6 sm:grid-cols-4">
            {trustBadges.map(({ icon: Icon, label, sub }) => (
              <div
                key={label}
                className="flex items-center gap-3"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10">
                  <Icon className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-foreground">{label}</p>
                  <p className="text-xs text-muted-foreground">{sub}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── Main footer ── */}
      <div className="container mx-auto py-12">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-6 lg:grid-cols-12">
          {/* Brand column */}
          <div className="md:col-span-2 lg:col-span-4">
            {/* Logo */}
            <Link to={ROUTES.HOME} className="mb-4 flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-primary">
                <Zap className="h-4.5 w-4.5 text-primary-foreground" />
              </div>
              <span className="text-xl font-bold">
                Tech<span className="text-primary">Nest</span>
              </span>
            </Link>

            <p className="mb-6 text-sm text-muted-foreground leading-relaxed">
              {siteConfig.description}
            </p>

            {/* Contact info */}
            <div className="space-y-2.5">
              <a
                href={`mailto:${CONTACT_INFO.email}`}
                className="flex items-center gap-2.5 text-sm text-muted-foreground transition-colors hover:text-primary"
              >
                <Mail className="h-4 w-4 shrink-0" />
                {CONTACT_INFO.email}
              </a>
              <a
                href={`tel:${CONTACT_INFO.phone}`}
                className="flex items-center gap-2.5 text-sm text-muted-foreground transition-colors hover:text-primary"
              >
                <Phone className="h-4 w-4 shrink-0" />
                {CONTACT_INFO.phone}
              </a>
              <div className="flex items-start gap-2.5 text-sm text-muted-foreground">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{CONTACT_INFO.address}</span>
              </div>
            </div>

            {/* Social links */}
            <div className="mt-6 flex items-center gap-2">
              {socials.map(({ icon: Icon, href, label }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  className="flex h-9 w-9 items-center justify-center rounded-xl border border-border text-muted-foreground transition-all hover:border-primary/50 hover:bg-primary/10 hover:text-primary"
                >
                  <Icon className="h-4 w-4" />
                </a>
              ))}
            </div>
          </div>

          {/* Spacer */}
          <div className="hidden lg:col-span-1 lg:block" />

          {/* Link columns */}
          {footerLinks.map((group) => (
            <div key={group.title} className="md:col-span-1 lg:col-span-2">
              <h3 className="mb-4 text-sm font-semibold text-foreground">
                {group.title}
              </h3>
              <ul className="space-y-2.5">
                {group.links.map((link) => (
                  <li key={link.label}>
                    <Link
                      to={link.href}
                      className="text-sm text-muted-foreground transition-colors hover:text-primary"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          {/* Newsletter */}
          <div className="md:col-span-2 lg:col-span-3">
            <h3 className="mb-1 text-sm font-semibold text-foreground">
              Stay in the loop
            </h3>
            <p className="mb-4 text-xs text-muted-foreground">
              Get the latest deals, product launches and tech news.
            </p>
            <form
              onSubmit={(e) => e.preventDefault()}
              className="flex gap-2"
            >
              <input
                type="email"
                placeholder="Enter your email"
                className="flex-1 rounded-xl border border-input bg-background px-3 py-2 text-sm placeholder:text-muted-foreground focus:border-primary/50 focus:outline-none focus:ring-2 focus:ring-primary/20"
              />
              <button
                type="submit"
                className="flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90"
              >
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>
            <p className="mt-2 text-xs text-muted-foreground">
              No spam, unsubscribe anytime.
            </p>
          </div>
        </div>
      </div>

      {/* ── Bottom bar ── */}
      <div className="border-t border-border">
        <div className="container mx-auto flex flex-col items-center justify-between gap-3 py-5 sm:flex-row">
          <p className="text-center text-xs text-muted-foreground">
            © {currentYear} TechNest. All rights reserved. Built with ❤️ for tech lovers.
          </p>
          {/* Payment badges */}
          <div className="flex items-center gap-2">
            {["Visa", "MC", "Amex", "PayPal"].map((badge) => (
              <span
                key={badge}
                className="rounded border border-border bg-muted px-2 py-1 text-[10px] font-semibold text-muted-foreground"
              >
                {badge}
              </span>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
