import { describe, expect, it } from "vitest";

import {
  EMBED_SLOT_IDS,
  exportConfigJson,
  importConfigJson,
  isSlotConfigured,
  LandingsConfigValidationError,
  listConfiguredSlots,
  loadConfig,
  parseConfigJson,
  pathForEmbedSlot,
  sanitizeBannerHtml,
  sanitizeWidgetHtml,
  saveConfig,
  STORAGE_KEY,
  type StorageLike,
} from "@/entities/landings-config";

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
  it("empty storage → no Embed slot is configured", () => {
    const storage = createMemoryStorage();
    const config = loadConfig(storage);

    expect(listConfiguredSlots(config)).toEqual([]);
    for (const slotId of EMBED_SLOT_IDS) {
      expect(isSlotConfigured(slotId, config)).toBe(false);
    }
  });

  it("save links → only links configured", () => {
    const storage = createMemoryStorage();
    saveConfig(
      {
        links: { url: "https://funk.example/partner", label: "Buy" },
      },
      storage,
    );

    const config = loadConfig(storage);

    expect(isSlotConfigured("links", config)).toBe(true);
    expect(listConfiguredSlots(config)).toEqual(["links"]);
    expect(isSlotConfigured("banners", config)).toBe(false);
    expect(isSlotConfigured("widgets.travel-sw", config)).toBe(false);
  });

  it("save one widget type → only that widget slot configured", () => {
    const storage = createMemoryStorage();
    saveConfig(
      {
        widgets: {
          "travel-sw": {
            html: SAFE_WIDGET_HTML,
          },
        },
      },
      storage,
    );

    const config = loadConfig(storage);

    expect(isSlotConfigured("widgets.travel-sw", config)).toBe(true);
    expect(listConfiguredSlots(config)).toEqual(["widgets.travel-sw"]);
    expect(isSlotConfigured("widgets.travel-wl", config)).toBe(false);
    expect(isSlotConfigured("links", config)).toBe(false);
  });

  it("export JSON → import of the same JSON restores slots", () => {
    const source = createMemoryStorage();
    const payload = {
      links: { url: "https://funk.example/a", label: "A" },
      banners: {
        html: sanitizeBannerHtml(SAFE_BANNER_HTML),
      },
      widgets: {
        "osago-sw": {
          html: sanitizeWidgetHtml(`<div id="che-osago-sw"></div>
<script data-che-options='{"partnerId":"p1"}' src="https://cdn.example/osago.js"></script>`),
        },
      },
    };
    saveConfig(payload, source);

    const json = exportConfigJson(loadConfig(source));
    const target = createMemoryStorage();
    importConfigJson(json, target);

    expect(loadConfig(target)).toEqual(payload);
    expect(listConfiguredSlots(loadConfig(target))).toEqual([
      "links",
      "banners",
      "widgets.osago-sw",
    ]);
  });

  it("broken / foreign import JSON → validation error, storage unchanged", () => {
    const storage = createMemoryStorage();
    saveConfig({ links: { url: "https://funk.example/keep" } }, storage);
    const before = storage.getItem(STORAGE_KEY);

    expect(() => importConfigJson("{not-json", storage)).toThrow();
    expect(() =>
      importConfigJson(JSON.stringify({ foo: 1 }), storage),
    ).toThrow();
    expect(() =>
      importConfigJson(JSON.stringify({ links: { url: 42 } }), storage),
    ).toThrow();

    expect(storage.getItem(STORAGE_KEY)).toBe(before);
    expect(isSlotConfigured("links", loadConfig(storage))).toBe(true);
  });

  it("slot without required fields → not configured", () => {
    const config = parseConfigJson(
      JSON.stringify({
        links: { url: "" },
        banners: { html: "" },
        widgets: {
          "mortgage-wl": { html: "   " },
          "travel-wl": {
            html: `<div><script src="https://cdn.example/ok.js"></script></div>`,
          },
        },
      }),
    );

    expect(isSlotConfigured("links", config)).toBe(false);
    expect(isSlotConfigured("banners", config)).toBe(false);
    expect(isSlotConfigured("widgets.mortgage-wl", config)).toBe(false);
    expect(isSlotConfigured("widgets.travel-wl", config)).toBe(true);
  });

  it("banner HTML sanitize → keeps safe a>img, rejects script/javascript", () => {
    const sanitized = sanitizeBannerHtml(
      `${SAFE_BANNER_HTML}<script>alert(1)</script>`,
    );
    expect(sanitized).toContain("luke.cherehapa.ru");
    expect(sanitized).toContain("banner_image/5fda9342905f1.jpg");
    expect(sanitized).not.toContain("<script");

    expect(() =>
      sanitizeBannerHtml(
        `<a href="javascript:alert(1)"><img src="https://cdn.example/x.png" alt="x"/></a>`,
      ),
    ).toThrow(LandingsConfigValidationError);

    expect(() =>
      sanitizeBannerHtml(
        `<img src="https://cdn.example/x.png" onerror="alert(1)" alt="x"/>`,
      ),
    ).toThrow(LandingsConfigValidationError);

    const storage = createMemoryStorage();
    saveConfig({ banners: { html: SAFE_BANNER_HTML } }, storage);
    expect(isSlotConfigured("banners", loadConfig(storage))).toBe(true);
  });

  it("pathForEmbedSlot maps each Embed slot id to its route", () => {
    expect(pathForEmbedSlot("links")).toBe("/links");
    expect(pathForEmbedSlot("banners")).toBe("/banners");
    expect(pathForEmbedSlot("widgets.travel-sw")).toBe("/widgets/travel-sw");
    expect(pathForEmbedSlot("widgets.mortgage-wl")).toBe(
      "/widgets/mortgage-wl",
    );
    expect(pathForEmbedSlot("widgets.osago-sw")).toBe("/widgets/osago-sw");
  });

  it("widget HTML sanitize → external script only, rejects inline/on*", () => {
    const sanitized = sanitizeWidgetHtml(SAFE_WIDGET_HTML);
    expect(sanitized).toContain('id="che-smallWidget"');
    expect(sanitized).toContain("smallWidget.min.js");
    expect(sanitized).toContain("data-che-options");

    expect(() =>
      sanitizeWidgetHtml(
        `<div id="che-smallWidget"></div><script src="https://cdn.example/x.js">alert(1)</script>`,
      ),
    ).toThrow(LandingsConfigValidationError);

    expect(() =>
      sanitizeWidgetHtml(`<script src="javascript:alert(1)"></script>`),
    ).toThrow(LandingsConfigValidationError);

    expect(() =>
      sanitizeWidgetHtml(
        `<div id="x" onclick="alert(1)"></div><script src="https://cdn.example/x.js"></script>`,
      ),
    ).toThrow(LandingsConfigValidationError);
  });
});
