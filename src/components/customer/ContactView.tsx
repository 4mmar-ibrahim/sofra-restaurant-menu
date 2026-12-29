"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  Phone,
  MessageCircle,
  MapPin,
  Mail,
  Clock,
  Send,
  ExternalLink,
  ChevronRight,
  Share2,
  CheckCircle2,
  MessageSquare,
  Store,
  UtensilsCrossed,
} from "lucide-react";
import { getTelephoneHref } from "@/lib/utils";
import { usePublicRestaurant, usePublicSettings } from "@/lib/context/public-settings";
import { useToast } from "@/components/ui/toast";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";

function toWhatsAppUrl(raw?: string, restaurantName?: string): string | undefined {
  if (!raw) return undefined;
  let digits = raw.replace(/\D/g, "");
  if (!digits) return undefined;
  if (digits.startsWith("0") && digits.length === 11) {
    digits = `2${digits}`;
  }
  return `https://wa.me/${digits}?text=${encodeURIComponent(
    `السلام عليكم، أود الاستفسار بخصوص ${restaurantName || "المطعم"}`
  )}`;
}

export function ContactView() {
  const restaurant = usePublicRestaurant();
  const settings = usePublicSettings();
  const { showToast } = useToast();

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("general");
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const branches = restaurant.contact.branches?.filter((b) => b.address || b.phone) ?? [];
  const phoneEntries =
    restaurant.contact.phones && restaurant.contact.phones.length > 0
      ? restaurant.contact.phones
      : branches.length > 0
        ? branches
            .filter((b) => b.phone)
            .map((b) => ({
              label: b.name,
              phone: b.phone,
              whatsapp: b.whatsapp || b.phone,
            }))
        : restaurant.contact.phone
          ? [
              {
                label: "الهاتف المباشر",
                phone: restaurant.contact.phone,
                whatsapp: restaurant.contact.whatsapp || restaurant.contact.phone,
              },
            ]
          : [];

  const socialLinks = restaurant.contact.socialLinks;
  const activeSocials = [
    socialLinks?.facebook ? { label: "Facebook", href: socialLinks.facebook } : null,
    socialLinks?.instagram ? { label: "Instagram", href: socialLinks.instagram } : null,
    socialLinks?.tiktok ? { label: "TikTok", href: socialLinks.tiktok } : null,
    socialLinks?.twitter ? { label: "X / Twitter", href: socialLinks.twitter } : null,
  ].filter((item): item is { label: string; href: string } => Boolean(item && item.href !== "#"));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!name.trim()) {
      showToast({
        title: "حقل مطلوب",
        description: "يرجى كتابة اسمك الكريم أولاً.",
        type: "warning",
      });
      return;
    }

    if (!message.trim()) {
      showToast({
        title: "حقل مطلوب",
        description: "يرجى كتابة نص استفسارك أو ملاحظتك.",
        type: "warning",
      });
      return;
    }

    setIsSubmitting(true);

    setTimeout(() => {
      setIsSubmitting(false);
      setIsSuccess(true);
      showToast({
        title: "تم إرسال رسالتك بنجاح!",
        description: "شكراً لتواصلك معنا، سنرد على استفسارك في أقرب وقت ممكن.",
        type: "success",
      });

      setName("");
      setPhone("");
      setEmail("");
      setMessage("");
    }, 600);
  };

  return (
    <div dir="rtl" className="mx-auto max-w-3xl px-4 py-6 sm:px-6 sm:py-10 space-y-6">
      {/* Breadcrumb Navigation */}
      <nav
        aria-label="مسار التنقل"
        className="flex items-center gap-1.5 text-xs text-text-secondary"
      >
        <Link href="/menu" className="hover:text-primary transition-colors">
          قائمة الطعام
        </Link>
        <ChevronRight className="w-3.5 h-3.5 rotate-180 text-text-muted shrink-0" />
        <span className="text-text-primary font-bold">تواصل معنا</span>
      </nav>

      {/* Card 1: Brand Identity Card (matches reference QR menu layout) */}
      <Card className="overflow-hidden border-border/80 bg-surface shadow-sm">
        <CardContent className="flex flex-col items-center gap-3 p-6 text-center sm:p-8">
          <div className="relative flex size-20 items-center justify-center overflow-hidden rounded-full border-2 border-primary/30 bg-surface-secondary shadow-xs sm:size-24">
            {restaurant.branding.logoUrl ? (
              <Image
                unoptimized
                src={restaurant.branding.logoUrl}
                alt={restaurant.name.ar}
                fill
                sizes="96px"
                className="object-cover"
              />
            ) : (
              <UtensilsCrossed className="size-9 text-primary" />
            )}
          </div>

          <div className="space-y-1">
            <h1 className="text-2xl font-black text-text-primary sm:text-3xl">
              {restaurant.name.ar}
            </h1>
            {settings.tagline?.ar && (
              <p className="text-sm font-semibold text-primary">
                {settings.tagline.ar}
              </p>
            )}
          </div>

          <Badge
            variant={restaurant.operatingHours.isOpen ? "success" : "warning"}
            className="mt-1 px-3 py-1 text-xs font-bold"
          >
            {restaurant.operatingHours.isOpen
              ? restaurant.operatingHours.message?.ar || "مفتوح الآن ويستقبل الطلبات"
              : "مغلق حالياً"}
          </Badge>
        </CardContent>
      </Card>

      {/* Card 2: Phone Numbers — each phone in its own clean box */}
      {phoneEntries.length > 0 && (
        <section aria-labelledby="contact-phones-heading" className="space-y-3">
          <h2
            id="contact-phones-heading"
            className="flex items-center gap-2 px-1 text-base font-black text-text-primary"
          >
            <Phone className="size-4 text-primary" />
            <span>للطلب أو الاستفسار</span>
          </h2>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {phoneEntries.map((entry, idx) => {
              const telHref = getTelephoneHref(entry.phone);
              const waHref = toWhatsAppUrl(entry.whatsapp || entry.phone, restaurant.name.ar);
              return (
                <Card key={`${entry.phone}-${idx}`} className="border-border/80 bg-surface shadow-xs">
                  <CardContent className="space-y-3 p-4 sm:p-5">
                    <div className="flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <span className="block text-xs font-bold text-text-secondary">
                          {entry.label}
                        </span>
                        <span
                          dir="ltr"
                          className="mt-0.5 block text-right font-mono text-lg font-black text-text-primary tracking-wide"
                        >
                          {entry.phone}
                        </span>
                      </div>
                      <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary">
                        <Phone className="size-5" />
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      {telHref && (
                        <a
                          href={telHref}
                          className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-xl bg-primary px-3 py-2 text-xs font-bold text-primary-foreground transition-colors hover:bg-primary-hover"
                        >
                          <Phone className="size-3.5" />
                          <span>اتصال</span>
                        </a>
                      )}
                      {waHref && (
                        <a
                          href={waHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-xs font-bold text-emerald-700 transition-colors hover:bg-emerald-500/20 dark:text-emerald-300"
                        >
                          <MessageCircle className="size-3.5" />
                          <span>واتساب</span>
                        </a>
                      )}
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </section>
      )}

      {/* Card 3: Branches — each branch address + its own phone in a dedicated card */}
      <section aria-labelledby="contact-branches-heading" className="space-y-3">
        <h2
          id="contact-branches-heading"
          className="flex items-center gap-2 px-1 text-base font-black text-text-primary"
        >
          <Store className="size-4 text-primary" />
          <span>{branches.length > 1 ? "الفروع والعناوين" : "العنوان ومواعيد العمل"}</span>
        </h2>

        <div className="space-y-3">
          {branches.length > 0 ? (
            branches.map((branch, idx) => {
              const branchTel = getTelephoneHref(branch.phone);
              const branchWa = toWhatsAppUrl(branch.whatsapp || branch.phone, restaurant.name.ar);
              return (
                <Card key={branch.id || idx} className="border-border/80 bg-surface shadow-xs">
                  <CardContent className="space-y-3 p-5">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/70 pb-3">
                      <div className="flex items-center gap-2.5">
                        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary">
                          <MapPin className="size-5" />
                        </span>
                        <h3 className="text-base font-black text-text-primary">
                          {branch.name}
                        </h3>
                      </div>
                      <Badge variant={restaurant.operatingHours.isOpen ? "success" : "warning"}>
                        {restaurant.operatingHours.isOpen ? "مفتوح" : "مغلق"}
                      </Badge>
                    </div>

                    <p className="text-sm font-semibold leading-relaxed text-text-primary">
                      {branch.address}
                    </p>

                    {(branch.hours || restaurant.operatingHours.message?.ar) && (
                      <p className="flex items-center gap-2 text-xs text-text-secondary">
                        <Clock className="size-3.5 shrink-0 text-primary" />
                        <span>{branch.hours || restaurant.operatingHours.message?.ar}</span>
                      </p>
                    )}

                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      {branchTel && (
                        <a
                          href={branchTel}
                          className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-border bg-surface-secondary px-3.5 py-2 text-xs font-bold text-text-primary transition-colors hover:border-primary hover:text-primary"
                        >
                          <Phone className="size-3.5 text-primary" />
                          <span dir="ltr" className="font-mono">
                            {branch.phone}
                          </span>
                        </a>
                      )}
                      {branchWa && (
                        <a
                          href={branchWa}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-2 text-xs font-bold text-emerald-700 transition-colors hover:bg-emerald-500/20 dark:text-emerald-300"
                        >
                          <MessageCircle className="size-3.5" />
                          <span>واتساب الفرع</span>
                        </a>
                      )}
                      {branch.googleMapsUrl && (
                        <a
                          href={branch.googleMapsUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-border px-3.5 py-2 text-xs font-bold text-primary transition-colors hover:bg-primary/10"
                        >
                          <span>فتح على الخريطة</span>
                          <ExternalLink className="size-3.5" />
                        </a>
                      )}
                    </div>
                  </CardContent>
                </Card>
              );
            })
          ) : restaurant.contact.address ? (
            <Card className="border-border/80 bg-surface shadow-xs">
              <CardContent className="space-y-3 p-5">
                <div className="flex items-start gap-3">
                  <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary">
                    <MapPin className="size-5" />
                  </span>
                  <div className="space-y-1">
                    <h3 className="text-sm font-black text-text-primary">العنوان</h3>
                    <p className="text-sm text-text-secondary leading-relaxed">
                      {restaurant.contact.address}
                    </p>
                  </div>
                </div>
                {restaurant.contact.googleMapsUrl && (
                  <a
                    href={restaurant.contact.googleMapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-primary hover:underline"
                  >
                    <span>فتح الموقع في خرائط Google</span>
                    <ExternalLink className="size-3.5" />
                  </a>
                )}
              </CardContent>
            </Card>
          ) : null}
        </div>
      </section>

      {/* Card 4: Working Hours, Email & Active Social Links */}
      <Card className="border-border/80 bg-surface shadow-xs">
        <CardContent className="divide-y divide-border/70 p-0">
          <div className="flex items-center gap-3 p-4 sm:p-5">
            <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary">
              <Clock className="size-5" />
            </span>
            <div>
              <span className="block text-xs font-bold text-text-secondary">مواعيد العمل</span>
              <span className="text-sm font-bold text-text-primary">
                {restaurant.operatingHours.message?.ar ||
                  `يومياً من ${restaurant.operatingHours.open} إلى ${restaurant.operatingHours.close}`}
              </span>
            </div>
          </div>

          {restaurant.contact.email && (
            <a
              href={`mailto:${restaurant.contact.email}`}
              className="flex items-center justify-between gap-3 p-4 transition-colors hover:bg-surface-secondary sm:p-5"
            >
              <div className="flex items-center gap-3 min-w-0">
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary">
                  <Mail className="size-5" />
                </span>
                <div className="min-w-0">
                  <span className="block text-xs font-bold text-text-secondary">البريد الإلكتروني</span>
                  <span className="truncate block text-sm font-bold text-text-primary">
                    {restaurant.contact.email}
                  </span>
                </div>
              </div>
              <ExternalLink className="size-4 shrink-0 text-text-muted" />
            </a>
          )}

          {activeSocials.length > 0 && (
            <div className="space-y-3 p-4 sm:p-5">
              <div className="flex items-center gap-2 text-xs font-bold text-text-secondary">
                <Share2 className="size-4 text-primary" />
                <span>تابعنا على منصات التواصل</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {activeSocials.map((social) => (
                  <a
                    key={social.label}
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-surface-secondary px-3.5 py-2 text-xs font-bold text-text-primary transition-colors hover:border-primary hover:text-primary"
                  >
                    <span>{social.label}</span>
                    <ExternalLink className="size-3 text-text-muted" />
                  </a>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Card 5: Direct Message / Inquiry Form */}
      <Card className="border-border/80 bg-surface shadow-xs">
        <CardContent className="space-y-5 p-5 sm:p-7">
          <div className="space-y-1 border-b border-border pb-4">
            <h2 className="flex items-center gap-2 text-base font-black text-text-primary sm:text-lg">
              <MessageSquare className="size-5 text-primary" />
              <span>أرسل رسالة أو استفساراً</span>
            </h2>
            <p className="text-xs text-text-secondary leading-relaxed">
              نرحب باستفساراتكم وملاحظاتكم وطلبات المناسبات والعزومات.
            </p>
          </div>

          {isSuccess && (
            <div className="flex items-center gap-3 rounded-2xl border border-success/30 bg-success-subtle p-4 text-xs font-bold text-success">
              <CheckCircle2 className="size-5 shrink-0" />
              <span>تم استلام رسالتك بنجاح! سنعاود التواصل معك قريباً.</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="contact-name" className="text-xs font-bold text-text-primary">
                الاسم الكريم: <span className="text-rose-500">*</span>
              </label>
              <Input
                id="contact-name"
                placeholder="مثال: محمد السيد"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label htmlFor="contact-phone" className="text-xs font-bold text-text-primary">
                  رقم الهاتف:
                </label>
                <Input
                  id="contact-phone"
                  type="tel"
                  dir="ltr"
                  placeholder="010 1234 5678"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="contact-email" className="text-xs font-bold text-text-primary">
                  البريد الإلكتروني:
                </label>
                <Input
                  id="contact-email"
                  type="email"
                  dir="ltr"
                  placeholder="name@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="contact-subject" className="text-xs font-bold text-text-primary">
                موضوع الرسالة:
              </label>
              <select
                id="contact-subject"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="w-full rounded-xl border border-border bg-surface p-3 text-xs text-text-primary focus:outline-hidden focus:ring-1 focus:ring-primary"
              >
                <option value="general">استفسار عام</option>
                <option value="reservation">حجز طاولة أو مناسبة خاصة</option>
                <option value="corporate">طلبات شركات وعزومات</option>
                <option value="feedback">اقتراح أو ملاحظة لتطوير الخدمة</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="contact-message" className="text-xs font-bold text-text-primary">
                نص الرسالة: <span className="text-rose-500">*</span>
              </label>
              <Textarea
                id="contact-message"
                rows={4}
                placeholder="اكتب رسالتك أو تفاصيل استفسارك هنا..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                required
                className="resize-none text-xs"
              />
            </div>

            <Button
              type="submit"
              size="lg"
              isLoading={isSubmitting}
              className="w-full gap-2 rounded-xl py-3.5 text-sm font-bold shadow-sm"
            >
              <Send className="size-4" />
              <span>إرسال الرسالة الآن</span>
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
