"use client";

import { useConfiguredSlot } from "../model/useConfiguredSlot";

/** Fixed `/banners` снят; редирект на `/` до Embed by card id (тикет 04). */
export function BannersEmbed() {
  useConfiguredSlot();
  return null;
}
