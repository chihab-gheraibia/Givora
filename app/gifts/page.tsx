import type { Metadata } from "next";
import { GiftManager } from "@/components/gift-manager";

export const metadata: Metadata = {
  title: "Manage monthly gifts",
  description: "Pause, change or cancel a monthly gift with clear controls and no login maze.",
  alternates: { canonical: "/gifts" },
};

export default function GiftsPage() {
  return <GiftManager />;
}
