export type BackupStatus = "completed" | "in_progress" | "failed";
export type BackupType = "full" | "database" | "menu" | "settings";

export interface BackupRecord {
  id: string;
  fileName: string;
  fileSizeBytes: number;
  status: BackupStatus;
  type?: BackupType;
  includesImages: boolean;
  createdBy: string;
  createdAt: string;
  downloadUrl?: string;
  notes?: string;
}
