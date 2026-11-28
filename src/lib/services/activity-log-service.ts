import type { ActivityLog, ActivityAction, StaffRole } from "@/types";

const ACTIVITY_STORAGE_KEY = "sofra_activity_logs_v2";

export const INITIAL_ACTIVITY_LOGS: ActivityLog[] = [];

/**
 * Retrieves all activity and audit logs.
 */
export async function getActivityLogs(): Promise<ActivityLog[]> {
  if (typeof window === "undefined") {
    return INITIAL_ACTIVITY_LOGS;
  }

  try {
    const raw = localStorage.getItem(ACTIVITY_STORAGE_KEY);
    if (raw) {
      return JSON.parse(raw);
    }
  } catch {
    // fallback
  }

  return INITIAL_ACTIVITY_LOGS;
}

/**
 * Logs a new sensitive activity or audit record.
 */
export async function logActivity(options: {
  action: ActivityAction;
  module: string;
  details: string;
  previousValue?: string;
  newValue?: string;
  userId?: string;
  userName?: string;
  role?: StaffRole;
}): Promise<ActivityLog> {
  const currentLogs = await getActivityLogs();

  const newLog: ActivityLog = {
    id: `act-${Date.now().toString().slice(-4)}`,
    userId: options.userId || "usr-01",
    userName: options.userName || "عبدالله الشريف",
    role: options.role || "owner",
    action: options.action,
    module: options.module,
    details: options.details,
    previousValue: options.previousValue,
    newValue: options.newValue,
    ipAddress: "192.168.1.10",
    createdAt: new Date().toISOString(),
  };

  const updatedLogs = [newLog, ...currentLogs];

  if (typeof window !== "undefined") {
    try {
      localStorage.setItem(ACTIVITY_STORAGE_KEY, JSON.stringify(updatedLogs));
    } catch {
      // ignore
    }
  }

  return newLog;
}

/**
 * Clears or resets activity logs.
 */
export async function clearActivityLogs(): Promise<void> {
  if (typeof window !== "undefined") {
    try {
      localStorage.setItem(ACTIVITY_STORAGE_KEY, JSON.stringify(INITIAL_ACTIVITY_LOGS));
    } catch {
      // ignore
    }
  }
}
