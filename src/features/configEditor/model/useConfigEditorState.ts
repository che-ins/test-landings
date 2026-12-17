"use client";

import { useState, useSyncExternalStore } from "react";

import {
  addCard,
  LandingsConfigValidationError,
  loadConfig,
  removeCard,
  saveConfig,
  updateCard,
  type CardType,
  type ConfigCard,
  type LandingsConfigData,
} from "@/entities/landingsConfig";

const subscribeNoop = () => () => {};

const getClientTrue = () => true;
const getServerFalse = () => false;

const emptyConfig = (): LandingsConfigData => ({ cards: [] });

const messageFromSaveError = (error: unknown): string => {
  if (error instanceof LandingsConfigValidationError) {
    return error.message;
  }

  return "Не удалось сохранить инструмент.";
};

export const useConfigEditorState = () => {
  const isClient = useSyncExternalStore(
    subscribeNoop,
    getClientTrue,
    getServerFalse,
  );
  const [ready, setReady] = useState(false);
  const [draftCards, setDraftCards] = useState<ConfigCard[]>([]);
  const [saved, setSaved] = useState<LandingsConfigData>(emptyConfig);
  const [errors, setErrors] = useState<Record<string, string>>({});

  if (isClient && !ready) {
    const loaded = loadConfig(window.localStorage);
    setSaved(loaded);
    setDraftCards(loaded.cards);
    setReady(true);
  }

  const persist = (
    next: LandingsConfigData,
    options?: { touchedCardId?: string },
  ): void => {
    saveConfig(next, window.localStorage);
    const loaded = loadConfig(window.localStorage);
    setSaved(loaded);

    const touchedCardId = options?.touchedCardId;
    setDraftCards((previous) =>
      loaded.cards.map((savedCard) => {
        if (touchedCardId !== undefined && savedCard.id === touchedCardId) {
          return savedCard;
        }

        const draftCard = previous.find((card) => card.id === savedCard.id);

        return draftCard ?? savedCard;
      }),
    );
  };

  const clearCardError = (cardId: string) => {
    setErrors((previous) => {
      if (!(cardId in previous)) {
        return previous;
      }

      const next = { ...previous };
      delete next[cardId];

      return next;
    });
  };

  const setCardError = (cardId: string, error: unknown) => {
    setErrors((previous) => ({
      ...previous,
      [cardId]: messageFromSaveError(error),
    }));
  };

  const handleAddCard = () => {
    persist(addCard(saved));
  };

  const handleRemoveCard = (cardId: string) => {
    persist(removeCard(saved, cardId));
    clearCardError(cardId);
  };

  const handleTypeChange = (cardId: string, typeValue: string | null) => {
    const type =
      typeValue === null || typeValue === ""
        ? undefined
        : (typeValue as CardType);

    try {
      const next =
        type === undefined
          ? {
              cards: saved.cards.map((card) =>
                card.id === cardId ? { id: card.id } : card,
              ),
            }
          : updateCard(saved, cardId, { type });
      persist(next, { touchedCardId: cardId });
      clearCardError(cardId);
    } catch (error) {
      setCardError(cardId, error);
    }
  };

  const patchDraftCard = (cardId: string, patch: Partial<ConfigCard>) => {
    setDraftCards((previous) =>
      previous.map((card) =>
        card.id === cardId ? { ...card, ...patch } : card,
      ),
    );
  };

  const handleBlurSave = (cardId: string) => {
    const draftCard = draftCards.find((card) => card.id === cardId);

    if (draftCard === undefined) {
      return;
    }

    const next: LandingsConfigData = {
      cards: saved.cards.map((card) =>
        card.id === cardId ? { ...draftCard } : card,
      ),
    };

    try {
      persist(next, { touchedCardId: cardId });
      clearCardError(cardId);
    } catch (error) {
      setCardError(cardId, error);
    }
  };

  return {
    ready,
    draftCards,
    saved,
    errors,
    handleAddCard,
    handleRemoveCard,
    handleTypeChange,
    patchDraftCard,
    handleBlurSave,
  };
};
