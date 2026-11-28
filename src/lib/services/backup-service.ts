import type { BackupRecord, BackupType } from "@/types";
import { initialBackups } from "@/data/defaults/backups";
import { initialRestaurant } from "@/data/defaults/restaurant";
import { initialSettings } from "@/data/defaults/settings";
import { initialProducts } from "@/data/defaults/products";
import { initialCategories } from "@/data/defaults/categories";
import { initialOrders } from "@/data/defaults/orders";
import { initialTables } from "@/data/defaults/tables";
import { initialCustomers } from "@/data/defaults/customers";
import { logActivity } from "@/lib/services/activity-log-service";

const BACKUP_STORAGE_KEY = "sofra_backups_v2";

export async function getBackups(): Promise<BackupRecord[]> {
  if (typeof window === "undefined") {
    return initialBackups;
  }

  try {
    const raw = localStorage.getItem(BACKUP_STORAGE_KEY);
    if (raw) {
      return JSON.parse(raw);
    }
  } catch {
    // fallback
  }

  return initialBackups;
}

/**
 * Creates a new backup record and persists it.
 */
export async function createBackup(options: {
  type: BackupType;
  includesImages: boolean;
  notes?: string;
  createdBy?: string;
}): Promise<BackupRecord> {
  const current = await getBackups();
  const dateStr = new Date().toISOString().split("T")[0].replace(/-/g, "_");
  const randomSuffix = Math.floor(1000 + Math.random() * 9000);

  const estimatedSize =
    options.type === "full"
      ? options.includesImages
        ? 18456000
        : 3845000
      : options.type === "menu"
      ? 1250000
      : 840000;

  const newRecord: BackupRecord = {
    id: `bk-${Date.now().toString().slice(-4)}`,
    fileName: `backup_sofra_${options.type}_${dateStr}_${randomSuffix}.${
      options.includesImages ? "zip" : "json"
    }`,
    fileSizeBytes: estimatedSize,
    status: "completed",
    type: options.type,
    includesImages: options.includesImages,
    createdBy: options.createdBy || "عبدالله الشريف (المالك)",
    createdAt: new Date().toISOString(),
    notes: options.notes,
  };

  const updated = [newRecord, ...current];

  if (typeof window !== "undefined") {
    try {
      localStorage.setItem(BACKUP_STORAGE_KEY, JSON.stringify(updated));
    } catch {
      // ignore
    }
  }

  await logActivity({
    action: "backup_generated",
    module: "backup",
    details: `إنشاء نسخة احتياطية جديدة (${options.type}): ${newRecord.fileName}`,
    newValue: JSON.stringify({ fileName: newRecord.fileName, size: newRecord.fileSizeBytes }),
  });

  return newRecord;
}

/**
 * Generates and triggers actual browser download of the restaurant dataset.
 */
export function downloadBackupData(record: BackupRecord): void {
  if (typeof window === "undefined") return;

  const exportPayload = {
    metadata: {
      backupId: record.id,
      fileName: record.fileName,
      version: "2.0.0",
      system: "Sofra Gourmet Ordering OS",
      exportedAt: new Date().toISOString(),
      type: record.type || "full",
      includesImages: record.includesImages,
    },
    data: {
      restaurant: initialRestaurant,
      settings: initialSettings,
      categories: initialCategories,
      products: initialProducts,
      orders: initialOrders,
      tables: initialTables,
      customers: initialCustomers,
    },
  };

  const jsonString = `data:text/json;charset=utf-8,${encodeURIComponent(
    JSON.stringify(exportPayload, null, 2)
  )}`;

  const downloadAnchor = document.createElement("a");
  downloadAnchor.setAttribute("href", jsonString);
  downloadAnchor.setAttribute("download", record.fileName.replace(/\.zip$/, ".json"));
  document.body.appendChild(downloadAnchor);
  downloadAnchor.click();
  downloadAnchor.remove();
}

/**
 * Simulates restoring a backup with full audit record.
 */
export async function restoreBackup(
  backupId: string
): Promise<{ success: boolean; message: string }> {
  const current = await getBackups();
  const record = current.find((b) => b.id === backupId);

  if (!record) {
    throw new Error("النسخة الاحتياطية المحددة غير موجودة.");
  }

  // Record audit log
  await logActivity({
    action: "backup_restored",
    module: "backup",
    details: `استعادة البيانات من النسخة الاحتياطية: ${record.fileName}`,
    previousValue: "current_live_database_state",
    newValue: `restored_from_${record.fileName}`,
  });

  return {
    success: true,
    message: `تمت محاكاة استعادة البيانات بنجاح من النسخة (${record.fileName}).`,
  };
}

/**
 * Deletes a backup record.
 */
export async function deleteBackup(backupId: string): Promise<void> {
  const current = await getBackups();
  const filtered = current.filter((b) => b.id !== backupId);

  if (typeof window !== "undefined") {
    try {
      localStorage.setItem(BACKUP_STORAGE_KEY, JSON.stringify(filtered));
    } catch {
      // ignore
    }
  }

  await logActivity({
    action: "settings_updated",
    module: "backup",
    details: `حذف ملف النسخة الاحتياطية معرف ${backupId}`,
  });
}
