import { describe, expect, it } from "vitest";

import {
  isCardConfigured,
  loadConfig,
  STORAGE_KEY,
} from "@/entities/landingsConfig";

import { createMemoryStorage } from "./helpers";

describe("LandingsConfig seed / load", () => {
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
    expect(isCardConfigured({ id: "a", type: "link", url: "   " })).toBe(false);
    expect(isCardConfigured({ id: "a", type: "banner" })).toBe(false);
    expect(isCardConfigured({ id: "a", type: "banner", html: "" })).toBe(false);
    expect(isCardConfigured({ id: "a", type: "widget", html: "  " })).toBe(
      false,
    );
  });
});
