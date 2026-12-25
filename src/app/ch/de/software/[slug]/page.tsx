import Page, { generateMetadata as metadataFor, generateStaticParams } from "@/app/(de)/software/[slug]/page";
import { inSwitzerland } from "@/lib/page-market";

export { generateStaticParams };
export const dynamicParams = false;
export const generateMetadata = inSwitzerland(metadataFor);
export default inSwitzerland(Page);
