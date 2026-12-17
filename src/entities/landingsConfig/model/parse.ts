import { sanitizeBannerHtml } from "./bannerHtml";
import { LandingsConfigValidationError } from "./errors";
import { CARD_TYPES } from "./types";
import type { CardType, ConfigCard, LandingsConfigData } from "./types";
import { sanitizeWidgetHtml } from "./widgetHtml";

export { LandingsConfigValidationError } from "./errors";

const isPlainObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const isCardType = (value: unknown): value is CardType =>
  typeof value === "string" && (CARD_TYPES as readonly string[]).includes(value);

const parseCard = (value: unknown, index: number): ConfigCard => {
  if (!isPlainObject(value)) {
    throw new LandingsConfigValidationError(
      `cards[${index}] must be an object`,
    );
  }
  if (typeof value.id !== "string" || value.id.trim() === "") {
    throw new LandingsConfigValidationError(
      `cards[${index}].id must be a non-empty string`,
    );
  }

  const card: ConfigCard = { id: value.id };

  if (value.type !== undefined) {
    if (!isCardType(value.type)) {
      throw new LandingsConfigValidationError(
        `cards[${index}].type must be link | banner | widget`,
      );
    }
    card.type = value.type;
  }

  if (value.url !== undefined) {
    if (typeof value.url !== "string") {
      throw new LandingsConfigValidationError(
        `cards[${index}].url must be a string`,
      );
    }
    card.url = value.url;
  }

  if (value.label !== undefined) {
    if (typeof value.label !== "string") {
      throw new LandingsConfigValidationError(
        `cards[${index}].label must be a string`,
      );
    }
    card.label = value.label;
  }

  if (value.html !== undefined) {
    if (typeof value.html !== "string") {
      throw new LandingsConfigValidationError(
        `cards[${index}].html must be a string`,
      );
    }
    card.html = value.html;
  }

  return card;
};

/** Парсит JSON конфига; санитизирует HTML payload при наличии. */
export const parseConfigJson = (json: string): LandingsConfigData => {
  let raw: unknown;
  try {
    raw = JSON.parse(json);
  } catch {
    throw new LandingsConfigValidationError("invalid JSON");
  }

  if (!isPlainObject(raw)) {
    throw new LandingsConfigValidationError("config must be an object");
  }

  if (!Array.isArray(raw.cards)) {
    throw new LandingsConfigValidationError("cards must be an array");
  }

  for (const key of Object.keys(raw)) {
    if (key !== "cards") {
      throw new LandingsConfigValidationError(`unknown config key: ${key}`);
    }
  }

  const cards = raw.cards.map((item, index) =>
    normalizeCard(parseCard(item, index), index),
  );

  return { cards };
};

const normalizeCard = (card: ConfigCard, index: number): ConfigCard => {
  const next: ConfigCard = { id: card.id };

  if (card.type === undefined) {
    return next;
  }

  next.type = card.type;

  if (card.type === "link") {
    if (card.url !== undefined && card.url.trim() !== "") {
      next.url = card.url.trim();
    }
    if (card.label !== undefined && card.label.trim() !== "") {
      next.label = card.label;
    }
    return next;
  }

  if (card.html !== undefined && card.html.trim() !== "") {
    try {
      next.html =
        card.type === "banner"
          ? sanitizeBannerHtml(card.html)
          : sanitizeWidgetHtml(card.html);
    } catch (error) {
      if (error instanceof LandingsConfigValidationError) {
        throw new LandingsConfigValidationError(
          `cards[${index}]: ${error.message}`,
        );
      }
      throw error;
    }
  }

  return next;
};
