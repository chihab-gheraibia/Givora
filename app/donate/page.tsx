import type { Metadata } from "next";
import { DonateFlow } from "@/components/donate-flow";

export const metadata: Metadata = {
  title: "Give now",
  description: "A calm, transparent giving experience. Choose an amount, see the full fee math, and follow your impact.",
};

export default function DonatePage() {
  return <DonateFlow />;
}
