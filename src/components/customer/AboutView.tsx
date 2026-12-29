"use client";

import Link from "next/link";
import Image from "next/image";
import {
  Sparkles,
  Award,
  HeartHandshake,
  ShieldCheck,
  Flame,
  QrCode,
  Clock,
  MapPin,
  Phone,
  ArrowLeft,
  UtensilsCrossed,
  ChevronRight,
} from "lucide-react";
import { usePublicRestaurant, usePublicSettings } from "@/lib/context/public-settings";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

const FEATURES = [
  {
    icon: Award,
    title: { ar: "خامات طازجة يومياً", en: "Fresh Daily Ingredients" },
    description: {
      ar: "نختار مكوناتنا بعناية يومياً لتقديم مذاق طازج وجودة ثابتة في كل طلب.",
      en: "Carefully selected fresh ingredients prepared daily for consistent quality.",
    },
  },
  {
    icon: Flame,
    title: { ar: "تحضير طازج حسب الطلب", en: "Cooked Fresh to Order" },
    description: {
      ar: "يُحضّر كل طبق ساخناً فور استلام طلبك ليصلك بأفضل طعم ورائحة.",
      en: "Every dish is prepared fresh upon order for the best flavor.",
    },
  },
  {
    icon: HeartHandshake,
    title: { ar: "كرم الضيافة", en: "Warm Hospitality" },
    description: {
      ar: "نحرص على راحة ضيوفنا وتقديم خدمة سريعة ومحترمة في الصالة والطلبات الخارجية.",
      en: "Welcoming atmosphere with attentive dine-in and takeaway service.",
    },
  },
  {
    icon: ShieldCheck,
    title: { ar: "معايير النظافة والسلامة", en: "Hygiene & Safety" },
    description: {
      ar: "نلتزم بأعلى معايير النظافة وسلامة الغذاء في جميع مراحل التحضير والتغليف.",
      en: "Strict cleanliness and food safety standards across preparation and packaging.",
    },
  },
  {
    icon: QrCode,
    title: { ar: "طلب رقمي سريع وسهل", en: "Fast Digital Ordering" },
    description: {
      ar: "تصفّح المنيو واطلب مباشرة من طاولتك أو للاستلام والتوصيل بضغطة زر.",
      en: "Browse and order directly from your table or for pickup and delivery.",
    },
  },
  {
    icon: Sparkles,
    title: { ar: "تشكيلة متنوعة لجميع الأذواق", en: "Variety for Every Taste" },
    description: {
      ar: "أصناف ووجبات وصوانٍ متنوعة تناسب الأفراد والعائلات والتجمعات.",
      en: "A rich selection of dishes, meals, and trays for individuals and families.",
    },
  },
];

export function AboutView() {
  const restaurant = usePublicRestaurant();
  const settings = usePublicSettings();
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-14 space-y-12">
      {/* Breadcrumb Navigation */}
      <nav
        aria-label="مسار التنقل"
        className="flex items-center gap-1.5 text-xs text-text-secondary"
      >
        <Link href="/" className="hover:text-primary transition-colors">
          الرئيسية
        </Link>
        <ChevronRight className="w-3.5 h-3.5 rotate-180 text-text-muted shrink-0" />
        <span className="text-text-primary font-bold">عن المطعم</span>
      </nav>

      {/* Hero Section with Cover Visual */}
      <div className="relative rounded-3xl overflow-hidden border border-border bg-surface-secondary shadow-xs">
        <div className="relative h-64 sm:h-80 md:h-96 w-full">
          {restaurant.branding.coverUrl && (
            <Image
              unoptimized
              src={restaurant.branding.coverUrl}
              alt={restaurant.name.ar}
              fill
              priority
              sizes="(max-width: 1200px) 100vw, 1024px"
              className="object-cover"
            />
          )}
          {/* Gradient Overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/40 to-black/20" />

          {/* Floating Content */}
          <div className="absolute bottom-6 right-6 left-6 text-white space-y-3">
            <div className="flex items-center gap-3">
              <div className="relative w-14 h-14 sm:w-16 sm:h-16 rounded-2xl overflow-hidden bg-white/10 backdrop-blur-md border border-white/20 p-1 shrink-0">
                {restaurant.branding.logoUrl && (
                  <Image
                    unoptimized
                    src={restaurant.branding.logoUrl}
                    alt={restaurant.name.ar}
                    fill
                    sizes="64px"
                    className="object-cover rounded-xl"
                  />
                )}
              </div>
              <div>
                <Badge variant="default" className="bg-primary/90 text-white border-none text-2xs mb-1">
                  تأسس بحب وشغف
                </Badge>
                <h1 className="text-2xl sm:text-4xl font-black tracking-tight leading-tight">
                  {restaurant.name.ar}
                </h1>
                <p className="text-xs sm:text-sm text-stone-300 font-mono">
                  {restaurant.name.en}
                </p>
                <p className="text-xs text-amber-300 font-semibold pt-0.5">
                  {settings.tagline.ar}
                </p>
              </div>
            </div>

            <p className="text-xs sm:text-base text-stone-200 max-w-2xl leading-relaxed">
              {restaurant.description?.ar}
            </p>
          </div>
        </div>
      </div>

      {/* Story & Heritage Section */}
      <Card className="border-border/80 bg-surface shadow-xs overflow-hidden">
        <CardContent className="p-6 sm:p-10 space-y-6">
          <div className="space-y-2 border-b border-border pb-4">
            <span className="text-xs font-black text-primary uppercase tracking-wider block">
              الأصالة والتقاليد
            </span>
            <h2 className="text-xl sm:text-2xl font-black text-text-primary">
              قصة رحلتنا في عالم الطهي الأصيل
            </h2>
          </div>

          <div className="space-y-4 text-sm sm:text-base text-text-secondary leading-relaxed text-right">
            {restaurant.description?.ar && <p>{restaurant.description.ar}</p>}
            <p>
              في {restaurant.name.ar}، نحرص على تقديم وجبات طازجة بنكهة مميزة وخدمة سريعة تليق بضيوفنا، سواء في الصالة أو للاستلام والتوصيل.
            </p>
          </div>

          {/* Quick Metrics Bar */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 pt-4 border-t border-border/80 text-center">
            <div className="p-4 rounded-2xl bg-surface-secondary border border-border/60">
              <span className="text-2xl sm:text-3xl font-black text-primary font-mono block">
                100%
              </span>
              <span className="text-xs text-text-muted font-medium">تحضير طازج يومياً</span>
            </div>
            <div className="p-4 rounded-2xl bg-surface-secondary border border-border/60">
              <span className="text-2xl sm:text-3xl font-black text-primary font-mono block">
                {restaurant.contact.branches?.length || 1}
              </span>
              <span className="text-xs text-text-muted font-medium">
                {(restaurant.contact.branches?.length || 1) > 1 ? "فروع لخدمتكم" : "فرع لخدمتكم"}
              </span>
            </div>
            <div className="col-span-2 sm:col-span-1 p-4 rounded-2xl bg-surface-secondary border border-border/60">
              <span className="text-2xl sm:text-3xl font-black text-primary font-mono block">
                {settings.orderingSettings?.estimatedPrepTimeMinutes || 25}
              </span>
              <span className="text-xs text-text-muted font-medium">دقيقة متوسط التحضير</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Features & Pillars Grid */}
      <div className="space-y-6">
        <div className="text-center space-y-2">
          <span className="text-xs font-black text-primary uppercase tracking-wider">
            لماذا يختارنا ضيوفنا؟
          </span>
          <h2 className="text-xl sm:text-2xl font-black text-text-primary">
            معايير نلتزم بها في كل طبق
          </h2>
          <p className="text-xs sm:text-sm text-text-secondary max-w-md mx-auto leading-relaxed">
            نسعى لتقديم تجربة متكاملة تجمع بين الطعم الفاخر، الجودة العالية، والخدمة الاستثنائية.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {FEATURES.map((feat, i) => {
            const Icon = feat.icon;
            return (
              <Card
                key={i}
                className="border-border/80 bg-surface hover:border-primary/40 hover:shadow-xs transition-all"
              >
                <CardContent className="p-6 space-y-3">
                  <div className="w-12 h-12 rounded-2xl bg-primary/10 text-primary flex items-center justify-center shadow-2xs">
                    <Icon className="w-6 h-6 stroke-[2]" />
                  </div>
                  <h3 className="text-base font-bold text-text-primary">
                    {feat.title.ar}
                  </h3>
                  <p className="text-2xs text-text-muted font-mono">
                    {feat.title.en}
                  </p>
                  <p className="text-xs text-text-secondary leading-relaxed pt-1">
                    {feat.description.ar}
                  </p>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>

      {/* Branch & Working Hours Summary Box */}
      <Card className="border-border/80 bg-surface-secondary/70">
        <CardContent className="p-6 sm:p-8 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-border">
            <div>
              <h3 className="text-base font-black text-text-primary">
                مواعيد العمل وزيارة الفرع
              </h3>
              <p className="text-xs text-text-secondary mt-0.5">
                نسعد باستقبالكم طيلة أيام الأسبوع
              </p>
            </div>

            <Badge variant="success" className="self-start sm:self-auto text-xs py-1 px-3">
              {restaurant.operatingHours.isOpen ? "مفتوح الآن ويستقبل الطلبات" : "مغلق حالياً"}
            </Badge>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-xs">
            <div className="flex items-start gap-3 p-3.5 rounded-xl bg-surface border border-border">
              <Clock className="w-4 h-4 text-primary shrink-0 mt-0.5" />
              <div>
                <span className="font-bold text-text-primary block">ساعات العمل:</span>
                <span className="text-text-secondary">
                  {restaurant.operatingHours.message?.ar || `يومياً من ${restaurant.operatingHours.open} إلى ${restaurant.operatingHours.close}`}
                </span>
              </div>
            </div>

            {restaurant.contact.branches && restaurant.contact.branches.length > 0 ? (
              restaurant.contact.branches.map((branch, idx) => (
                <div key={branch.id || idx} className="flex items-start gap-3 p-3.5 rounded-xl bg-surface border border-border">
                  <MapPin className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                  <div className="space-y-1">
                    <span className="font-bold text-text-primary block">{branch.name}</span>
                    <span className="text-text-secondary leading-snug block">{branch.address}</span>
                    {branch.phone && (
                      <span className="text-primary font-mono font-bold block" dir="ltr">
                        {branch.phone}
                      </span>
                    )}
                  </div>
                </div>
              ))
            ) : (
              <>
                {restaurant.contact.address && (
                  <div className="flex items-start gap-3 p-3.5 rounded-xl bg-surface border border-border">
                    <MapPin className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                    <div>
                      <span className="font-bold text-text-primary block">العنوان:</span>
                      <span className="text-text-secondary leading-tight">{restaurant.contact.address}</span>
                    </div>
                  </div>
                )}

                {restaurant.contact.phone && (
                  <div className="flex items-start gap-3 p-3.5 rounded-xl bg-surface border border-border">
                    <Phone className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                    <div>
                      <span className="font-bold text-text-primary block">الحجوزات والاستفسارات:</span>
                      <span className="text-text-secondary font-mono" dir="ltr">{restaurant.contact.phone}</span>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Bottom Call to Action */}
      <div className="p-8 rounded-3xl bg-primary text-white text-center space-y-4 shadow-sm">
        <UtensilsCrossed className="w-10 h-10 mx-auto opacity-90" />
        <h2 className="text-2xl sm:text-3xl font-black">
          جاهز لتجربة طعام استثنائية؟
        </h2>
        <p className="text-xs sm:text-sm text-white/90 max-w-lg mx-auto leading-relaxed">
          تصفح قائمتنا الرقمية الآن، اختر أطباقك المفضلة، واطلب بضغطة زر واحدة مباشرة إلى طاولتك أو للاستلام.
        </p>
        <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link
            href="/menu"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-xl bg-white text-primary hover:bg-stone-100 font-bold text-sm transition-colors shadow-2xs"
          >
            <span>استكشف قائمة الطعام</span>
            <ArrowLeft className="w-4 h-4 rotate-180" />
          </Link>
          <Link
            href="/contact"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl border border-white/30 text-white hover:bg-white/10 font-bold text-sm transition-colors"
          >
            <span>تواصل معنا وحجز الطاولات</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
