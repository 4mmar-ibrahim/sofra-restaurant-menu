"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { changeAdminPassword, sendAdminPasswordCode } from "@/lib/services/auth-service";

export function AdminPasswordForm() {
  const [isSaving, setIsSaving] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [needsCode, setNeedsCode] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSaving || isSending) return;
    const form = event.currentTarget;
    const data = new FormData(form);
    const current = String(data.get("current-password") ?? "");
    const next = String(data.get("new-password") ?? "");
    const confirmation = String(data.get("confirm-password") ?? "");
    const code = String(data.get("verification-code") ?? "").trim();
    setMessage("");
    setError("");

    if (next.length < 8 || next !== confirmation || current === next) {
      setError(next.length < 8 ? "اكتب ٨ أحرف على الأقل."
        : next !== confirmation ? "كلمتا المرور الجديدتان غير متطابقتين."
        : "اختار كلمة مرور مختلفة عن الحالية.");
      return;
    }

    setIsSaving(true);
    try {
      const result = await changeAdminPassword(current, next, code || undefined);
      if (result.error) {
        setError(result.error);
        if (result.needsCode) setNeedsCode(true);
        return;
      }
      form.reset();
      setNeedsCode(false);
      setMessage("تم تغيير كلمة المرور. استخدم الجديدة في تسجيل الدخول القادم.");
    } catch {
      setError("تعذّر الاتصال بخدمة تسجيل الدخول. حاول مرة تانية.");
    } finally {
      setIsSaving(false);
    }
  }

  async function sendCode() {
    setIsSending(true);
    setError("");
    setMessage("");
    try {
      if (await sendAdminPasswordCode()) setMessage("تم إرسال رمز التأكيد لحسابك.");
      else setError("تعذّر إرسال الرمز. حاول مرة تانية.");
    } catch {
      setError("تعذّر إرسال الرمز. حاول مرة تانية.");
    } finally {
      setIsSending(false);
    }
  }

  return (
    <Card className="w-full max-w-xl p-4 sm:p-6">
      <form method="post" onSubmit={submit} className="space-y-4">
        <fieldset disabled={isSaving || isSending} className="min-w-0 space-y-4">
          <Input label="كلمة المرور الحالية" name="current-password" type="password" autoComplete="current-password" required dir="ltr" />
          <Input label="كلمة المرور الجديدة" name="new-password" type="password" autoComplete="new-password" minLength={8} required dir="ltr" helperText="٨ أحرف على الأقل." />
          <Input label="تأكيد كلمة المرور الجديدة" name="confirm-password" type="password" autoComplete="new-password" minLength={8} required dir="ltr" />
          {needsCode && (
            <div className="space-y-2">
              <Input label="رمز التأكيد" name="verification-code" autoComplete="one-time-code" inputMode="numeric" required dir="ltr" />
              <Button type="button" variant="outline" onClick={sendCode} isLoading={isSending}>إرسال رمز التأكيد</Button>
            </div>
          )}
        </fieldset>
        {error && <p role="alert" className="text-sm font-bold text-danger">{error}</p>}
        {message && <p role="status" className="text-sm font-bold text-success">{message}</p>}
        <Button type="submit" isLoading={isSaving} disabled={isSending}>تغيير كلمة المرور</Button>
      </form>
    </Card>
  );
}
