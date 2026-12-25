import Page, { metadata } from "@/app/(de)/preisvergleich/page";
import { inCanada } from "@/lib/page-market";

export { metadata };
export default inCanada(Page);
