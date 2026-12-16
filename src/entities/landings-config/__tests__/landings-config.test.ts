import { describe, expect, it } from "vitest";

import {
  EMBED_SLOT_IDS,
  exportConfigJson,
  importConfigJson,
  isSlotConfigured,
  listConfiguredSlots,
  loadConfig,
  parseConfigJson,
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
            scriptSrc: "https://cdn.example/travel-sw.js",
            containerId: "che-travel-sw",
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
        imageUrl: "https://cdn.example/b.png",
        href: "https://funk.example/b",
      },
      widgets: {
        "osago-sw": {
          scriptSrc: "https://cdn.example/osago.js",
          options: { partnerId: "p1" },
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
    expect(() => importConfigJson(JSON.stringify({ foo: 1 }), storage)).toThrow();
    expect(() =>
      importConfigJson(
        JSON.stringify({ links: { url: 42 } }),
        storage,
      ),
    ).toThrow();

    expect(storage.getItem(STORAGE_KEY)).toBe(before);
    expect(isSlotConfigured("links", loadConfig(storage))).toBe(true);
  });

  it("slot without required fields → not configured", () => {
    const config = parseConfigJson(
      JSON.stringify({
        links: { url: "" },
        banners: { imageUrl: "https://cdn.example/x.png", href: "" },
        widgets: {
          "mortgage-wl": { scriptSrc: "   " },
          "travel-wl": { scriptSrc: "https://cdn.example/ok.js" },
        },
      }),
    );

    expect(isSlotConfigured("links", config)).toBe(false);
    expect(isSlotConfigured("banners", config)).toBe(false);
    expect(isSlotConfigured("widgets.mortgage-wl", config)).toBe(false);
    expect(isSlotConfigured("widgets.travel-wl", config)).toBe(true);
  });
});
