import Link from "next/link";
import { UtensilsCrossed, Phone, MapPin, Clock } from "lucide-react";
import { initialRestaurant } from "@/data/defaults";
import { CUSTOMER_NAV_LINKS } from "@/lib/constants/navigation";

export function CustomerFooter() {
  return (
    <footer className="w-full bg-stone-100 dark:bg-stone-900/60 border-t border-stone-200 dark:border-stone-800 text-stone-600 dark:text-stone-400 text-sm mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 md:py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Restaurant Details */}
          <div className="space-y-3 md:col-span-2">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-amber-600 flex items-center justify-center text-white">
                <UtensilsCrossed className="w-4 h-4" />
              </div>
              <h3 className="font-bold text-stone-900 dark:text-stone-100 text-base">
                {initialRestaurant.name.ar}
              </h3>
            </div>
            <p className="text-xs text-stone-500 dark:text-stone-400 max-w-md leading-relaxed">
              {initialRestaurant.description?.ar}
            </p>
            <div className="pt-2 flex flex-col gap-1.5 text-xs text-stone-600 dark:text-stone-400">
              <div className="flex items-center gap-2">
                <MapPin className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                <span>{initialRestaurant.contact.address}</span>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                <span dir="ltr">{initialRestaurant.contact.phone}</span>
              </div>
              <div className="flex items-center gap-2">
                <Clock className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                <span>يومياً: 12:00 ظهراً - 01:30 بعد منتصف الليل</span>
              </div>
            </div>
          </div>

          {/* Quick Links */}
          <div className="space-y-3">
            <h4 className="font-semibold text-stone-900 dark:text-stone-100 text-xs tracking-wider uppercase">
              روابط سريعة
            </h4>
            <ul className="space-y-2 text-xs">
              {CUSTOMER_NAV_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="hover:text-amber-600 dark:hover:text-amber-400 transition-colors"
                  >
                    {link.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Orders & Service */}
          <div className="space-y-3">
            <h4 className="font-semibold text-stone-900 dark:text-stone-100 text-xs tracking-wider uppercase">
              الطلبات والخدمة
            </h4>
            <ul className="space-y-2 text-xs">
              <li>
                <Link
                  href="/menu"
                  className="hover:text-amber-600 dark:hover:text-amber-400 transition-colors"
                >
                  تصفح الأصناف
                </Link>
              </li>
              <li>
                <Link
                  href="/cart"
                  className="hover:text-amber-600 dark:hover:text-amber-400 transition-colors"
                >
                  سلة المشتريات
                </Link>
              </li>
              <li>
                <Link
                  href="/checkout"
                  className="hover:text-amber-600 dark:hover:text-amber-400 transition-colors"
                >
                  إتمام الطلب
                </Link>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </footer>
  );
}
