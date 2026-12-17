"use client";

import { useConfiguredSlot } from "../model/useConfiguredSlot";

/** Fixed `/widgets/*` сняты; редирект на `/` до Embed by card id (тикет 04). */
export function WidgetsEmbed() {
  useConfiguredSlot();
  return null;
}
