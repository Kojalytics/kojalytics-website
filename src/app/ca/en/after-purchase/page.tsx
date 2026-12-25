import Page, { metadata } from "@/app/en/after-purchase/page";
import { inCanada } from "@/lib/page-market";

export { metadata };
export default inCanada(Page);
