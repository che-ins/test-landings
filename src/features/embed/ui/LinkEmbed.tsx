import type { ConfigCard } from "@/entities/landingsConfig";

type LinkEmbedProps = {
  card: ConfigCard;
};

export function LinkEmbed({ card }: LinkEmbedProps) {
  const url = card.url ?? "";
  const label = card.label?.trim() ? card.label.trim() : url;

  return (
    <a href={url} target="_blank" rel="noopener noreferrer">
      {label}
    </a>
  );
}
