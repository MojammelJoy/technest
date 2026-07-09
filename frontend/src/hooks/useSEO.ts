import { useEffect } from "react";
import { siteConfig } from "@/config/site";

interface SEOProps {
  title?: string;
  description?: string;
  image?: string;
  type?: "website" | "article" | "product";
  noIndex?: boolean;
}

function setMeta(name: string, content: string, property = false) {
  const attr = property ? "property" : "name";
  let tag = document.querySelector(`meta[${attr}="${name}"]`);
  if (!tag) {
    tag = document.createElement("meta");
    tag.setAttribute(attr, name);
    document.head.appendChild(tag);
  }
  tag.setAttribute("content", content);
}

function setCanonical(href: string) {
  let link = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!link) {
    link = document.createElement("link");
    link.setAttribute("rel", "canonical");
    document.head.appendChild(link);
  }
  link.setAttribute("href", href);
}

export function useSEO({
  title,
  description = siteConfig.description,
  image = siteConfig.ogImage,
  type = "website",
  noIndex = false,
}: SEOProps = {}) {
  useEffect(() => {
    const fullTitle = title
      ? `${title} — ${siteConfig.name}`
      : `${siteConfig.name} · ${siteConfig.tagline}`;

    /* Document title */
    document.title = fullTitle;

    /* Standard meta */
    setMeta("description", description);
    /* Reset on every navigation — the tag persists across client-side route
       changes, so a prior noIndex page would otherwise leak into this one. */
    setMeta("robots", noIndex ? "noindex,nofollow" : "index,follow");

    /* Canonical — avoids every route pointing back at the static index.html default */
    setCanonical(window.location.origin + window.location.pathname);

    /* Open Graph */
    setMeta("og:title",       fullTitle,          true);
    setMeta("og:description", description,        true);
    setMeta("og:image",       image,              true);
    setMeta("og:type",        type,               true);
    setMeta("og:site_name",   siteConfig.name,   true);
    setMeta("og:url",         window.location.href, true);

    /* Twitter Cards */
    setMeta("twitter:card",        "summary_large_image");
    setMeta("twitter:site",        siteConfig.social.twitter);
    setMeta("twitter:title",       fullTitle);
    setMeta("twitter:description", description);
    setMeta("twitter:image",       image);
  }, [title, description, image, type, noIndex]);
}

/** Convenience: page title only */
export function usePageTitle(title: string) {
  useSEO({ title });
}
