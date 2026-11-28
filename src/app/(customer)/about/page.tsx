import type { Metadata } from "next";
import { AboutView } from "@/components/customer/AboutView";

export const metadata: Metadata = { title: "عن المطعم" };

export default function AboutPage() {
  return <AboutView />;
}
