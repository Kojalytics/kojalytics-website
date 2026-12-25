import Page, { metadata } from "@/app/en/pricing/page";
import { inCanada } from "@/lib/page-market";

export { metadata };
export default inCanada(Page);
