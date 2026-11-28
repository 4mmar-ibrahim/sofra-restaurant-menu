import type { Metadata } from "next";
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
import { initialRestaurant } from "@/data/defaults/restaurant";
import { initialSettings } from "@/data/defaults/settings";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: `عن المطعم | ${initialRestaurant.name.ar}`,
  description: initialRestaurant.description?.ar || siteConfig.description,
};

const FEATURES = [
  {
    icon: Award,
    title: { ar: "لحوم نعيمي طازجة يومياً", en: "Fresh Local Meats" },
    description: {
      ar: "نعتمد حصرياً على لحوم النعيمي البلدية الطازجة التي تُذبح يومياً وتُحضر بعناية فائقة دون أي لحوم مجمدة.",
      en: "Daily sourced fresh local lamb prepared with strict quality standards.",
    },
  },
  {
    icon: Flame,
    title: { ar: "شواء على الفحم الطبيعي", en: "Natural Charcoal Grills" },
    description: {
      ar: "نطهو المشاوي الحلبية والريش على جمر السمر الطبيعي لاكتساب نكهة الشواء الأصيلة والطرواة المثالية.",
      en: "Authentic charcoal grilled meats seasoned with historic spices.",
    },
  },
  {
    icon: HeartHandshake,
    title: { ar: "كرم الضيافة والخصوصية", en: "Authentic Hospitality" },
    description: {
      ar: "جلسات عائلية مريحة تتمتع بالخصوصية التامة، وأجواء تراثية راقية تليق بضيوفنا الكرام في كافة المناسبات.",
      en: "Comfortable family dining areas offering complete privacy and warmth.",
    },
  },
  {
    icon: ShieldCheck,
    title: { ar: "أعلى معايير سلامة الغذاء", en: "Food Safety Excellence" },
    description: {
      ar: "نطبق معايير الهاسب (HACCP) وبروتوكولات التعقيم المستمرة لجميع مراحل التحضير ومرافق المطبخ.",
      en: "Certified hygiene and international food safety protocols.",
    },
  },
  {
    icon: QrCode,
    title: { ar: "تجربة طلب ذكية وسريعة", en: "Seamless Digital Ordering" },
    description: {
      ar: "طلب مباشر من الطاولة أو للاستلام عبر مسح رمز QR مع دفع إلكتروني آمن دون أي انتظار أو وسيط.",
      en: "Order directly from your table via QR code with instant electronic checkout.",
    },
  },
  {
    icon: Sparkles,
    title: { ar: "توابل حلب وزيت الزيتون البكر", en: "Authentic Heritage Spices" },
    description: {
      ar: "نستورد توابل حلب الشهيرة ونستخدم زيت الزيتون البكر المعصور على البارد في كافة مقبلاتنا وأطباقنا.",
      en: "Cold-pressed extra virgin olive oil and handpicked Levantine herbs.",
    },
  },
];

export default function AboutPage() {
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
          {initialRestaurant.branding.coverUrl && (
            <Image
              src={initialRestaurant.branding.coverUrl}
              alt={initialRestaurant.name.ar}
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
                {initialRestaurant.branding.logoUrl && (
                  <Image
                    src={initialRestaurant.branding.logoUrl}
                    alt={initialRestaurant.name.ar}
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
                  {initialRestaurant.name.ar}
                </h1>
                <p className="text-xs sm:text-sm text-stone-300 font-mono">
                  {initialRestaurant.name.en}
                </p>
                <p className="text-xs text-amber-300 font-semibold pt-0.5">
                  {initialSettings.general.tagline.ar}
                </p>
              </div>
            </div>

            <p className="text-xs sm:text-base text-stone-200 max-w-2xl leading-relaxed">
              {initialRestaurant.description?.ar}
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
            <p>
              {initialRestaurant.story?.ar}
            </p>
            <p>
              في {initialRestaurant.name.ar}، نؤمن بأن كل وجبة هي مناسبة للاحتفاء بجمال اللقاء والمذاق. ولذلك، نولي أدق التفاصيل اهتماماً مطلقاً؛ بدءاً من اختيار ذبائح النعيمي البلدية وتعتيقها وتتبيلها ببهارات حلب العريقة، وصولاً إلى خبز التنور الطازج الذي يخرج من الفرن مباشرة إلى مائدتك.
            </p>
          </div>

          {/* Quick Metrics Bar */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-4 border-t border-border/80 text-center">
            <div className="p-4 rounded-2xl bg-surface-secondary border border-border/60">
              <span className="text-2xl sm:text-3xl font-black text-primary font-mono block">
                100%
              </span>
              <span className="text-xs text-text-muted font-medium">لحوم بلدية طازجة</span>
            </div>
            <div className="p-4 rounded-2xl bg-surface-secondary border border-border/60">
              <span className="text-2xl sm:text-3xl font-black text-primary font-mono block">
                +40
              </span>
              <span className="text-xs text-text-muted font-medium">طبق شرقي ومشاوي</span>
            </div>
            <div className="p-4 rounded-2xl bg-surface-secondary border border-border/60">
              <span className="text-2xl sm:text-3xl font-black text-primary font-mono block">
                15 - 25
              </span>
              <span className="text-xs text-text-muted font-medium">دقيقة متوسط التحضير</span>
            </div>
            <div className="p-4 rounded-2xl bg-surface-secondary border border-border/60">
              <span className="text-2xl sm:text-3xl font-black text-primary font-mono block">
                ★ 4.9
              </span>
              <span className="text-xs text-text-muted font-medium">تقييم رواد المطعم</span>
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
              {initialRestaurant.operatingHours.isOpen ? "مفتوح الآن ويستقبل الطلبات" : "مغلق حالياً"}
            </Badge>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
            <div className="flex items-start gap-3 p-3.5 rounded-xl bg-surface border border-border">
              <Clock className="w-4 h-4 text-primary shrink-0 mt-0.5" />
              <div>
                <span className="font-bold text-text-primary block">ساعات العمل:</span>
                <span className="text-text-secondary">يومياً من {initialRestaurant.operatingHours.open} ظهراً وحتى {initialRestaurant.operatingHours.close} فجراً</span>
              </div>
            </div>

            <div className="flex items-start gap-3 p-3.5 rounded-xl bg-surface border border-border">
              <MapPin className="w-4 h-4 text-primary shrink-0 mt-0.5" />
              <div>
                <span className="font-bold text-text-primary block">العنوان:</span>
                <span className="text-text-secondary leading-tight">{initialRestaurant.contact.address}</span>
              </div>
            </div>

            <div className="flex items-start gap-3 p-3.5 rounded-xl bg-surface border border-border">
              <Phone className="w-4 h-4 text-primary shrink-0 mt-0.5" />
              <div>
                <span className="font-bold text-text-primary block">الحجوزات والاستفسارات:</span>
                <span className="text-text-secondary font-mono" dir="ltr">{initialRestaurant.contact.phone}</span>
              </div>
            </div>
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
