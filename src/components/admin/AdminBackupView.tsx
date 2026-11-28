"use client";

import React, { useState, useEffect, useMemo } from "react";
import {
  HardDrive,
  Download,
  RotateCcw,
  Plus,
  CheckCircle2,
  AlertTriangle,
  ShieldAlert,
  Trash2,
  FileArchive,
  RefreshCw,
  X,
  Database,
  Check,
} from "lucide-react";
import type { BackupRecord, BackupType } from "@/types";
import {
  getBackups,
  createBackup,
  restoreBackup,
  deleteBackup,
  downloadBackupData,
} from "@/lib/services/backup-service";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import { formatDate } from "@/lib/utils";

const BACKUP_TYPE_LABELS: Record<BackupType, { ar: string; desc: string }> = {
  full: {
    ar: "نسخة نظام كاملة (Full Backup)",
    desc: "تشمل كافة قواعد البيانات: المنيو، الطلبات، العملاء، الطاولات، والإعدادات.",
  },
  database: {
    ar: "قاعدة البيانات فقط (Database Only)",
    desc: "سجلات الطلبات والعملاء وحسابات النظام بدون أصول الصور.",
  },
  menu: {
    ar: "قائمة الطعام والتصنيفات (Menu & Categories)",
    desc: "الأطباق، الأسعار، المجموعات، وأكواد الخصم والعروض.",
  },
  settings: {
    ar: "إعدادات المتجر والفاتورة (System Settings)",
    desc: "الهوية، مواعيد العمل، نسب الضرائب، وتخصيص الفواتير.",
  },
};

export function AdminBackupView() {
  const { showToast } = useToast();

  const [backups, setBackups] = useState<BackupRecord[]>([]);
  const [loading, setLoading] = useState(true);

  // Create Backup Modal
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [backupType, setBackupType] = useState<BackupType>("full");
  const [includeImages, setIncludeImages] = useState(true);
  const [backupNotes, setBackupNotes] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [generationProgress, setGenerationProgress] = useState(0);

  // Restore Modal
  const [isRestoreModalOpen, setIsRestoreModalOpen] = useState(false);
  const [targetBackupForRestore, setTargetBackupForRestore] = useState<BackupRecord | null>(null);
  const [confirmationInput, setConfirmationInput] = useState("");
  const [isRestoring, setIsRestoring] = useState(false);

  // Load backups asynchronously (React 19 compliant)
  useEffect(() => {
    Promise.resolve().then(() => {
      getBackups().then((res) => {
        setBackups(res);
        setLoading(false);
      });
    });
  }, []);

  // Total Storage Size
  const totalStorageSizeMb = useMemo(() => {
    const bytes = backups.reduce((sum, b) => sum + b.fileSizeBytes, 0);
    return (bytes / (1024 * 1024)).toFixed(1);
  }, [backups]);

  // Handle Create Backup
  const handleStartCreateBackup = () => {
    setIsGenerating(true);
    setGenerationProgress(15);

    setTimeout(() => setGenerationProgress(45), 400);
    setTimeout(() => setGenerationProgress(80), 800);

    setTimeout(async () => {
      try {
        const created = await createBackup({
          type: backupType,
          includesImages: includeImages,
          notes: backupNotes,
        });

        setBackups((prev) => [created, ...prev]);
        setIsGenerating(false);
        setIsCreateModalOpen(false);
        setGenerationProgress(0);

        showToast({
          title: "تم إنشاء النسخة الاحتياطية",
          description: `تم توليد وحفظ ملف النسخة الاحتياطية (${created.fileName}) بنجاح.`,
          type: "success",
        });
      } catch {
        setIsGenerating(false);
        showToast({
          title: "فشل الإنشاء",
          description: "تعذر توليد النسخة الاحتياطية، يرجى المحاولة لاحقاً.",
          type: "error",
        });
      }
    }, 1300);
  };

  // Handle Download Backup
  const handleDownload = (record: BackupRecord) => {
    downloadBackupData(record);
    showToast({
      title: "جاري تنزيل النسخة",
      description: `بدأ تنزيل ملف البيانات (${record.fileName}).`,
      type: "success",
    });
  };

  // Open Restore Confirmation Modal
  const handleOpenRestoreModal = (record: BackupRecord) => {
    setTargetBackupForRestore(record);
    setConfirmationInput("");
    setIsRestoreModalOpen(true);
  };

  // Execute Restore Backup
  const handleConfirmRestore = async () => {
    if (!targetBackupForRestore) return;
    setIsRestoring(true);

    setTimeout(async () => {
      try {
        const res = await restoreBackup(targetBackupForRestore.id);
        setIsRestoring(false);
        setIsRestoreModalOpen(false);
        showToast({
          title: "تمت الاستعادة بنجاح",
          description: res.message,
          type: "success",
        });
      } catch (err: unknown) {
        setIsRestoring(false);
        showToast({
          title: "فشل الاستعادة",
          description: err instanceof Error ? err.message : "حدث خطأ أثناء الاستعادة.",
          type: "error",
        });
      }
    }, 1500);
  };

  // Delete Backup
  const handleDeleteBackup = async (record: BackupRecord) => {
    if (confirm(`هل أنت متأكد من حذف النسخة الاحتياطية (${record.fileName})؟ لا يمكن التراجع عن هذا الإجراء.`)) {
      try {
        await deleteBackup(record.id);
        setBackups((prev) => prev.filter((b) => b.id !== record.id));
        showToast({
          title: "تم الحذف",
          description: "تم حذف ملف النسخة الاحتياطية بنجاح.",
          type: "success",
        });
      } catch {
        showToast({
          title: "خطأ",
          description: "تعذر حذف النسخة الاحتياطية.",
          type: "error",
        });
      }
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-stone-200 dark:border-stone-800 pb-5">
        <div>
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="border-amber-500/30 text-amber-600 bg-amber-50/50 dark:bg-amber-950/20 text-xs">
              استمرارية الأعمال والأمان
            </Badge>
          </div>
          <h1 className="text-xl sm:text-2xl font-black text-stone-900 dark:text-stone-100 mt-1">
            النسخ الاحتياطي واستعادة البيانات (Backup & Disaster Recovery)
          </h1>
          <p className="text-xs text-stone-500 mt-1">
            إنشاء، تنزيل، واستعادة لقطات آمنة لقواعد بيانات المطعم، سجلات المبيعات، والمنيو مع التشفير الكامل.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <Button
            type="button"
            size="sm"
            onClick={() => {
              setBackupType("full");
              setIncludeImages(true);
              setBackupNotes("");
              setIsCreateModalOpen(true);
            }}
            className="text-xs bg-amber-600 hover:bg-amber-700 text-white font-bold gap-1.5 shadow-sm"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>إنشاء نسخة احتياطية فورية</span>
          </Button>
        </div>
      </div>

      {/* Safety Notice & Backend Disclaimer */}
      <div className="p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-xs text-amber-900 dark:text-amber-200 flex items-start gap-2.5">
        <ShieldAlert className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
        <div className="space-y-0.5">
          <p className="font-bold">واجهات تجريبية (Mock Backup Architecture):</p>
          <p className="text-[11px] text-stone-600 dark:text-stone-300 leading-relaxed">
            زر <strong>&quot;تنزيل النسخة&quot;</strong> يُولّد ملف JSON حقيقي يحتوي على كافة بيانات المتجر المحاكية في بيئة العمل الحالية. عمليات الاستعادة محاكاة تفاعلياً ومعدة للربط المباشر مع سحابة التخزين وقواعد بيانات PostgreSQL / MongoDB في الـ Backend.
          </p>
        </div>
      </div>

      {/* Backup Status Overview Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="p-5 border-stone-200 dark:border-stone-800 flex items-center gap-4">
          <div className="w-11 h-11 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <div className="space-y-0.5">
            <span className="text-2xs text-stone-500 block font-medium">النسخ التلقائي المجدول</span>
            <span className="text-xs font-black text-stone-900 dark:text-stone-100 block">
              يومياً في 03:00 فجراً
            </span>
            <span className="text-[10px] text-emerald-600 font-semibold">مفعّل ونشط على السحابة</span>
          </div>
        </Card>

        <Card className="p-5 border-stone-200 dark:border-stone-800 flex items-center gap-4">
          <div className="w-11 h-11 rounded-2xl bg-amber-50 dark:bg-amber-950/40 text-amber-600 flex items-center justify-center shrink-0">
            <HardDrive className="w-5 h-5" />
          </div>
          <div className="space-y-0.5">
            <span className="text-2xs text-stone-500 block font-medium">إجمالي حجم النسخ المحفوظة</span>
            <span className="text-xs font-black text-stone-900 dark:text-stone-100 block font-mono">
              {totalStorageSizeMb} MB
            </span>
            <span className="text-[10px] text-stone-400">من أصل 50 GB سعة تخزين سحابية</span>
          </div>
        </Card>

        <Card className="p-5 border-stone-200 dark:border-stone-800 flex items-center gap-4">
          <div className="w-11 h-11 rounded-2xl bg-blue-50 dark:bg-blue-950/40 text-blue-600 flex items-center justify-center shrink-0">
            <Database className="w-5 h-5" />
          </div>
          <div className="space-y-0.5">
            <span className="text-2xs text-stone-500 block font-medium">عدد النسخ المتوفرة</span>
            <span className="text-xs font-black text-stone-900 dark:text-stone-100 block font-mono">
              {backups.length} نسخ احتياطية
            </span>
            <span className="text-[10px] text-stone-400">آخر نسخة: منذ ساعات قليلة</span>
          </div>
        </Card>
      </div>

      {/* Backups List Table */}
      <Card className="border-stone-200 dark:border-stone-800 overflow-hidden">
        <CardHeader className="p-4 border-b border-stone-100 dark:border-stone-800 flex flex-row items-center justify-between">
          <CardTitle className="text-sm font-bold flex items-center gap-2">
            <FileArchive className="w-4 h-4 text-amber-600" />
            <span>سجل النسخ الاحتياطية (Backup History)</span>
          </CardTitle>
          <span className="text-2xs text-stone-400 font-mono">
            {backups.length} ملف متوفر
          </span>
        </CardHeader>
        <CardContent className="p-0 overflow-x-auto">
          {loading ? (
            <div className="p-8 text-center text-xs text-stone-500">جاري فحص النسخ الاحتياطية...</div>
          ) : backups.length === 0 ? (
            <div className="p-12 text-center space-y-2">
              <HardDrive className="w-8 h-8 mx-auto text-stone-300 dark:text-stone-700" />
              <p className="text-xs font-bold text-stone-700 dark:text-stone-300">لا توجد نسخ احتياطية محفوظة</p>
              <p className="text-2xs text-stone-400">يمكنك إنشاء أول نسخة احتياطية فورية الآن بنقرة واحدة.</p>
            </div>
          ) : (
            <table className="w-full text-right text-xs min-w-[720px]">
              <thead className="bg-stone-50 dark:bg-stone-900/80 border-b border-stone-200 dark:border-stone-800 text-stone-500">
                <tr>
                  <th className="py-3 px-4 font-semibold">اسم ملف النسخة</th>
                  <th className="py-3 px-4 font-semibold">النوع والنطاق</th>
                  <th className="py-3 px-4 font-semibold">الحجم</th>
                  <th className="py-3 px-4 font-semibold">الصور والمرفقات</th>
                  <th className="py-3 px-4 font-semibold">تاريخ الإنشاء</th>
                  <th className="py-3 px-4 font-semibold">أنشئت بواسطة</th>
                  <th className="py-3 px-4 font-semibold">الحالة</th>
                  <th className="py-3 px-4 font-semibold text-center">الإجراءات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 dark:divide-stone-800">
                {backups.map((bk) => (
                  <tr
                    key={bk.id}
                    className="hover:bg-stone-50/60 dark:hover:bg-stone-900/40 transition-colors"
                  >
                    {/* File Name */}
                    <td className="py-3.5 px-4 font-mono font-bold text-stone-900 dark:text-stone-100">
                      <div className="flex items-center gap-2">
                        <FileArchive className="w-4 h-4 text-amber-600 shrink-0" />
                        <span className="truncate max-w-xs">{bk.fileName}</span>
                      </div>
                    </td>

                    {/* Type */}
                    <td className="py-3.5 px-4">
                      <span className="text-stone-700 dark:text-stone-300 font-medium">
                        {BACKUP_TYPE_LABELS[bk.type || "full"]?.ar || "نسخة كاملة"}
                      </span>
                    </td>

                    {/* Size */}
                    <td className="py-3.5 px-4 font-mono text-stone-500">
                      {(bk.fileSizeBytes / (1024 * 1024)).toFixed(2)} MB
                    </td>

                    {/* Images Included */}
                    <td className="py-3.5 px-4 text-stone-600 dark:text-stone-400">
                      {bk.includesImages ? (
                        <span className="inline-flex items-center gap-1 text-emerald-600 font-medium">
                          <Check className="w-3.5 h-3.5" />
                          <span>شاملة الصور</span>
                        </span>
                      ) : (
                        <span className="text-stone-400">قواعد البيانات فقط</span>
                      )}
                    </td>

                    {/* Timestamp */}
                    <td className="py-3.5 px-4 font-mono text-stone-400 text-[11px] whitespace-nowrap">
                      {formatDate(bk.createdAt)}
                    </td>

                    {/* Created By */}
                    <td className="py-3.5 px-4 text-stone-500 font-medium">{bk.createdBy}</td>

                    {/* Status */}
                    <td className="py-3.5 px-4">
                      <Badge variant="success">مكتملة وجاهزة</Badge>
                    </td>

                    {/* Actions */}
                    <td className="py-3.5 px-4 text-center">
                      <div className="flex items-center justify-center gap-1.5">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => handleDownload(bk)}
                          className="h-7 px-2.5 text-2xs gap-1 border-stone-200 dark:border-stone-800 text-stone-700 dark:text-stone-300 hover:text-amber-600 font-semibold"
                          title="تنزيل ملف النسخة الاحتياطية"
                        >
                          <Download className="w-3 h-3" />
                          <span>تنزيل</span>
                        </Button>

                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => handleOpenRestoreModal(bk)}
                          className="h-7 px-2.5 text-2xs gap-1 border-stone-200 dark:border-stone-800 text-amber-600 hover:text-amber-700 font-semibold"
                          title="استعادة هذه النسخة"
                        >
                          <RotateCcw className="w-3 h-3" />
                          <span>استعادة</span>
                        </Button>

                        <button
                          type="button"
                          onClick={() => handleDeleteBackup(bk)}
                          className="p-1.5 rounded-lg text-stone-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/20 transition-colors"
                          title="حذف النسخة"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </CardContent>
      </Card>

      {/* ========================================================================= */}
      {/* MODAL 1: CREATE BACKUP */}
      {/* ========================================================================= */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-stone-900 rounded-3xl border border-stone-200 dark:border-stone-800 max-w-lg w-full p-6 space-y-5 shadow-2xl animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between border-b border-stone-100 dark:border-stone-800 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-amber-50 dark:bg-amber-950/40 text-amber-600 flex items-center justify-center">
                  <HardDrive className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-bold text-stone-900 dark:text-stone-100 text-sm">
                    إنشاء نسخة احتياطية جديدة
                  </h3>
                  <p className="text-2xs text-stone-500">
                    توليد لقطة بيانات فورية وتخزينها سحابياً
                  </p>
                </div>
              </div>

              {!isGenerating && (
                <button
                  type="button"
                  onClick={() => setIsCreateModalOpen(false)}
                  className="text-stone-400 hover:text-stone-600 p-1 rounded-lg"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {isGenerating ? (
              <div className="py-8 space-y-4 text-center">
                <div className="w-12 h-12 mx-auto rounded-full bg-amber-50 dark:bg-amber-950/40 text-amber-600 flex items-center justify-center animate-spin">
                  <RefreshCw className="w-6 h-6" />
                </div>
                <div className="space-y-1">
                  <p className="font-bold text-stone-900 dark:text-stone-100 text-xs">
                    جاري تجميع قواعد البيانات وضغط الملفات...
                  </p>
                  <p className="text-2xs text-stone-500">
                    اكتمال المعالجة ({generationProgress}%)
                  </p>
                </div>
                <div className="w-full bg-stone-100 dark:bg-stone-800 h-2 rounded-full overflow-hidden max-w-xs mx-auto">
                  <div
                    className="bg-amber-600 h-full transition-all duration-300"
                    style={{ width: `${generationProgress}%` }}
                  />
                </div>
              </div>
            ) : (
              <div className="space-y-4 text-xs">
                {/* Backup Type Selection */}
                <div className="space-y-2">
                  <label className="block font-semibold text-stone-700 dark:text-stone-300">
                    نطاق ومحتوى النسخة الاحتياطية:
                  </label>
                  <div className="space-y-2">
                    {(Object.keys(BACKUP_TYPE_LABELS) as BackupType[]).map((t) => (
                      <label
                        key={t}
                        className={`p-3 rounded-xl border-2 cursor-pointer transition-all flex items-start gap-3 ${
                          backupType === t
                            ? "border-amber-600 bg-amber-50/50 dark:bg-amber-950/20"
                            : "border-stone-200 dark:border-stone-800 hover:border-amber-400"
                        }`}
                      >
                        <input
                          type="radio"
                          name="backupType"
                          checked={backupType === t}
                          onChange={() => setBackupType(t)}
                          className="mt-1 text-amber-600"
                        />
                        <div className="space-y-0.5">
                          <span className="font-bold text-stone-900 dark:text-stone-100 block">
                            {BACKUP_TYPE_LABELS[t].ar}
                          </span>
                          <p className="text-2xs text-stone-500">{BACKUP_TYPE_LABELS[t].desc}</p>
                        </div>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Include Images Option */}
                <label className="flex items-center gap-2 p-2.5 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-900/50 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={includeImages}
                    onChange={(e) => setIncludeImages(e.target.checked)}
                    className="rounded text-amber-600"
                  />
                  <div className="space-y-0.5">
                    <span className="font-bold text-stone-800 dark:text-stone-200 block">
                      تضمين أصول وصور الأطباق المرفوعة
                    </span>
                    <span className="text-[11px] text-stone-500">
                      يزيد حجم النسخة التقديري بنحو 15 ميجابايت لكنه يضمن استعادة كاملة للشاشات
                    </span>
                  </div>
                </label>

                {/* Optional Note */}
                <div className="space-y-1">
                  <label className="block font-semibold text-stone-700 dark:text-stone-300">
                    ملاحظات أو وسم للنسخة (اختياري)
                  </label>
                  <input
                    type="text"
                    value={backupNotes}
                    onChange={(e) => setBackupNotes(e.target.value)}
                    placeholder="مثال: نسخة يدوية قبل تعديل أسعار الموسم..."
                    className="w-full px-3 py-2 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-950 text-xs"
                  />
                </div>

                <div className="pt-3 border-t border-stone-100 dark:border-stone-800 flex items-center justify-end gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setIsCreateModalOpen(false)}
                    className="text-xs"
                  >
                    إلغاء
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    onClick={handleStartCreateBackup}
                    className="text-xs bg-amber-600 hover:bg-amber-700 text-white font-bold"
                  >
                    بدء توليد النسخة الآن
                  </Button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL 2: HIGH SAFETY RESTORE CONFIRMATION */}
      {/* ========================================================================= */}
      {isRestoreModalOpen && targetBackupForRestore && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-stone-900 rounded-3xl border border-stone-200 dark:border-stone-800 max-w-md w-full p-6 space-y-4 shadow-2xl animate-in fade-in zoom-in-95">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-red-50 dark:bg-red-950/40 text-red-600 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-stone-900 dark:text-stone-100 text-sm">
                  تحذير أمان: استعادة النسخة الاحتياطية
                </h3>
                <p className="text-2xs text-stone-500">
                  عملية حساسة تؤثر مباشرة على قواعد البيانات الحية
                </p>
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-red-50/50 dark:bg-red-950/20 border border-red-200 dark:border-red-900/30 text-xs text-red-900 dark:text-red-200 space-y-1.5 leading-relaxed">
              <p className="font-bold">يرجى الانتباه قبل المتابعة:</p>
              <p className="text-[11px] text-stone-600 dark:text-stone-300">
                استعادة النسخة (<strong>{targetBackupForRestore.fileName}</strong>) ستقوم بالكتابة فوق البيانات الحالية وإعادتها إلى التاريخ الموثق في{" "}
                <span className="font-mono font-bold">{formatDate(targetBackupForRestore.createdAt)}</span>.
              </p>
            </div>

            <div className="space-y-1.5 text-xs">
              <label className="block font-semibold text-stone-700 dark:text-stone-300">
                لتأكيد العملية، يرجى كتابة كلمة <span className="text-red-600 font-mono font-bold">RESTORE</span> أدناه:
              </label>
              <input
                type="text"
                value={confirmationInput}
                onChange={(e) => setConfirmationInput(e.target.value)}
                placeholder="اكتب RESTORE هنا..."
                className="w-full px-3 py-2 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-950 text-xs font-mono tracking-wider text-center font-bold"
              />
            </div>

            <div className="pt-2 flex items-center justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setIsRestoreModalOpen(false)}
                disabled={isRestoring}
                className="text-xs"
              >
                إلغاء
              </Button>
              <Button
                type="button"
                size="sm"
                disabled={confirmationInput.trim().toUpperCase() !== "RESTORE" || isRestoring}
                onClick={handleConfirmRestore}
                className="text-xs bg-red-600 hover:bg-red-700 text-white font-bold"
              >
                {isRestoring ? "جاري الاستعادة..." : "تأكيد واستعادة البيانات"}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
