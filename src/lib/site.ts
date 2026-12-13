export const SITE_URL = "https://www.kojalytics.com";
export const SITE_NAME = "Kojalytics";

/** Spread into every page-level `openGraph`: Next replaces the root object instead of merging it. */
export const OG_BASE = { siteName: SITE_NAME, locale: "de_DE", type: "website" as const };

/** Share image for pages without their own; pages that set `openGraph` must list it again (Next replaces, not merges). */
export const DEFAULT_OG_IMAGE = { url: "/og/software.jpg", width: 1200, height: 630, alt: "Koja Office auf dem Mac" };

/**
 * The official social channels, shown in the footer (Footer.tsx) and listed as `sameAs` for search engines.
 * A channel without a URL is left out everywhere: add the address here and it appears on every page.
 */
export type SocialId = "facebook" | "instagram" | "tiktok" | "youtube";
const SOCIAL_ALL: { id: SocialId; label: string; url: string }[] = [
  { id: "facebook", label: "Facebook", url: "https://www.facebook.com/people/Kojalytics/61596342721412/" },
  { id: "instagram", label: "Instagram", url: "" },
  { id: "tiktok", label: "TikTok", url: "" },
  { id: "youtube", label: "YouTube", url: "" },
];
export const SOCIAL = SOCIAL_ALL.filter((c) => c.url);

/** JSON-LD ids: the company (root layout, every page) and Koja Office (the product on /, /en, /preise, /en/pricing). */
export const ORGANIZATION_ID = `${SITE_URL}/#organization`;
export const KOJA_OFFICE_ID = `${SITE_URL}/#koja-office`;
/** The company as publisher of a product or the website: points at the Organization in the root layout. */
export const ORGANIZATION_REF = { "@type": "Organization", "@id": ORGANIZATION_ID, name: SITE_NAME };

export const ORGANIZATION_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "Organization",
  "@id": ORGANIZATION_ID,
  name: SITE_NAME,
  url: SITE_URL,
  logo: `${SITE_URL}/icon.png`,
  email: "support@kojalytics.com",
  description:
    "Kojalytics aus Hamburg entwickelt Koja Office: 14 Apps für Mac und Windows, einmal zahlen, kein Abo.",
  telephone: "+49 1520 1482416",
  address: { "@type": "PostalAddress", streetAddress: "Am Diggen 40i", postalCode: "21077", addressLocality: "Hamburg", addressCountry: "DE" },
  contactPoint: { "@type": "ContactPoint", contactType: "customer support", email: "support@kojalytics.com", telephone: "+49 1520 1482416", availableLanguage: ["de", "en"] },
  ...(SOCIAL.length ? { sameAs: SOCIAL.map((c) => c.url) } : {}),
};

export const WEBSITE_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  "@id": `${SITE_URL}/#website`,
  name: "Koja Office",
  url: SITE_URL,
  inLanguage: ["de", "en"],
  publisher: ORGANIZATION_REF,
};

/** Renders a JSON-LD block. Escapes `<` so the data can never close the script tag. */
export function jsonLd(data: unknown) {
  return { __html: JSON.stringify(data).replace(/</g, "\\u003c") };
}
