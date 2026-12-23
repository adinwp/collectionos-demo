import type { Metadata } from "next";
import { DeskcallWorkspace } from "@/components/deskcall/DeskcallWorkspace";

export const metadata: Metadata = {
  title: "Deskcall Workspace | CollectionOS",
  description:
    "Workspace Deskcall desktop-first dengan Agent View dan SPV Monitoring.",
};

export default function DeskcallPage() {
  return <DeskcallWorkspace />;
}
