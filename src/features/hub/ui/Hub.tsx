"use client";

import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import {
  listConfiguredSlots,
  loadConfig,
  pathForEmbedSlot,
  type EmbedSlotId,
} from "@/entities/landings-config";
import { labelForEmbedSlot } from "../model/slot-label";

const subscribeNoop = () => () => {};
const getClientTrue = () => true;
const getServerFalse = () => false;

export function Hub() {
  const isClient = useSyncExternalStore(
    subscribeNoop,
    getClientTrue,
    getServerFalse,
  );
  const [ready, setReady] = useState(false);
  const [configuredSlots, setConfiguredSlots] = useState<EmbedSlotId[]>([]);

  if (isClient && !ready) {
    const config = loadConfig(window.localStorage);
    setConfiguredSlots(listConfiguredSlots(config));
    setReady(true);
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">
          Хаб
        </h1>
        <p className="max-w-prose text-muted">
          Ссылки на Embed появляются после сохранения слота на Config.
        </p>
      </div>

      <p>
        <Link href="/config">Открыть Config</Link>
      </p>

      {ready && configuredSlots.length > 0 ? (
        <nav aria-label="Настроенные Embed">
          <ul className="flex flex-col gap-2">
            {configuredSlots.map((slotId) => (
              <li key={slotId}>
                <Link href={pathForEmbedSlot(slotId)}>
                  {labelForEmbedSlot(slotId)}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      ) : null}

      {ready && configuredSlots.length === 0 ? (
        <p className="text-sm text-muted">
          Пока нет настроенных слотов. Заполните Config и вернитесь сюда.
        </p>
      ) : null}
    </div>
  );
}
