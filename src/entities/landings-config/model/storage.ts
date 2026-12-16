import { STORAGE_KEY } from "./constants";
import { parseConfigJson } from "./parse";
import type { LandingsConfigData, StorageLike } from "./types";

export const loadConfig = (storage: StorageLike): LandingsConfigData => {
  const raw = storage.getItem(STORAGE_KEY);
  if (raw === null || raw === "") {
    return {};
  }
  try {
    return parseConfigJson(raw);
  } catch {
    return {};
  }
};

export const saveConfig = (
  config: LandingsConfigData,
  storage: StorageLike,
): void => {
  storage.setItem(STORAGE_KEY, JSON.stringify(config));
};

export const exportConfigJson = (config: LandingsConfigData): string =>
  JSON.stringify(config, null, 2);

export const importConfigJson = (
  json: string,
  storage: StorageLike,
): LandingsConfigData => {
  const config = parseConfigJson(json);
  saveConfig(config, storage);
  return config;
};
