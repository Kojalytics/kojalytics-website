// Conversion events for ads. Nothing is sent unless the visitor accepted tracking:
// the Meta Pixel, TikTok Pixel and Google tag only exist on window after consent (see Consent.tsx).

declare global {
  interface Window {
    fbq?: (...args: unknown[]) => void;
    ttq?: { page: () => void; track: (...args: unknown[]) => void };
  }
}

// SendToMac is our own event: a phone or tablet visitor sends the page to their computer (no download possible there).
type Event = "ViewContent" | "Lead" | "InitiateCheckout" | "Subscribe" | "Purchase" | "SendToMac";

// Google's recommended event names for the same moments.
const GOOGLE_NAMES: Record<Event, string> = {
  ViewContent: "view_item",
  Lead: "generate_lead",
  InitiateCheckout: "begin_checkout",
  Subscribe: "purchase",
  Purchase: "purchase",
  SendToMac: "share",
};

// TikTok's standard event names for the same moments; SendToMac is not sent there.
const TIKTOK_NAMES: Record<Event, string | null> = {
  ViewContent: "ViewContent",
  Lead: "Download",
  InitiateCheckout: "InitiateCheckout",
  Subscribe: "Subscribe",
  Purchase: "CompletePayment",
  SendToMac: null,
};

/** Whether the visitor accepted tracking in the cookie banner (Consent.tsx). */
export function hasTrackingConsent(): boolean {
  try {
    const v = localStorage.getItem("kj-consent-v1");
    return v === "granted" || v === "marketing";
  } catch {
    return false;
  }
}

export function track(
  event: Event,
  params: { value?: number; currency?: string; content_name?: string; transaction_id?: string } = {},
  options: { eventID?: string } = {},
) {
  if (typeof window === "undefined") return;
  window.fbq?.(event === "SendToMac" ? "trackCustom" : "track", event, params, options);
  window.gtag?.("event", GOOGLE_NAMES[event], params);
  const tiktok = TIKTOK_NAMES[event];
  if (tiktok) {
    const { transaction_id, ...rest } = params;
    window.ttq?.track(tiktok, { ...rest, content_type: "product", ...(transaction_id ? { order_id: transaction_id } : {}) }, options.eventID ? { event_id: options.eventID } : {});
  }
}
