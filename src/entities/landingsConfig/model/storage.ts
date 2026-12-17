import { createEmptyCard } from "./cards";
import { STORAGE_KEY } from "./constants";
import { parseConfigJson } from "./parse";
import type { LandingsConfigData, StorageLike } from "./types";

const seedConfig = (): LandingsConfigData => ({
  cards: [createEmptyCard()],
});

const writeConfig = (
  config: LandingsConfigData,
  storage: StorageLike,
): void => {
  storage.setItem(STORAGE_KEY, JSON.stringify(config));
};

/**
 * Читает конфиг из storage. Пустой / битый / чужая схема → seed одной card
 * и немедленная запись. Повторный load сохраняет тот же id.
 */
export const loadConfig = (storage: StorageLike): LandingsConfigData => {
  const raw = storage.getItem(STORAGE_KEY);

  if (raw === null || raw === "") {
    const seeded = seedConfig();
    writeConfig(seeded, storage);

    return seeded;
  }

  try {
    const parsed = parseConfigJson(raw);

    if (parsed.cards.length === 0) {
      const seeded = seedConfig();
      writeConfig(seeded, storage);

      return seeded;
    }

    return parsed;
  } catch {
    const seeded = seedConfig();
    writeConfig(seeded, storage);

    return seeded;
  }
};

/**
 * Нормализует (sanitize HTML) и пишет конфиг. При ошибке валидации
 * не трогает storage.
 */
export const saveConfig = (
  config: LandingsConfigData,
  storage: StorageLike,
): void => {
  const normalized = parseConfigJson(JSON.stringify(config));
  writeConfig(normalized, storage);
};
