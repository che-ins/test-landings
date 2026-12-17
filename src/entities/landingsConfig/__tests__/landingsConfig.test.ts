import { describe, expect, it } from "vitest";

import {
  addCard,
  getCard,
  isCardConfigured,
  LandingsConfigValidationError,
  loadConfig,
  pathForEmbedCard,
  removeCard,
  sanitizeBannerHtml,
  sanitizeWidgetHtml,
  saveConfig,
  STORAGE_KEY,
  updateCard,
  type StorageLike,
} from "@/entities/landingsConfig";

function createMemoryStorage(
  initial: Record<string, string> = {},
): StorageLike {
  const store = new Map(Object.entries(initial));

  return {
    getItem(key: string) {
      return store.has(key) ? store.get(key)! : null;
    },
    removeItem(key: string) {
      store.delete(key);
    },
    setItem(key: string, value: string) {
      store.set(key, value);
    },
  };
}

const SAFE_BANNER_HTML = `<a href="https://luke.cherehapa.ru/?partnerId=10443&srcsale=B">
    <img src="https://che-static-production.s3.amazonaws.com/banner_image/5fda9342905f1.jpg" alt="cherehapa"/>
</a>`;

const SAFE_WIDGET_HTML = `<div id="che-smallWidget"></div>
<script
  data-che-options='{"partnerId":"20","marker":"qa1"}'
  src="https://staticluke.cherehapa.ru/widgets/smallWidget.min.js">
</script>`;

describe("LandingsConfig", () => {
  it("empty / broken storage → seed { cards: [{ id }] } and write; reload keeps same id", () => {
    const empty = createMemoryStorage();
    const seeded = loadConfig(empty);

    expect(seeded.cards).toHaveLength(1);
    expect(seeded.cards[0].id).toMatch(
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i,
    );
    expect(isCardConfigured(seeded.cards[0])).toBe(false);
    expect(empty.getItem(STORAGE_KEY)).toBe(JSON.stringify(seeded));

    const reloaded = loadConfig(empty);
    expect(reloaded.cards[0].id).toBe(seeded.cards[0].id);

    const broken = createMemoryStorage({ [STORAGE_KEY]: "{not-json" });
    const reseeds = loadConfig(broken);
    expect(reseeds.cards).toHaveLength(1);
    expect(broken.getItem(STORAGE_KEY)).toBe(JSON.stringify(reseeds));

    const foreign = createMemoryStorage({
      [STORAGE_KEY]: JSON.stringify({ links: { url: "https://x" } }),
    });
    const fromForeign = loadConfig(foreign);
    expect(fromForeign.cards).toHaveLength(1);
    expect(foreign.getItem(STORAGE_KEY)).toBe(JSON.stringify(fromForeign));
  });

  it("card without type / required fields → not configured", () => {
    expect(isCardConfigured({ id: "a" })).toBe(false);
    expect(isCardConfigured({ id: "a", type: "link" })).toBe(false);
    expect(isCardConfigured({ id: "a", type: "link", url: "   " })).toBe(
      false,
    );
    expect(isCardConfigured({ id: "a", type: "banner" })).toBe(false);
    expect(isCardConfigured({ id: "a", type: "banner", html: "" })).toBe(
      false,
    );
    expect(isCardConfigured({ id: "a", type: "widget", html: "  " })).toBe(
      false,
    );
  });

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

    expect(storage.getItem(STORAGE_KEY)).toBe(before);
    expect(getCard(loadConfig(storage), cardId)?.url).toBe(
      "https://funk.example/keep",
    );
  });

  it("pathForEmbedCard includes cardId as query id", () => {
    expect(pathForEmbedCard("abc-123")).toBe("/embed?id=abc-123");
    expect(pathForEmbedCard("550e8400-e29b-41d4-a716-446655440000")).toBe(
      "/embed?id=550e8400-e29b-41d4-a716-446655440000",
    );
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
