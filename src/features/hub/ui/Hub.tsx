"use client";

import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import {
  isCardConfigured,
  loadConfig,
  pathForEmbedCard,
  type ConfigCard,
} from "@/entities/landingsConfig";

const subscribeNoop = () => () => {};
const getClientTrue = () => true;
const getServerFalse = () => false;

/**
 * Временный хаб до тикета 03 (Config на `/`) и 04 (`/embed?id=`).
 * Показывает configured cards из storage v2.
 */
export function Hub() {
  const isClient = useSyncExternalStore(
    subscribeNoop,
    getClientTrue,
    getServerFalse,
  );
  const [ready, setReady] = useState(false);
  const [configuredCards, setConfiguredCards] = useState<ConfigCard[]>([]);

  if (isClient && !ready) {
    const config = loadConfig(window.localStorage);
    setConfiguredCards(config.cards.filter((card) => isCardConfigured(card)));
    setReady(true);
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">
          Хаб
        </h1>
        <p className="max-w-prose text-muted">
          Config cards модель в storage v2 готова; UI редактора — следующий
          тикет.
        </p>
      </div>

      <p>
        <Link href="/config">Открыть Config</Link>
      </p>

      {ready && configuredCards.length > 0 ? (
        <nav aria-label="Настроенные Embed">
          <ul className="flex flex-col gap-2">
            {configuredCards.map((card) => (
              <li key={card.id}>
                <Link href={pathForEmbedCard(card.id)}>
                  {card.type ?? "card"} ({card.id})
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      ) : null}

      {ready && configuredCards.length === 0 ? (
        <p className="text-sm text-muted">
          Пока нет configured cards. Заполните Config (после тикета 03) и
          вернитесь сюда.
        </p>
      ) : null}
    </div>
  );
}
