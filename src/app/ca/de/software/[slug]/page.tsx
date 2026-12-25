import Page, { generateMetadata as metadataFor, generateStaticParams } from "@/app/(de)/software/[slug]/page";
import { inCanada } from "@/lib/page-market";

export { generateStaticParams };
export const dynamicParams = false;
export const generateMetadata = inCanada(metadataFor);
export default inCanada(Page);
