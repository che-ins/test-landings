"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, useSyncExternalStore } from "react";
import {
  isSlotConfigured,
  loadConfig,
  type EmbedSlotId,
  type LandingsConfigData,
} from "@/entities/landings-config";

const subscribeNoop = () => () => {};
const getClientTrue = () => true;
const getServerFalse = () => false;

type SlotState =
  | { status: "pending" }
  | { status: "redirect" }
  | { status: "ready"; config: LandingsConfigData };

/**
 * Читает слот из localStorage. Пустой / не configured → replace на Config.
 * Возвращает config только когда слот готов к Embed; иначе null (pending/redirect).
 */
export const useConfiguredSlot = (
  slotId: EmbedSlotId,
): LandingsConfigData | null => {
  const router = useRouter();
  const isClient = useSyncExternalStore(
    subscribeNoop,
    getClientTrue,
    getServerFalse,
  );
  const [state, setState] = useState<SlotState>({ status: "pending" });

  if (isClient && state.status === "pending") {
    const config = loadConfig(window.localStorage);
    if (!isSlotConfigured(slotId, config)) {
      setState({ status: "redirect" });
    } else {
      setState({ status: "ready", config });
    }
  }

  useEffect(() => {
    if (state.status === "redirect") {
      router.replace("/config");
    }
  }, [state.status, router]);

  if (state.status !== "ready") {
    return null;
  }
  return state.config;
};
