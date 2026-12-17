import { isHttpUrl } from "./htmlUtils";
import type { CardType, ConfigCard, LandingsConfigData } from "./types";

const hasNonEmptyString = (value: string | undefined): boolean =>
  typeof value === "string" && value.trim().length > 0;

export const createCardId = (): string => crypto.randomUUID();

export const createEmptyCard = (): ConfigCard => ({ id: createCardId() });

export const isCardConfigured = (card: ConfigCard): boolean => {
  if (card.type === "link") {
    return typeof card.url === "string" && isHttpUrl(card.url.trim());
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

const applyLinkFields = (card: ConfigCard, patch: CardUpdate): void => {
  if (patch.url !== undefined) {
    card.url = patch.url;
  }

  if (patch.label !== undefined) {
    card.label = patch.label;
  }
};

/** Смена type сбрасывает старый payload; поля из того же patch для нового type применяются. */
const cardAfterTypeChange = (
  card: ConfigCard,
  patch: CardUpdate,
): ConfigCard => {
  const next: ConfigCard = { id: card.id, type: patch.type };

  if (patch.type === "link") {
    applyLinkFields(next, patch);
  } else if (patch.html !== undefined) {
    next.html = patch.html;
  }

  return next;
};

const cardWithPatch = (card: ConfigCard, patch: CardUpdate): ConfigCard => {
  const next: ConfigCard = { ...card };

  if (patch.type !== undefined) {
    next.type = patch.type;
  }

  applyLinkFields(next, patch);

  if (patch.html !== undefined) {
    next.html = patch.html;
  }

  return next;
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

    if (patch.type !== undefined && patch.type !== card.type) {
      return cardAfterTypeChange(card, patch);
    }

    return cardWithPatch(card, patch);
  }),
});
