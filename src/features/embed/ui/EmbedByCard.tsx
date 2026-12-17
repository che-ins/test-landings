"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";

import { useConfiguredCard } from "../model/useConfiguredCard";

import { BannerEmbed } from "./BannerEmbed";
import { LinkEmbed } from "./LinkEmbed";
import { WidgetEmbed } from "./WidgetEmbed";

const TYPE_TITLES = {
  link: "Ссылка",
  banner: "Баннер",
  widget: "Виджет",
} as const;

export function EmbedByCard() {
  const searchParams = useSearchParams();
  const cardId = searchParams.get("id");
  const card = useConfiguredCard(cardId);

  if (card === null || card.type === undefined) {
    return null;
  }

  return (
    <div className="flex flex-col gap-6">
      <p>
        <Link
          href="/"
          className="text-sm text-muted underline-offset-2 hover:underline"
        >
          ← Настройка
        </Link>
      </p>
      <h1 className="text-2xl font-semibold tracking-tight text-foreground">
        {TYPE_TITLES[card.type]}
      </h1>
      {card.type === "link" ? <LinkEmbed card={card} /> : null}
      {card.type === "banner" ? <BannerEmbed card={card} /> : null}
      {card.type === "widget" ? <WidgetEmbed card={card} /> : null}
    </div>
  );
}
