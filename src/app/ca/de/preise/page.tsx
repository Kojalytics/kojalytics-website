import Page, { metadata } from "@/app/(de)/preise/page";
import { inCanada } from "@/lib/page-market";

export { metadata };
export default inCanada(Page);
