import type { Metadata } from "next";
import { FieldWorkspace } from "@/components/field/FieldWorkspace";

export const metadata: Metadata = {
  title: "Field Collector App | CollectionOS",
  description:
    "Aplikasi mobile-first (PWA ready) untuk tugas kunjungan Field Collector.",
};

export default function FieldPage() {
  return <FieldWorkspace />;
}
