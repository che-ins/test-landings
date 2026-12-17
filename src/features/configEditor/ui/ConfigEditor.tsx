"use client";

import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import {
  addCard,
  CARD_TYPES,
  isCardConfigured,
  LandingsConfigValidationError,
  loadConfig,
  pathForEmbedCard,
  removeCard,
  saveConfig,
  updateCard,
  type CardType,
  type ConfigCard,
  type LandingsConfigData,
} from "@/entities/landingsConfig";
import {
  buttonSecondaryClassName,
  inputClassName,
} from "@/shared/ui/formControls";
import {
  BANNERS_HTML_PLACEHOLDER,
  LINKS_LABEL_PLACEHOLDER,
  LINKS_URL_PLACEHOLDER,
  WIDGET_HTML_PLACEHOLDER,
} from "../model/placeholders";
import { Field } from "./Field";

const subscribeNoop = () => () => {};
const getClientTrue = () => true;
const getServerFalse = () => false;

const TYPE_LABELS: Record<CardType, string> = {
  link: "Ссылка",
  banner: "Баннер",
  widget: "Виджет",
};

const emptyConfig = (): LandingsConfigData => ({ cards: [] });

const messageFromSaveError = (error: unknown): string => {
  if (error instanceof LandingsConfigValidationError) {
    return error.message;
  }
  return "Не удалось сохранить карточку.";
};

export function ConfigEditor() {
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

  const handleTypeChange = (cardId: string, typeValue: string) => {
    const type = typeValue === "" ? undefined : (typeValue as CardType);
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

  if (!ready) {
    return (
      <p className="text-muted" aria-live="polite">
        Загрузка Config…
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">
          Config
        </h1>
        <p className="max-w-prose text-muted">
          Добавьте Config card, выберите тип и заполните Slot. Сохранение — при
          уходе с поля (blur); отдельной кнопки Save нет.
        </p>
      </div>

      <ul className="flex flex-col gap-4">
        {draftCards.map((card, index) => {
          const savedCard = saved.cards.find(
            (candidate) => candidate.id === card.id,
          );
          const configured =
            savedCard !== undefined && isCardConfigured(savedCard);
          const error = errors[card.id];

          return (
            <li key={card.id}>
              <article className="flex flex-col gap-4 rounded border border-border bg-surface p-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h2 className="text-lg font-semibold text-foreground">
                    Карточка {index + 1}
                  </h2>
                  <button
                    type="button"
                    className={buttonSecondaryClassName}
                    onClick={() => handleRemoveCard(card.id)}
                  >
                    Удалить
                  </button>
                </div>

                <Field id={`${card.id}-type`} label="Тип">
                  <select
                    id={`${card.id}-type`}
                    className={inputClassName}
                    value={card.type ?? ""}
                    onChange={(event) =>
                      handleTypeChange(card.id, event.target.value)
                    }
                  >
                    <option value="">Не выбран</option>
                    {CARD_TYPES.map((type) => (
                      <option key={type} value={type}>
                        {TYPE_LABELS[type]}
                      </option>
                    ))}
                  </select>
                </Field>

                {card.type === "link" ? (
                  <>
                    <Field
                      id={`${card.id}-url`}
                      label="URL"
                      hint="Кабинет: короткая /a?… (luke / www)"
                    >
                      <input
                        id={`${card.id}-url`}
                        className={inputClassName}
                        type="url"
                        value={card.url ?? ""}
                        onChange={(event) =>
                          patchDraftCard(card.id, { url: event.target.value })
                        }
                        onBlur={() => handleBlurSave(card.id)}
                        placeholder={LINKS_URL_PLACEHOLDER}
                        autoComplete="off"
                      />
                    </Field>
                    <Field
                      id={`${card.id}-label`}
                      label="Подпись"
                      hint="Необязательно"
                    >
                      <input
                        id={`${card.id}-label`}
                        className={inputClassName}
                        type="text"
                        value={card.label ?? ""}
                        onChange={(event) =>
                          patchDraftCard(card.id, {
                            label: event.target.value,
                          })
                        }
                        onBlur={() => handleBlurSave(card.id)}
                        placeholder={LINKS_LABEL_PLACEHOLDER}
                        autoComplete="off"
                      />
                    </Field>
                  </>
                ) : null}

                {card.type === "banner" ? (
                  <Field
                    id={`${card.id}-html`}
                    label="HTML"
                    hint="Сниппет из кабинета. При blur остаётся только безопасный a>img."
                  >
                    <textarea
                      id={`${card.id}-html`}
                      className={`${inputClassName} min-h-28 font-mono`}
                      value={card.html ?? ""}
                      onChange={(event) =>
                        patchDraftCard(card.id, { html: event.target.value })
                      }
                      onBlur={() => handleBlurSave(card.id)}
                      placeholder={BANNERS_HTML_PLACEHOLDER}
                      spellCheck={false}
                    />
                  </Field>
                ) : null}

                {card.type === "widget" ? (
                  <Field
                    id={`${card.id}-html`}
                    label="HTML"
                    hint="Сниппет из кабинета. При blur — только div + внешний script."
                  >
                    <textarea
                      id={`${card.id}-html`}
                      className={`${inputClassName} min-h-36 font-mono`}
                      value={card.html ?? ""}
                      onChange={(event) =>
                        patchDraftCard(card.id, { html: event.target.value })
                      }
                      onBlur={() => handleBlurSave(card.id)}
                      placeholder={WIDGET_HTML_PLACEHOLDER}
                      spellCheck={false}
                    />
                  </Field>
                ) : null}

                {error ? (
                  <p className="text-sm text-danger" role="alert">
                    {error}
                  </p>
                ) : null}

                {configured ? (
                  <p>
                    <Link href={pathForEmbedCard(card.id)}>Открыть Embed</Link>
                  </p>
                ) : null}
              </article>
            </li>
          );
        })}
      </ul>

      <div>
        <button
          type="button"
          className={buttonSecondaryClassName}
          onClick={handleAddCard}
          aria-label="Добавить Config card"
        >
          +
        </button>
      </div>
    </div>
  );
}
