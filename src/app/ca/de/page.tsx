import Page, { generateMetadata as metadataFor } from "@/app/(de)/page";
import { inCanada } from "@/lib/page-market";

export const generateMetadata = inCanada(metadataFor);
export default inCanada(Page);
