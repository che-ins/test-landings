import { sanitizeBannerHtml } from "./bannerHtml";
import { LandingsConfigValidationError } from "./errors";
import { isHttpUrl } from "./htmlUtils";
import { CARD_TYPES } from "./types";
import type { CardType, ConfigCard, LandingsConfigData } from "./types";
import { sanitizeWidgetHtml } from "./widgetHtml";

export { LandingsConfigValidationError } from "./errors";

const isPlainObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const isCardType = (value: unknown): value is CardType =>
  typeof value === "string" &&
  (CARD_TYPES as readonly string[]).includes(value);

const requireStringField = (
  value: unknown,
  field: string,
  index: number,
): string => {
  if (typeof value !== "string") {
    throw new LandingsConfigValidationError(
      `Поле «${field}» в инструменте ${index + 1} должно быть строкой`,
    );
  }

  return value;
};

const parseCard = (value: unknown, index: number): ConfigCard => {
  if (!isPlainObject(value)) {
    throw new LandingsConfigValidationError(
      `Инструмент ${index + 1} должен быть объектом`,
    );
  }

  if (typeof value.id !== "string" || value.id.trim() === "") {
    throw new LandingsConfigValidationError(
      `У инструмента ${index + 1} должен быть непустой id`,
    );
  }

  const card: ConfigCard = { id: value.id };

  if (value.type !== undefined) {
    if (!isCardType(value.type)) {
      throw new LandingsConfigValidationError(
        `Тип инструмента ${index + 1}: выберите ссылку, баннер или виджет`,
      );
    }

    card.type = value.type;
  }

  if (value.url !== undefined) {
    card.url = requireStringField(value.url, "url", index);
  }

  if (value.label !== undefined) {
    card.label = requireStringField(value.label, "label", index);
  }

  if (value.html !== undefined) {
    card.html = requireStringField(value.html, "html", index);
  }

  return card;
};

/** Парсит JSON конфига; санитизирует HTML payload при наличии. */
export const parseConfigJson = (json: string): LandingsConfigData => {
  let raw: unknown;

  try {
    raw = JSON.parse(json);
  } catch {
    throw new LandingsConfigValidationError("Некорректный JSON конфига");
  }

  if (!isPlainObject(raw)) {
    throw new LandingsConfigValidationError("Конфиг должен быть объектом");
  }

  if (!Array.isArray(raw.cards)) {
    throw new LandingsConfigValidationError(
      "В конфиге должен быть массив инструментов",
    );
  }

  for (const key of Object.keys(raw)) {
    if (key !== "cards") {
      throw new LandingsConfigValidationError(
        `Неизвестное поле конфига: ${key}`,
      );
    }
  }

  const cards = raw.cards.map((item, index) =>
    normalizeCard(parseCard(item, index)),
  );

  return { cards };
};

const normalizeLinkPayload = (card: ConfigCard, next: ConfigCard): void => {
  if (card.url !== undefined && card.url.trim() !== "") {
    const url = card.url.trim();

    if (!isHttpUrl(url)) {
      throw new LandingsConfigValidationError("Укажите ссылку вида https://…");
    }

    next.url = url;
  }

  if (card.label !== undefined && card.label.trim() !== "") {
    next.label = card.label;
  }
};

const normalizeHtmlPayload = (card: ConfigCard): string =>
  card.type === "banner"
    ? sanitizeBannerHtml(card.html!)
    : sanitizeWidgetHtml(card.html!);

const normalizeCard = (card: ConfigCard): ConfigCard => {
  const next: ConfigCard = { id: card.id };

  if (card.type === undefined) {
    return next;
  }

  next.type = card.type;

  if (card.type === "link") {
    normalizeLinkPayload(card, next);

    return next;
  }

  if (card.html !== undefined && card.html.trim() !== "") {
    next.html = normalizeHtmlPayload(card);
  }

  return next;
};
