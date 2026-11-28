import type { Metadata } from "next";
import { ContactView } from "@/components/customer/ContactView";
import { initialRestaurant } from "@/data/defaults/restaurant";

export const metadata: Metadata = {
  title: `تواصل معنا | ${initialRestaurant.name.ar}`,
  description: `تواصل مع إدارة ${initialRestaurant.name.ar} لحجوزات الطاولات والمناسبات الخاصة والاستفسارات.`,
};

export default function ContactPage() {
  return <ContactView />;
}
