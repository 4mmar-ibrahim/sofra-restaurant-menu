"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  Bell,
  BellRing,
  Volume2,
  VolumeX,
  CheckCheck,
  ExternalLink,
  Smartphone,
  Sparkles,
} from "lucide-react";
import type { Order } from "@/types";
import { getOrders } from "@/lib/services/order-service";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { useToast } from "@/components/ui/toast";
import { formatCurrency } from "@/lib/utils";

const SOUND_KEY = "sofra_admin_alert_sound_v1";
const ACK_KEY = "sofra_admin_ack_orders_v1";
const REMINDER_INTERVAL_MS = 2 * 60 * 1000; // 2 minutes
const POLL_INTERVAL_MS = 8_000; // 8 seconds

function urlBase64ToUint8Array(base64String: string): Uint8Array<ArrayBuffer> {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replaceAll("-", "+").replaceAll("_", "/");
  const raw = window.atob(base64);
  const buffer = new ArrayBuffer(raw.length);
  const output = new Uint8Array(buffer);
  for (let i = 0; i < raw.length; i += 1) {
    output[i] = raw.charCodeAt(i);
  }
  return output;
}

function readAckMap(): Record<string, boolean> {
  try {
    const raw = localStorage.getItem(ACK_KEY);
    return raw ? (JSON.parse(raw) as Record<string, boolean>) : {};
  } catch {
    return {};
  }
}

function writeAckMap(map: Record<string, boolean>) {
  try {
    localStorage.setItem(ACK_KEY, JSON.stringify(map));
  } catch {
    // ignore storage errors
  }
}

function playKitchenBell(audioCtxRef: React.MutableRefObject<AudioContext | null>) {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    if (!audioCtxRef.current) {
      audioCtxRef.current = new AudioCtx();
    }
    const ctx = audioCtxRef.current;
    if (ctx.state === "suspended") {
      void ctx.resume();
    }
    const now = ctx.currentTime;
    // Double kitchen bell chime: C6 -> E6 -> G6
    const notes = [
      { freq: 1046.5, start: 0, dur: 0.45, gain: 0.28 },
      { freq: 1318.5, start: 0.16, dur: 0.5, gain: 0.3 },
      { freq: 1568.0, start: 0.32, dur: 0.65, gain: 0.26 },
      { freq: 1046.5, start: 0.9, dur: 0.45, gain: 0.24 },
      { freq: 1318.5, start: 1.06, dur: 0.55, gain: 0.28 },
    ];
    for (const n of notes) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(n.freq, now + n.start);
      gain.gain.setValueAtTime(0.001, now + n.start);
      gain.gain.exponentialRampToValueAtTime(n.gain, now + n.start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + n.start + n.dur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + n.start);
      osc.stop(now + n.start + n.dur + 0.05);
    }
  } catch {
    // browser autoplay policy may block until user interacts
  }
}

async function showBrowserNotification(title: string, body: string, tag: string) {
  if (typeof window === "undefined" || !("Notification" in window)) return;
  if (Notification.permission !== "granted") return;

  try {
    if ("serviceWorker" in navigator) {
      const reg = await navigator.serviceWorker.getRegistration();
      if (reg) {
        await reg.showNotification(title, {
          body,
          icon: "/site-icon?v=1",
          badge: "/site-icon?v=1",
          tag,
          renotify: true,
          requireInteraction: true,
          dir: "rtl",
          lang: "ar",
          data: { url: "/admin/orders" },
        } as NotificationOptions);
        return;
      }
    }
    new Notification(title, { body, icon: "/site-icon?v=1", tag });
  } catch {
    // ignore notification errors
  }
}

export function OrderAlertMonitor() {
  const { showToast } = useToast();
  const [open, setOpen] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [pendingOrders, setPendingOrders] = useState<Order[]>([]);
  const [unackedOrders, setUnackedOrders] = useState<Order[]>([]);
  const [pushStatus, setPushStatus] = useState<"unknown" | "ready" | "subscribed" | "unsupported">("unknown");
  const [subscribing, setSubscribing] = useState(false);

  const audioCtxRef = useRef<AudioContext | null>(null);
  const lastNotifiedRef = useRef<Map<string, number>>(new Map());
  const soundEnabledRef = useRef(true);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(SOUND_KEY);
      if (saved === "0") {
        setSoundEnabled(false);
        soundEnabledRef.current = false;
      }
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    soundEnabledRef.current = soundEnabled;
  }, [soundEnabled]);

  // Close popover on outside click
  useEffect(() => {
    if (!open) return;
    const handleClick = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [open]);

  // Register SW and check push status
  useEffect(() => {
    if (typeof window === "undefined" || !("serviceWorker" in navigator) || !("PushManager" in window)) {
      setPushStatus("unsupported");
      return;
    }
    navigator.serviceWorker
      .register("/sw.js")
      .then(async (reg) => {
        const sub = await reg.pushManager.getSubscription();
        setPushStatus(sub ? "subscribed" : "ready");
      })
      .catch(() => setPushStatus("unsupported"));
  }, []);

  const triggerAlert = useCallback((ordersToAlert: Order[], isReminder: boolean) => {
    if (ordersToAlert.length === 0) return;
    const first = ordersToAlert[0];
    const title = isReminder
      ? ordersToAlert.length === 1
        ? `تذكير: طلب ${first.orderNumber} لم يُراجَع!`
        : `تذكير: ${ordersToAlert.length} طلبات في الانتظار!`
      : ordersToAlert.length === 1
        ? `طلب جديد: ${first.orderNumber}`
        : `${ordersToAlert.length} طلبات جديدة!`;

    const detail = first.tableNumber
      ? `طاولة ${first.tableNumber} • ${formatCurrency(first.total)}`
      : `${first.customerName || "عميل"} • ${formatCurrency(first.total)}`;

    if (soundEnabledRef.current) {
      playKitchenBell(audioCtxRef);
    }
    void showBrowserNotification(title, detail, isReminder ? `reminder-${first.id}` : `order-${first.id}`);
    showToast({
      title,
      description: detail,
      type: isReminder ? "warning" : "info",
    });
  }, [showToast]);

  // Poll pending orders & fire immediate + 2-minute repeat reminders
  useEffect(() => {
    let active = true;

    async function checkOrders() {
      try {
        const all = await getOrders();
        if (!active) return;

        const pending = all.filter((o) => o.status === "pending");
        setPendingOrders(pending);

        const ackMap = readAckMap();
        const unacked = pending.filter((o) => !ackMap[o.id]);
        setUnackedOrders(unacked);

        const now = Date.now();
        const newAlerts: Order[] = [];
        const reminderAlerts: Order[] = [];

        for (const ord of unacked) {
          const lastAt = lastNotifiedRef.current.get(ord.id);
          if (lastAt === undefined) {
            newAlerts.push(ord);
            lastNotifiedRef.current.set(ord.id, now);
          } else if (now - lastAt >= REMINDER_INTERVAL_MS) {
            reminderAlerts.push(ord);
            lastNotifiedRef.current.set(ord.id, now);
          }
        }

        // Clean resolved orders from ref
        const activeIds = new Set(unacked.map((o) => o.id));
        for (const id of lastNotifiedRef.current.keys()) {
          if (!activeIds.has(id)) {
            lastNotifiedRef.current.delete(id);
          }
        }

        if (newAlerts.length > 0) {
          triggerAlert(newAlerts, false);
        } else if (reminderAlerts.length > 0) {
          triggerAlert(reminderAlerts, true);
        }
      } catch {
        // silent retry on next tick
      }
    }

    void checkOrders();
    const timer = window.setInterval(checkOrders, POLL_INTERVAL_MS);
    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, [triggerAlert]);

  const acknowledgeAll = () => {
    const map = readAckMap();
    for (const o of unackedOrders) {
      map[o.id] = true;
    }
    writeAckMap(map);
    setUnackedOrders([]);
    showToast({ title: "تم إيقاف التذكير للطلبات الحالية", type: "success" });
  };

  const toggleSound = () => {
    const next = !soundEnabled;
    setSoundEnabled(next);
    try {
      localStorage.setItem(SOUND_KEY, next ? "1" : "0");
    } catch {
      // ignore
    }
    if (next) {
      playKitchenBell(audioCtxRef);
    }
  };

  const handleEnableBackgroundPush = async () => {
    if (typeof window === "undefined" || !("Notification" in window)) {
      showToast({ title: "المتصفح لا يدعم الإشعارات", type: "error" });
      return;
    }

    setSubscribing(true);
    try {
      const perm = await Notification.requestPermission();
      if (perm !== "granted") {
        showToast({
          title: "تم رفض إذن الإشعارات",
          description: "اسمح بالإشعارات من إعدادات المتصفح لاستقبال تنبيهات الطلبات.",
          type: "warning",
        });
        return;
      }

      playKitchenBell(audioCtxRef);

      const keyRes = await fetch("/api/push/public-key");
      const keyJson = (await keyRes.json()) as { configured: boolean; publicKey: string | null };

      if (!keyJson.configured || !keyJson.publicKey || pushStatus === "unsupported") {
        showToast({
          title: "تم تفعيل إشعارات المتصفح والصوت",
          description: "ستصلك الإشعارات والتذكيرات كل دقيقتين طالما لوحة الإدارة مفتوحة.",
          type: "success",
        });
        return;
      }

      const reg = await navigator.serviceWorker.register("/sw.js");
      await navigator.serviceWorker.ready;
      const sub = await reg.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(keyJson.publicKey),
      });

      const supabase = getSupabaseBrowserClient();
      const token = (await supabase?.auth.getSession())?.data.session?.access_token;
      if (!token) {
        showToast({ title: "سجّل الدخول أولاً لتفعيل إشعارات الخلفية", type: "error" });
        return;
      }

      const saveRes = await fetch("/api/push/subscribe", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(sub.toJSON()),
      });

      if (!saveRes.ok) {
        showToast({
          title: "تعذّر حفظ اشتراك إشعارات الخلفية",
          description: "تأكد من إضافة جدول push_subscriptions في Supabase.",
          type: "warning",
        });
        return;
      }

      setPushStatus("subscribed");
      showToast({
        title: "تم تفعيل إشعارات الخلفية بنجاح!",
        description: "ستصلك تنبيهات الطلبات على جهازك حتى لو أغلقت الموقع.",
        type: "success",
      });
    } catch {
      showToast({ title: "تعذّر تفعيل الإشعارات", type: "error" });
    } finally {
      setSubscribing(false);
    }
  };

  const handleTestAlert = async () => {
    if ("Notification" in window && Notification.permission === "default") {
      await Notification.requestPermission();
    }
    playKitchenBell(audioCtxRef);
    await showBrowserNotification("اختبار جرس الطلبات", "طلب تجريبي — النظام يعمل بصوت وتنبيه!", "test-alert");
    showToast({ title: "تم تشغيل اختبار الجرس والإشعار", type: "success" });

    if (pushStatus === "subscribed") {
      try {
        const supabase = getSupabaseBrowserClient();
        const token = (await supabase?.auth.getSession())?.data.session?.access_token;
        if (token) {
          await fetch("/api/push/test", {
            method: "POST",
            headers: { Authorization: `Bearer ${token}` },
          });
        }
      } catch {
        // ignore push test error
      }
    }
  };

  return (
    <div className="relative" ref={containerRef}>
      {/* Bell trigger button */}
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label="تنبيهات الطلبات"
        aria-expanded={open}
        className={`relative grid size-11 place-items-center rounded-xl border transition-colors cursor-pointer ${
          unackedOrders.length > 0
            ? "border-rose-500/60 bg-rose-500/15 text-rose-600 dark:text-rose-400 animate-pulse"
            : "border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
        }`}
        title="إشعارات الطلبات الفورية"
      >
        {unackedOrders.length > 0 ? <BellRing className="w-4 h-4" /> : <Bell className="w-4 h-4" />}
        {pendingOrders.length > 0 && (
          <span className="absolute -top-1.5 -end-1.5 min-w-[20px] h-5 px-1 rounded-full bg-rose-600 text-[10px] font-black text-white flex items-center justify-center shadow-sm tabular-nums ring-2 ring-white dark:ring-slate-900">
            {pendingOrders.length}
          </span>
        )}
      </button>

      {/* Dropdown Popover */}
      {open && (
        <div
          dir="rtl"
          className="fixed sm:absolute left-3 right-3 sm:left-0 sm:right-auto top-16 sm:top-13 z-50 sm:w-80 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-xl p-3.5 space-y-3"
        >
          <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-2.5">
            <div>
              <h3 className="text-xs font-black text-slate-900 dark:text-white">
                تنبيهات الطلبات المباشرة
              </h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                تذكير كل دقيقتين للطلبات غير المُراجَعة
              </p>
            </div>
            <button
              type="button"
              onClick={toggleSound}
              className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-bold cursor-pointer ${
                soundEnabled
                  ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                  : "bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400"
              }`}
            >
              {soundEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
              <span>{soundEnabled ? "الصوت مفعل" : "مكتوم"}</span>
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={handleEnableBackgroundPush}
              disabled={subscribing}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-amber-500 px-2.5 py-2 text-[11px] font-black text-slate-950 hover:bg-amber-400 transition-colors cursor-pointer disabled:opacity-50"
            >
              <Smartphone className="w-3.5 h-3.5 shrink-0" />
              <span>{pushStatus === "subscribed" ? "مفعل بالخلفية ✓" : "تفعيل الإشعارات"}</span>
            </button>
            <button
              type="button"
              onClick={handleTestAlert}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-2.5 py-2 text-[11px] font-bold text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5 shrink-0 text-amber-500" />
              <span>اختبار الجرس</span>
            </button>
          </div>

          {/* Pending Orders List */}
          <div className="max-h-56 overflow-y-auto space-y-2">
            {pendingOrders.length === 0 ? (
              <p className="py-5 text-center text-xs text-slate-500 dark:text-slate-400">
                لا توجد طلبات جديدة في الانتظار حالياً.
              </p>
            ) : (
              pendingOrders.slice(0, 6).map((ord) => (
                <Link
                  key={ord.id}
                  href="/admin/orders"
                  onClick={() => {
                    const map = readAckMap();
                    map[ord.id] = true;
                    writeAckMap(map);
                    setUnackedOrders((prev) => prev.filter((o) => o.id !== ord.id));
                    setOpen(false);
                  }}
                  className="flex items-center justify-between gap-2 rounded-xl border border-amber-500/30 bg-amber-500/5 p-2.5 hover:bg-amber-500/15 transition-colors"
                >
                  <div className="min-w-0">
                    <span className="block font-mono text-xs font-black text-slate-900 dark:text-white truncate">
                      {ord.orderNumber}
                    </span>
                    <span className="block text-[11px] text-slate-600 dark:text-slate-300 truncate">
                      {ord.tableNumber ? `طاولة ${ord.tableNumber}` : ord.customerName || "عميل"}
                    </span>
                  </div>
                  <div className="shrink-0 text-left">
                    <span className="block font-mono text-xs font-bold text-amber-600 dark:text-amber-400">
                      {formatCurrency(ord.total)}
                    </span>
                    <ExternalLink className="w-3 h-3 text-slate-400 ms-auto" />
                  </div>
                </Link>
              ))
            )}
          </div>

          <div className="flex items-center justify-between gap-2 border-t border-slate-200 dark:border-slate-800 pt-2.5">
            {unackedOrders.length > 0 && (
              <button
                type="button"
                onClick={acknowledgeAll}
                className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1.5 text-[11px] font-bold text-white hover:bg-emerald-500 cursor-pointer"
              >
                <CheckCheck className="w-3.5 h-3.5" />
                <span>تم الاطلاع</span>
              </button>
            )}
            <Link
              href="/admin/orders"
              onClick={() => setOpen(false)}
              className="ms-auto text-[11px] font-bold text-amber-600 dark:text-amber-400 hover:underline"
            >
              عرض كل الطلبات
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
