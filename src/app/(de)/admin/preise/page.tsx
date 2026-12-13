import type { Metadata } from "next";
import AdminPrices from "./AdminPrices";

export const metadata: Metadata = {
  title: "Preise festlegen",
  robots: { index: false, follow: false },
};

export default function AdminPricesPage() {
  return <AdminPrices />;
}
