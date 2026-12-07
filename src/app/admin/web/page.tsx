import type { Metadata } from "next";
import AdminWeb from "./AdminWeb";

export const metadata: Metadata = {
  title: "Browser-Apps",
  robots: { index: false, follow: false },
};

export default function AdminWebPage() {
  return <AdminWeb />;
}
