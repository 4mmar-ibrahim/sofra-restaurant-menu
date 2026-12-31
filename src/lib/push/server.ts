import * as webpush from "web-push";
import { createServerClient } from "@/lib/supabase/server";

export interface PushPayload {
  title: string;
  body: string;
  url?: string;
  tag?: string;
}

export function isWebPushConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY &&
      process.env.VAPID_PRIVATE_KEY &&
      process.env.VAPID_SUBJECT
  );
}

function configureWebPush(): boolean {
  if (!isWebPushConfigured()) return false;
  try {
    webpush.setVapidDetails(
      process.env.VAPID_SUBJECT!,
      process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY!,
      process.env.VAPID_PRIVATE_KEY!
    );
    return true;
  } catch {
    return false;
  }
}

export async function sendOrderPushNotification(payload: PushPayload): Promise<{
  sent: number;
  failed: number;
  skipped?: string;
}> {
  if (!configureWebPush()) {
    return { sent: 0, failed: 0, skipped: "vapid_not_configured" };
  }

  const supabase = createServerClient();
  if (!supabase) {
    return { sent: 0, failed: 0, skipped: "supabase_not_configured" };
  }

  const { data: subs, error } = await supabase
    .from("push_subscriptions")
    .select("endpoint, p256dh, auth");

  if (error || !subs || subs.length === 0) {
    return { sent: 0, failed: 0, skipped: error ? "table_missing" : "no_subscribers" };
  }

  let sent = 0;
  let failed = 0;
  const expiredEndpoints: string[] = [];
  const bodyString = JSON.stringify(payload);

  await Promise.allSettled(
    subs.map(async (sub) => {
      try {
        await webpush.sendNotification(
          {
            endpoint: sub.endpoint,
            keys: { p256dh: sub.p256dh, auth: sub.auth },
          },
          bodyString,
          { TTL: 120, urgency: "high" }
        );
        sent += 1;
      } catch (err: unknown) {
        failed += 1;
        const statusCode =
          typeof err === "object" && err !== null && "statusCode" in err
            ? Number((err as { statusCode?: number }).statusCode)
            : 0;
        if (statusCode === 404 || statusCode === 410) {
          expiredEndpoints.push(sub.endpoint);
        }
      }
    })
  );

  if (expiredEndpoints.length > 0) {
    await supabase.from("push_subscriptions").delete().in("endpoint", expiredEndpoints);
  }

  return { sent, failed };
}
