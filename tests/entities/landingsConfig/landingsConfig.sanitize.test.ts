import { describe, expect, it } from "vitest";

import {
  getCard,
  isCardConfigured,
  LandingsConfigValidationError,
  loadConfig,
  sanitizeBannerHtml,
  sanitizeWidgetHtml,
  saveConfig,
  STORAGE_KEY,
  updateCard,
} from "@/entities/landingsConfig";

import {
  createMemoryStorage,
  SAFE_BANNER_HTML,
  SAFE_WIDGET_HTML,
} from "./helpers";

describe("LandingsConfig sanitize / validation", () => {
  it("failed validation / sanitize on save → storage unchanged", () => {
    const storage = createMemoryStorage();
    let config = loadConfig(storage);
    const cardId = config.cards[0].id;
    config = updateCard(config, cardId, {
      type: "link",
      url: "https://funk.example/keep",
    });
    saveConfig(config, storage);
    const before = storage.getItem(STORAGE_KEY);

    expect(() =>
      saveConfig(
        {
          cards: [
            {
              id: cardId,
              type: "banner",
              html: `<a href="javascript:alert(1)"><img src="https://cdn.example/x.png" alt="x"/></a>`,
            },
          ],
        },
        storage,
      ),
    ).toThrow(LandingsConfigValidationError);

    expect(() =>
      saveConfig(
        {
          cards: [
            {
              id: cardId,
              type: "widget",
              html: `<script src="javascript:alert(1)"></script>`,
            },
          ],
        },
        storage,
      ),
    ).toThrow(LandingsConfigValidationError);

    expect(() =>
      saveConfig(
        {
          cards: [{ id: cardId, type: "link", url: SAFE_WIDGET_HTML }],
        },
        storage,
      ),
    ).toThrow(LandingsConfigValidationError);

    expect(() =>
      saveConfig(
        {
          cards: [{ id: cardId, type: "link", url: "javascript:alert(1)" }],
        },
        storage,
      ),
    ).toThrow(LandingsConfigValidationError);

    expect(storage.getItem(STORAGE_KEY)).toBe(before);
    expect(getCard(loadConfig(storage), cardId)?.url).toBe(
      "https://funk.example/keep",
    );
  });

  it("link with non-http(s) url is not configured", () => {
    expect(
      isCardConfigured({ id: "1", type: "link", url: SAFE_WIDGET_HTML }),
    ).toBe(false);
    expect(
      isCardConfigured({
        id: "1",
        type: "link",
        url: "https://funk.example/ok",
      }),
    ).toBe(true);
  });

  it("banner / widget sanitize helpers reject unsafe HTML", () => {
    const sanitized = sanitizeBannerHtml(
      `${SAFE_BANNER_HTML}<script>alert(1)</script>`,
    );
    expect(sanitized).toContain("luke.cherehapa.ru");
    expect(sanitized).not.toContain("<script");

    expect(() =>
      sanitizeBannerHtml(
        `<img src="https://cdn.example/x.png" onerror="alert(1)" alt="x"/>`,
      ),
    ).toThrow(LandingsConfigValidationError);

    expect(() =>
      sanitizeWidgetHtml(
        `<div id="che-smallWidget"></div><script src="https://cdn.example/x.js">alert(1)</script>`,
      ),
    ).toThrow(LandingsConfigValidationError);

    expect(() =>
      sanitizeWidgetHtml(
        `<div id="x" onclick="alert(1)"></div><script src="https://cdn.example/x.js"></script>`,
      ),
    ).toThrow(LandingsConfigValidationError);
  });
});
