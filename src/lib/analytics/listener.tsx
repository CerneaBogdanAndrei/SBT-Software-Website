"use client";

import { useEffect } from "react";
import type { PageId } from "@/config/pages";
import type { ServiceId } from "@/config/services";
import { rememberCampaign } from "./campaign";
import { analyticsEvents, track, type AnalyticsEvent } from "./events";

export function PageBehaviour() {
  useEffect(() => {
    rememberCampaign();
    const onClick = (event: MouseEvent) => {
      const link = event.target instanceof Element ? event.target.closest("a") : null;
      if (!link) return;
      link.closest<HTMLElement>("[popover]")?.hidePopover();
      const name = link.dataset.event as AnalyticsEvent | undefined;
      if (!name || !analyticsEvents.includes(name)) return;
      track(name, {
        page: link.dataset.page as PageId | undefined,
        service: link.dataset.service as ServiceId | undefined,
      });
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);
  return null;
}
