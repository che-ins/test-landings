"use client";

import { useState, useSyncExternalStore } from "react";
import { loadConfig } from "@/entities/landingsConfig";

const subscribeNoop = () => () => {};
const getClientTrue = () => true;
const getServerFalse = () => false;

/**
 * Заглушка до тикета 03 (Config cards page).
 * Seed storage v2 при первом заходе.
 */
export function ConfigEditor() {
  const isClient = useSyncExternalStore(
    subscribeNoop,
    getClientTrue,
    getServerFalse,
  );
  const [ready, setReady] = useState(false);
  const [cardCount, setCardCount] = useState(0);

  if (isClient && !ready) {
    const config = loadConfig(window.localStorage);
    setCardCount(config.cards.length);
    setReady(true);
  }

  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-2xl font-semibold tracking-tight text-foreground">
        Config
      </h1>
      <p className="max-w-prose text-muted">
        Редактор Config card появится в следующем тикете. Сейчас в storage v2
        {ready ? ` ${cardCount} card(s)` : "…"}.
      </p>
    </div>
  );
}
