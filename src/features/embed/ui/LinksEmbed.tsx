"use client";

import { useConfiguredSlot } from "../model/useConfiguredSlot";

/** Fixed `/links` снят; редирект на `/` до Embed by card id (тикет 04). */
export function LinksEmbed() {
  useConfiguredSlot();
  return null;
}
