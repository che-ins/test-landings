import type { CardType, ConfigCard, LandingsConfigData } from "./types";

const hasNonEmptyString = (value: string | undefined): boolean =>
  typeof value === "string" && value.trim().length > 0;

export const createCardId = (): string => crypto.randomUUID();

export const createEmptyCard = (): ConfigCard => ({ id: createCardId() });

export const isCardConfigured = (card: ConfigCard): boolean => {
  if (card.type === "link") {
    return hasNonEmptyString(card.url);
  }
  if (card.type === "banner" || card.type === "widget") {
    return hasNonEmptyString(card.html);
  }
  return false;
};

export const getCard = (
  config: LandingsConfigData,
  cardId: string,
): ConfigCard | undefined => config.cards.find((card) => card.id === cardId);

export const addCard = (config: LandingsConfigData): LandingsConfigData => ({
  cards: [...config.cards, createEmptyCard()],
});

export const removeCard = (
  config: LandingsConfigData,
  cardId: string,
): LandingsConfigData => ({
  cards: config.cards.filter((card) => card.id !== cardId),
});

export type CardUpdate = {
  type?: CardType;
  url?: string;
  label?: string;
  html?: string;
};

export const updateCard = (
  config: LandingsConfigData,
  cardId: string,
  patch: CardUpdate,
): LandingsConfigData => ({
  cards: config.cards.map((card) => {
    if (card.id !== cardId) {
      return card;
    }

    // Смена type сбрасывает старый payload; поля из того же patch для нового type применяются.
    if (patch.type !== undefined && patch.type !== card.type) {
      const next: ConfigCard = { id: card.id, type: patch.type };
      if (patch.type === "link") {
        if (patch.url !== undefined) {
          next.url = patch.url;
        }
        if (patch.label !== undefined) {
          next.label = patch.label;
        }
      } else if (patch.html !== undefined) {
        next.html = patch.html;
      }
      return next;
    }

    const next: ConfigCard = { ...card };
    if (patch.type !== undefined) {
      next.type = patch.type;
    }
    if (patch.url !== undefined) {
      next.url = patch.url;
    }
    if (patch.label !== undefined) {
      next.label = patch.label;
    }
    if (patch.html !== undefined) {
      next.html = patch.html;
    }
    return next;
  }),
});
