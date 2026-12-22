import type { PageId } from "@/config/pages";
import type { ServiceId } from "@/config/services";

export const analyticsEvents = [
  "call_click",
  "whatsapp_click",
  "lead_submit_success",
  "lead_submit_error",
  "service_select",
] as const;

export type AnalyticsEvent = (typeof analyticsEvents)[number];
export type AnalyticsData = { page?: PageId; service?: ServiceId };

declare global {
  interface Window {
    umami?: { track: (event: string, data?: Record<string, string>) => void };
  }
}

export function track(event: AnalyticsEvent, data: AnalyticsData): void {
  const detail = {
    ...(data.page ? { page: data.page } : {}),
    ...(data.service ? { service: data.service } : {}),
  };
  window.umami?.track(event, detail);
  window.dispatchEvent(new CustomEvent("site:analytics", { detail: { event, ...detail } }));
}
