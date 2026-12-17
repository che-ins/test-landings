import { describe, expect, it } from "vitest";

import {
  addCard,
  getCard,
  isCardConfigured,
  loadConfig,
  pathForEmbedCard,
  removeCard,
  saveConfig,
  updateCard,
} from "@/entities/landingsConfig";

import {
  createMemoryStorage,
  SAFE_BANNER_HTML,
  SAFE_WIDGET_HTML,
} from "./helpers";

describe("LandingsConfig cards CRUD", () => {
  it("save link / banner / widget with valid payload → configured", () => {
    const storage = createMemoryStorage();
    const { cards } = loadConfig(storage);
    const cardId = cards[0].id;

    saveConfig(
      {
        cards: [
          {
            id: cardId,
            type: "link",
            url: "https://funk.example/partner",
            label: "Buy",
          },
        ],
      },
      storage,
    );
    expect(isCardConfigured(getCard(loadConfig(storage), cardId)!)).toBe(true);

    saveConfig(
      {
        cards: [{ id: cardId, type: "banner", html: SAFE_BANNER_HTML }],
      },
      storage,
    );
    const bannerCard = getCard(loadConfig(storage), cardId)!;
    expect(isCardConfigured(bannerCard)).toBe(true);
    expect(bannerCard.html).toContain("luke.cherehapa.ru");
    expect(bannerCard.html).not.toContain("<script");

    saveConfig(
      {
        cards: [{ id: cardId, type: "widget", html: SAFE_WIDGET_HTML }],
      },
      storage,
    );
    const widgetCard = getCard(loadConfig(storage), cardId)!;
    expect(isCardConfigured(widgetCard)).toBe(true);
    expect(widgetCard.html).toContain("smallWidget.min.js");
  });

  it("several cards of the same type are independent by id", () => {
    const storage = createMemoryStorage();
    let config = loadConfig(storage);
    config = addCard(config);
    const [firstId, secondId] = [config.cards[0].id, config.cards[1].id];

    config = updateCard(config, firstId, {
      type: "link",
      url: "https://funk.example/one",
    });
    config = updateCard(config, secondId, {
      type: "link",
      url: "https://funk.example/two",
    });
    saveConfig(config, storage);

    const loaded = loadConfig(storage);
    expect(getCard(loaded, firstId)?.url).toBe("https://funk.example/one");
    expect(getCard(loaded, secondId)?.url).toBe("https://funk.example/two");
    expect(isCardConfigured(getCard(loaded, firstId)!)).toBe(true);
    expect(isCardConfigured(getCard(loaded, secondId)!)).toBe(true);
  });

  it("type change → payload cleared, same id, not configured", () => {
    const storage = createMemoryStorage();
    let config = loadConfig(storage);
    const cardId = config.cards[0].id;

    config = updateCard(config, cardId, {
      type: "link",
      url: "https://funk.example/keep-id",
      label: "L",
    });
    saveConfig(config, storage);

    config = updateCard(loadConfig(storage), cardId, { type: "banner" });
    expect(config.cards[0]).toEqual({ id: cardId, type: "banner" });
    expect(isCardConfigured(config.cards[0])).toBe(false);

    saveConfig(config, storage);
    expect(getCard(loadConfig(storage), cardId)).toEqual({
      id: cardId,
      type: "banner",
    });
  });

  it("remove card → get by id empty / not configured", () => {
    const storage = createMemoryStorage();
    let config = loadConfig(storage);
    config = addCard(config);
    const removedId = config.cards[0].id;
    const keptId = config.cards[1].id;

    config = removeCard(config, removedId);
    saveConfig(config, storage);

    const loaded = loadConfig(storage);
    expect(getCard(loaded, removedId)).toBeUndefined();
    expect(getCard(loaded, keptId)?.id).toBe(keptId);
  });

  it("pathForEmbedCard includes cardId as query id", () => {
    expect(pathForEmbedCard("abc-123")).toBe("/embed?id=abc-123");
    expect(pathForEmbedCard("550e8400-e29b-41d4-a716-446655440000")).toBe(
      "/embed?id=550e8400-e29b-41d4-a716-446655440000",
    );
  });
});
