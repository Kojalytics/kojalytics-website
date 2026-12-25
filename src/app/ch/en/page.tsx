import Page, { generateMetadata as metadataFor } from "@/app/en/page";
import { inSwitzerland } from "@/lib/page-market";

export const generateMetadata = inSwitzerland(metadataFor);
export default inSwitzerland(Page);
