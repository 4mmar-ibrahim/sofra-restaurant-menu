"use client";

import { useState } from "react";
import { Download, RotateCcw, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/components/ui/toast";
import { createCloudBackup, downloadCloudBackup, readCloudBackup, restoreCloudBackup, wipeCloudData, type CloudBackup } from "@/lib/services/cloud-backup";

const CONFIRM_TEXT = "امسح بيانات المطعم";

export function AdminBackupView() {
  const { showToast } = useToast();
  const [busy, setBusy] = useState(false);
  const [backup, setBackup] = useState<CloudBackup>();
  const [operation, setOperation] = useState<"restore" | "wipe">();
  const [confirmation, setConfirmation] = useState("");

  function select(next?: "restore" | "wipe") {
    setConfirmation("");
    setOperation(next);
  }

  async function run(action: () => Promise<void>) {
    setBusy(true);
    try { await action(); }
    catch (error) {
      showToast({ title: error instanceof Error ? error.message : "تعذّر تنفيذ العملية", type: "error" });
    } finally { setBusy(false); }
  }

  async function apply() {
    if (confirmation !== CONFIRM_TEXT || !operation) return;
    await run(async () => {
      if (operation === "restore" && !backup) return;
      const result = operation === "restore" && backup ? await restoreCloudBackup(backup) : await wipeCloudData();
      showToast({
        title: operation === "restore" ? "تمت استعادة بيانات المطعم" : "تم مسح بيانات المطعم",
        description: result.browserRestored ? undefined : "اكتملت العملية على القاعدة وتعذّر تطبيق جزء من بيانات المتصفح.",
        type: result.browserRestored ? "success" : "warning",
      });
      setBackup(undefined);
      select();
    });
  }

  return (
    <div className="mx-auto max-w-4xl space-y-5">
      <h1 className="text-2xl font-black text-text-primary">النسخ الاحتياطي والاستعادة</h1>
      <div className="grid gap-4 sm:grid-cols-2">
        <Card>
          <CardHeader><CardTitle>تنزيل نسخة كاملة</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            <p className="text-sm text-text-secondary">تشمل بيانات المطعم في Supabase والصور وبيانات العملاء والطلبات، بالإضافة إلى البيانات المحفوظة في هذا المتصفح. احتفظ بالملف في مكان خاص.</p>
            <Button className="min-h-11 gap-2" disabled={busy} onClick={() => void run(async () => {
              downloadCloudBackup(await createCloudBackup());
              showToast({ title: "تم تجهيز ملف النسخة الاحتياطية", type: "success" });
            })}><Download className="size-4" /> تنزيل النسخة</Button>
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle>استعادة من ملف</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            <p className="text-sm text-text-secondary">اختر ملف النسخة الاحتياطية. الاستعادة تستبدل البيانات الحالية بمحتويات الملف.</p>
            <input type="file" accept=".json,application/json" aria-label="اختيار ملف النسخة الاحتياطية" disabled={busy} className="block max-w-full text-sm" onChange={(event) => {
              const file = event.currentTarget.files?.[0];
              event.currentTarget.value = "";
              if (!file) return;
              setBackup(undefined);
              select();
              void run(async () => { setBackup(await readCloudBackup(file)); select("restore"); });
            }} />
          </CardContent>
        </Card>
      </div>
      <Card className="border-danger">
        <CardHeader><CardTitle>مسح بيانات المطعم</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          <p className="text-sm text-text-secondary">يمسح المنيو والطلبات والعملاء المشتقين منها والطاولات والعروض والإعدادات والسجلات. حسابات تسجيل الدخول تظل متاحة لاستعادة البيانات.</p>
          <Button variant="danger" className="min-h-11 gap-2" disabled={busy} onClick={() => select("wipe")}><Trash2 className="size-4" /> مسح جميع البيانات</Button>
        </CardContent>
      </Card>
      {operation && (
        <Card className="border-danger">
          <CardHeader><CardTitle>{operation === "restore" ? "تأكيد استبدال البيانات" : "تأكيد المسح النهائي"}</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            {operation === "restore" && backup && <p className="text-sm text-text-secondary">النسخة بتاريخ {backup.createdAt.slice(0, 10)} · {backup.database.products.length} صنف · {backup.database.orders.length} طلب</p>}
            <label className="block space-y-2 text-sm font-bold">
              <span>اكتب «{CONFIRM_TEXT}» للتأكيد</span>
              <input value={confirmation} onChange={(event) => setConfirmation(event.target.value)} className="block min-h-11 w-full rounded-lg border border-border bg-surface-secondary px-3" />
            </label>
            <div className="flex flex-wrap gap-2">
              <Button variant="danger" disabled={busy || confirmation !== CONFIRM_TEXT} onClick={() => void apply()}><RotateCcw className="me-1 size-4" />{operation === "restore" ? "استعد النسخة" : "امسح البيانات"}</Button>
              <Button variant="outline" disabled={busy} onClick={() => select()}>إلغاء</Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
