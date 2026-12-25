import RootLayout, { metadata, viewport } from "@/app/(de)/layout";
import { inCanada } from "@/lib/page-market";

// The German pages as visitors from Canada see them: the same pages, built with the Canadian price. src/middleware.ts
// shows them under the usual addresses; which pages have a copy: canadianPath in src/lib/market.ts.
export { metadata, viewport };
export const revalidate = 3600;

export default inCanada(RootLayout);
