import RootLayout, { metadata, viewport } from "@/app/en/layout";
import { inSwitzerland } from "@/lib/page-market";

// The English pages as visitors from Switzerland see them: the same pages, built with the Swiss price. src/middleware.ts
// shows them under the usual addresses; which pages have a copy: swissPath in src/lib/market.ts.
export { metadata, viewport };
export const revalidate = 3600;

export default inSwitzerland(RootLayout);
