import RootLayout, { metadata, viewport } from "@/app/(de)/layout";
import { inSwitzerland } from "@/lib/page-market";

// The German pages as visitors from Switzerland see them: the same pages, built with the Swiss price. src/middleware.ts
// shows them under the usual addresses; which pages have a copy: swissPath in src/lib/market.ts.
export { metadata, viewport };
export const revalidate = 3600;

export default inSwitzerland(RootLayout);
