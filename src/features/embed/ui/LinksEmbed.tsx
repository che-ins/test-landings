"use client";

import { useConfiguredSlot } from "../model/use-configured-slot";

export function LinksEmbed() {
  const config = useConfiguredSlot("links");
  if (config === null || config.links === undefined) {
    return null;
  }

  const { url, label } = config.links;
  const text = label?.trim() ? label.trim() : url;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">
          Ссылка
        </h1>
        <p className="max-w-prose text-muted">
          Партнёрская ссылка из слота links. Клик должен уводить на фанк.
        </p>
      </div>
      <p>
        <a href={url} rel="noopener noreferrer">
          {text}
        </a>
      </p>
    </div>
  );
}
