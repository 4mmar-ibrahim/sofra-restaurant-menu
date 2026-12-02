"use client";

import Link from "next/link";
import { ArrowLeft, Clock, MapPin, Phone, UtensilsCrossed } from "lucide-react";
import { getTelephoneHref } from "@/lib/utils";
import { usePublicRestaurant } from "@/lib/context/public-settings";
import { CUSTOMER_NAV_LINKS } from "@/lib/constants/navigation";

const checkoutLinks = [
  { href: "/cart", title: "سلة الطلبات" },
  { href: "/checkout", title: "إتمام الطلب" },
];

const footerLinkClass =
  "inline-flex min-h-11 items-center rounded-md py-2 font-medium text-[#fff8ed] underline-offset-4 hover:text-[#ffd28e] hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#ffd28e]";

export function CustomerFooter() {
  const restaurant = usePublicRestaurant();
  const hotline = getTelephoneHref(restaurant.contact.phone);
  const { name, description, contact } = restaurant;
  const siteLinks = CUSTOMER_NAV_LINKS.filter(({ href }) => href !== "/cart");

  return (
    <footer
      dir="rtl"
      className="mt-auto w-full border-t-4 border-[#dc8b32] bg-[#211913] text-[#fff8ed]"
    >
      <div className="mx-auto grid max-w-7xl grid-cols-2 gap-x-4 gap-y-7 px-4 pt-8 pb-[calc(6rem+env(safe-area-inset-bottom))] sm:gap-x-8 sm:px-6 md:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_minmax(0,1fr)] md:gap-10 md:py-12 lg:px-8">
        <div className="col-span-2 space-y-4 border-b border-[#795c46] pb-6 md:col-span-1 md:border-b-0 md:pb-0">
          <div className="flex items-center gap-3">
            <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-[#ffd28e] text-[#332113]">
              <UtensilsCrossed aria-hidden="true" className="size-5" />
            </span>
            <h2 className="text-lg leading-snug font-extrabold text-white sm:text-xl">{name.ar}</h2>
          </div>
          {description?.ar && (
            <p className="max-w-md text-sm leading-7 text-[#f2e3d5] sm:text-base">{description.ar}</p>
          )}
          <ul className="space-y-2 text-sm leading-6 text-[#f2e3d5]">
            {contact.address && (
              <li className="flex items-start gap-2.5">
                <MapPin aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-[#ffd28e]" />
                <span>{contact.address}</span>
              </li>
            )}
            {hotline && (
              <li className="flex items-center gap-2.5">
                <Phone aria-hidden="true" className="size-4 shrink-0 text-[#ffd28e]" />
                <a dir="ltr" href={hotline} className={footerLinkClass}>
                  {contact.phone}
                </a>
              </li>
            )}
            <li className="flex items-start gap-2.5">
              <Clock aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-[#ffd28e]" />
              <span>{restaurant.operatingHours.open} – {restaurant.operatingHours.close}</span>
            </li>
          </ul>
        </div>

        <nav aria-label="تصفح الموقع">
          <h2 className="mb-1.5 text-sm font-extrabold text-[#ffd28e] sm:text-base">تصفح الموقع</h2>
          <ul className="text-sm sm:text-base">
            {siteLinks.map(({ href, title }) => (
              <li key={href}>
                <Link href={href} className={footerLinkClass}>{title}</Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-label="الطلبات">
          <h2 className="mb-1.5 text-sm font-extrabold text-[#ffd28e] sm:text-base">الطلبات</h2>
          <ul className="text-sm sm:text-base">
            {checkoutLinks.map(({ href, title }) => (
              <li key={href}>
                <Link href={href} className={`${footerLinkClass} gap-2`}>
                  {title}
                  {href === "/checkout" && <ArrowLeft aria-hidden="true" className="size-4 shrink-0 text-[#ffd28e]" />}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </footer>
  );
}
