"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Phone,
  MessageCircle,
  MapPin,
  Mail,
  Clock,
  Send,
  ExternalLink,
  ChevronRight,
  Calendar,
  Share2,
  CheckCircle2,
  MessageSquare,
} from "lucide-react";
import { getTelephoneHref } from "@/lib/utils";
import { usePublicRestaurant } from "@/lib/context/public-settings";
import { useToast } from "@/components/ui/toast";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";

export function ContactView() {
  const restaurant = usePublicRestaurant();
  const hotline = getTelephoneHref(restaurant.contact.phone);
  const { showToast } = useToast();

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("general");
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  // Clean phone for WhatsApp link
  const rawWhatsapp = restaurant.contact.whatsapp ?? "";
  const cleanWhatsapp = rawWhatsapp.replace(/\D/g, "");
  const whatsappUrl = `https://wa.me/${cleanWhatsapp}?text=${encodeURIComponent(
    `السلام عليكم، أود الاستفسار بخصوص ${restaurant.name.ar}`
  )}`;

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

      // Reset form
      setName("");
      setPhone("");
      setEmail("");
      setMessage("");
    }, 600);
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-14 space-y-10">
      {/* Breadcrumb Navigation */}
      <nav
        aria-label="مسار التنقل"
        className="flex items-center gap-1.5 text-xs text-text-secondary"
      >
        <Link href="/" className="hover:text-primary transition-colors">
          الرئيسية
        </Link>
        <ChevronRight className="w-3.5 h-3.5 rotate-180 text-text-muted shrink-0" />
        <span className="text-text-primary font-bold">تواصل معنا</span>
      </nav>

      {/* Header Headline */}
      <div className="text-center space-y-2 max-w-2xl mx-auto">
        <span className="text-xs font-black text-primary uppercase tracking-wider">
          نسعد دائماً بخدمتكم
        </span>
        <h1 className="text-2xl sm:text-4xl font-black text-text-primary">
          تواصل مع {restaurant.name.ar}
        </h1>
        <p className="text-xs sm:text-sm text-text-secondary leading-relaxed">
          نرحب بجميع استفساراتكم حول حجوزات الطاولات والمناسبات الخاصة والعائلية، واقتراحاتكم لتطوير تجربتكم.
        </p>
      </div>

      {/* Top 3 Direct Contact Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Phone */}
        {hotline && (<a
          href={hotline}
          className="p-5 rounded-2xl bg-surface border border-border hover:border-primary/50 hover:shadow-xs transition-all group flex flex-col justify-between"
        >
          <div className="flex items-center justify-between pb-3">
            <div className="w-11 h-11 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
              <Phone className="w-5 h-5 stroke-[2]" />
            </div>
            <ExternalLink className="w-4 h-4 text-text-muted group-hover:text-primary transition-colors" />
          </div>
          <div>
            <span className="text-2xs text-text-muted block">الهاتف المباشر</span>
            <span
              dir="ltr"
              className="text-sm font-black text-text-primary group-hover:text-primary transition-colors block text-right font-mono"
            >
              {restaurant.contact.phone}
            </span>
          </div>
        </a>)}

        {/* WhatsApp */}
        {cleanWhatsapp && (<a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="p-5 rounded-2xl bg-surface border border-border hover:border-emerald-500/50 hover:shadow-xs transition-all group flex flex-col justify-between"
        >
          <div className="flex items-center justify-between pb-3">
            <div className="w-11 h-11 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 flex items-center justify-center">
              <MessageCircle className="w-5 h-5 stroke-[2]" />
            </div>
            <ExternalLink className="w-4 h-4 text-text-muted group-hover:text-emerald-600 transition-colors" />
          </div>
          <div>
            <span className="text-2xs text-text-muted block">واتساب خدمة العملاء</span>
            <span
              dir="ltr"
              className="text-sm font-black text-text-primary group-hover:text-emerald-600 transition-colors block text-right font-mono"
            >
              {restaurant.contact.whatsapp}
            </span>
          </div>
        </a>)}

        {/* Email */}
        {restaurant.contact.email && (
          <a
            href={`mailto:${restaurant.contact.email}`}
            className="p-5 rounded-2xl bg-surface border border-border hover:border-primary/50 hover:shadow-xs transition-all group flex flex-col justify-between"
          >
            <div className="flex items-center justify-between pb-3">
              <div className="w-11 h-11 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
                <Mail className="w-5 h-5 stroke-[2]" />
              </div>
              <ExternalLink className="w-4 h-4 text-text-muted group-hover:text-primary transition-colors" />
            </div>
            <div>
              <span className="text-2xs text-text-muted block">البريد الإلكتروني</span>
              <span className="text-xs font-bold text-text-primary group-hover:text-primary transition-colors truncate block">
                {restaurant.contact.email}
              </span>
            </div>
          </a>
        )}

        {/* Address */}
        {restaurant.contact.address && (
          restaurant.contact.googleMapsUrl ? (
            <a
              href={restaurant.contact.googleMapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="p-5 rounded-2xl bg-surface border border-border hover:border-primary/50 hover:shadow-xs transition-all group flex flex-col justify-between"
            >
              <div className="flex items-center justify-between pb-3">
                <div className="w-11 h-11 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
                  <MapPin className="w-5 h-5 stroke-[2]" />
                </div>
                <ExternalLink className="w-4 h-4 text-text-muted group-hover:text-primary transition-colors" />
              </div>
              <div>
                <span className="text-2xs text-text-muted block">موقع الفرع</span>
                <span className="text-xs font-bold text-text-primary group-hover:text-primary transition-colors line-clamp-2 block">
                  {restaurant.contact.address}
                </span>
              </div>
            </a>
          ) : (
            <div className="p-5 rounded-2xl bg-surface border border-border flex flex-col justify-between">
              <div className="flex items-center justify-between pb-3">
                <div className="w-11 h-11 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
                  <MapPin className="w-5 h-5 stroke-[2]" />
                </div>
              </div>
              <div>
                <span className="text-2xs text-text-muted block">موقع الفرع</span>
                <span className="text-xs font-bold text-text-primary line-clamp-2 block">
                  {restaurant.contact.address}
                </span>
              </div>
            </div>
          )
        )}
      </div>

      {/* Main Grid: Working Hours & Location vs Contact Form */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Right Column: Working Hours & Location & Socials */}
        <div className="lg:col-span-5 space-y-5">
          {/* Working Hours Card */}
          <Card className="border-border/80 bg-surface shadow-xs">
            <CardContent className="p-6 space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-border">
                <h2 className="text-sm sm:text-base font-black text-text-primary flex items-center gap-2">
                  <Clock className="w-4 h-4 text-primary" />
                  <span>مواعيد العمل والاستقبال</span>
                </h2>
                <Badge variant={restaurant.operatingHours.isOpen ? "success" : "warning"}>
                  {restaurant.operatingHours.isOpen ? "مفتوح الآن" : "مغلق"}
                </Badge>
              </div>

              <div className="space-y-3 text-xs">
                <div className="flex items-center justify-between py-1 border-b border-border/50">
                  <span className="text-text-secondary flex items-center gap-1.5 font-medium">
                    <Calendar className="w-3.5 h-3.5 text-text-muted" />
                    <span>أيام الأسبوع:</span>
                  </span>
                  <span className="font-bold text-text-primary">
                    طيلة أيام الأسبوع (الأحد - السبت)
                  </span>
                </div>

                <div className="flex items-center justify-between py-1 border-b border-border/50">
                  <span className="text-text-secondary flex items-center gap-1.5 font-medium">
                    <Clock className="w-3.5 h-3.5 text-text-muted" />
                    <span>ساعات الخدمة:</span>
                  </span>
                  <span className="font-bold text-text-primary font-mono" dir="ltr">
                    {restaurant.operatingHours.open} - {restaurant.operatingHours.close}
                  </span>
                </div>

                <div className="p-3 rounded-xl bg-surface-secondary text-2xs text-text-secondary leading-relaxed">
                  {restaurant.operatingHours.message?.ar}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Social Channels Card */}
          {restaurant.contact.socialLinks && (
            <Card className="border-border/80 bg-surface shadow-xs">
              <CardContent className="p-6 space-y-3.5">
                <h3 className="text-sm font-black text-text-primary flex items-center gap-2">
                  <Share2 className="w-4 h-4 text-primary" />
                  <span>تابعنا على منصات التواصل الاجتماعي</span>
                </h3>

                <div className="flex flex-wrap gap-2 pt-1">
                  {restaurant.contact.socialLinks.instagram && (
                    <a
                      href={restaurant.contact.socialLinks.instagram}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3 py-2 rounded-xl bg-surface-secondary border border-border text-xs font-bold text-text-secondary hover:text-primary hover:border-primary transition-colors flex items-center gap-1.5"
                    >
                      <span>Instagram</span>
                      <ExternalLink className="w-3 h-3 text-text-muted" />
                    </a>
                  )}

                  {restaurant.contact.socialLinks.twitter && (
                    <a
                      href={restaurant.contact.socialLinks.twitter}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3 py-2 rounded-xl bg-surface-secondary border border-border text-xs font-bold text-text-secondary hover:text-primary hover:border-primary transition-colors flex items-center gap-1.5"
                    >
                      <span>X / Twitter</span>
                      <ExternalLink className="w-3 h-3 text-text-muted" />
                    </a>
                  )}

                  {restaurant.contact.socialLinks.tiktok && (
                    <a
                      href={restaurant.contact.socialLinks.tiktok}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3 py-2 rounded-xl bg-surface-secondary border border-border text-xs font-bold text-text-secondary hover:text-primary hover:border-primary transition-colors flex items-center gap-1.5"
                    >
                      <span>TikTok</span>
                      <ExternalLink className="w-3 h-3 text-text-muted" />
                    </a>
                  )}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Location & Map Preview Card */}
          <Card className="border-border/80 bg-surface shadow-xs overflow-hidden">
            <CardContent className="p-6 space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-border">
                <h3 className="text-sm font-black text-text-primary flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-primary" />
                  <span>موقع المطعم على الخريطة</span>
                </h3>
              </div>

              <div className="p-4 rounded-2xl bg-surface-secondary border border-border space-y-2.5 text-xs text-right">
                <p className="font-bold text-text-primary">
                  {restaurant.contact.address}
                </p>
                <p className="text-2xs text-text-muted">
                  مواقف سيارات واسعة ومجانية متاحة لرواد المطعم أمام الفرع.
                </p>
                {restaurant.contact.googleMapsUrl && (
                  <a
                    href={restaurant.contact.googleMapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-primary hover:underline pt-1"
                  >
                    <span>فتح الموقع في خرائط Google</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Left Column: Direct Message / Inquiry Form */}
        <div className="lg:col-span-7">
          <Card className="border-border/80 bg-surface shadow-xs">
            <CardContent className="p-6 sm:p-8 space-y-5">
              <div className="space-y-1 pb-4 border-b border-border">
                <h2 className="text-lg sm:text-xl font-black text-text-primary flex items-center gap-2">
                  <MessageSquare className="w-5 h-5 text-primary" />
                  <span>أرسل رسالة أو استفساراً</span>
                </h2>
                <p className="text-xs text-text-secondary leading-relaxed">
                  فريقنا متاح دائماً للرد على أسئلتكم وملاحظاتكم في غضون وقت وجيز.
                </p>
              </div>

              {isSuccess && (
                <div className="p-4 rounded-2xl bg-success-subtle border border-success/30 flex items-center gap-3 text-success text-xs font-bold animate-in fade-in">
                  <CheckCircle2 className="w-5 h-5 shrink-0" />
                  <span>تم استلام رسالتك بنجاح! سنعاود التواصل معك قريباً.</span>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                {/* Name */}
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

                {/* Phone & Email Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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

                {/* Reason / Department */}
                <div className="space-y-1.5">
                  <label htmlFor="contact-subject" className="text-xs font-bold text-text-primary">
                    موضوع الرسالة:
                  </label>
                  <select
                    id="contact-subject"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    className="w-full text-xs p-3 rounded-xl bg-surface border border-border text-text-primary focus:outline-hidden focus:ring-1 focus:ring-primary"
                  >
                    <option value="general">استفسار عام</option>
                    <option value="reservation">حجز طاولة أو مناسبة خاصة</option>
                    <option value="corporate">طلبات شركات واجتماعات</option>
                    <option value="feedback">اقتراح أو ملاحظة لتطوير الخدمة</option>
                  </select>
                </div>

                {/* Message */}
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

                {/* Submit Button */}
                <Button
                  type="submit"
                  size="lg"
                  isLoading={isSubmitting}
                  className="w-full py-3.5 rounded-xl font-bold text-sm gap-2 shadow-sm"
                >
                  <Send className="w-4 h-4" />
                  <span>إرسال الرسالة الآن</span>
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
