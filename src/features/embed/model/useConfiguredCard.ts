"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, useSyncExternalStore } from "react";

import {
  getCard,
  isCardConfigured,
  loadConfig,
  type ConfigCard,
} from "@/entities/landingsConfig";

const subscribeNoop = () => () => {};

const getClientTrue = () => true;
const getServerFalse = () => false;

type CardState =
  | { status: "pending" }
  | { status: "redirect" }
  | { status: "ready"; card: ConfigCard };

/**
 * Грузит Config card по id из storage. Без id / неизвестный / неconfigured → replace `/`.
 */
export const useConfiguredCard = (cardId: string | null): ConfigCard | null => {
  const router = useRouter();
  const isClient = useSyncExternalStore(
    subscribeNoop,
    getClientTrue,
    getServerFalse,
  );
  const [state, setState] = useState<CardState>({ status: "pending" });

  if (isClient && state.status === "pending") {
    if (cardId === null || cardId.trim() === "") {
      setState({ status: "redirect" });
    } else {
      const config = loadConfig(window.localStorage);
      const card = getCard(config, cardId);

      if (card === undefined || !isCardConfigured(card)) {
        setState({ status: "redirect" });
      } else {
        setState({ status: "ready", card });
      }
    }
  }

  useEffect(() => {
    if (state.status === "redirect") {
      router.replace("/");
    }
  }, [state.status, router]);

  if (state.status !== "ready") {
    return null;
  }

  return state.card;
};
