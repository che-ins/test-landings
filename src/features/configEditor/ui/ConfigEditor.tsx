"use client";

import {
  Alert,
  Anchor,
  Button,
  Group,
  Paper,
  Select,
  Stack,
  Text,
  Textarea,
  TextInput,
  Title,
} from "@mantine/core";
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
  BANNERS_HTML_PLACEHOLDER,
  LINKS_LABEL_PLACEHOLDER,
  LINKS_URL_PLACEHOLDER,
  WIDGET_HTML_PLACEHOLDER,
} from "../model/placeholders";

const subscribeNoop = () => () => {};
const getClientTrue = () => true;
const getServerFalse = () => false;

const TYPE_LABELS: Record<CardType, string> = {
  link: "Ссылка",
  banner: "Баннер",
  widget: "Виджет",
};

const TYPE_OPTIONS = [
  { value: "", label: "Не выбран" },
  ...CARD_TYPES.map((type) => ({
    value: type,
    label: TYPE_LABELS[type],
  })),
];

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

  if (!ready) {
    return (
      <Text c="dimmed" aria-live="polite">
        Загрузка Config…
      </Text>
    );
  }

  return (
    <Stack gap="lg">
      <Stack gap="xs">
        <Title order={1}>Настройка</Title>
        <Text c="dimmed" maw="65ch">
          Добавьте карточку кнопкой «+», выберите тип инструмента и вставьте
          данные из кабинета. Всё сохраняется само, когда уходите с поля —
          отдельной кнопки «Сохранить» нет. Когда карточка готова, появится
          ссылка на страницу проверки.
        </Text>
      </Stack>

      <Stack gap="md" component="ul" style={{ listStyle: "none", padding: 0 }}>
        {draftCards.map((card, index) => {
          const savedCard = saved.cards.find(
            (candidate) => candidate.id === card.id,
          );
          const configured =
            savedCard !== undefined && isCardConfigured(savedCard);
          const error = errors[card.id];

          return (
            <Paper
              key={card.id}
              component="li"
              withBorder
              p="md"
              radius="sm"
              bg="white"
            >
              <Stack gap="md">
                <Group justify="space-between" align="center" wrap="wrap">
                  <Title order={2} size="h4">
                    Карточка {index + 1}
                  </Title>
                  <Button
                    variant="default"
                    onClick={() => handleRemoveCard(card.id)}
                  >
                    Удалить
                  </Button>
                </Group>

                <Select
                  label="Тип"
                  data={TYPE_OPTIONS}
                  value={card.type ?? ""}
                  onChange={(value) => handleTypeChange(card.id, value)}
                  allowDeselect={false}
                />

                {card.type === "link" ? (
                  <>
                    <TextInput
                      label="URL"
                      description="Скопируйте партнёрскую ссылку из кабинета"
                      type="url"
                      value={card.url ?? ""}
                      onChange={(event) =>
                        patchDraftCard(card.id, {
                          url: event.currentTarget.value,
                        })
                      }
                      onBlur={() => handleBlurSave(card.id)}
                      placeholder={LINKS_URL_PLACEHOLDER}
                      autoComplete="off"
                    />
                    <TextInput
                      label="Подпись"
                      description="Необязательно"
                      value={card.label ?? ""}
                      onChange={(event) =>
                        patchDraftCard(card.id, {
                          label: event.currentTarget.value,
                        })
                      }
                      onBlur={() => handleBlurSave(card.id)}
                      placeholder={LINKS_LABEL_PLACEHOLDER}
                      autoComplete="off"
                    />
                  </>
                ) : null}

                {card.type === "banner" ? (
                  <Textarea
                    label="HTML"
                    description="Вставьте HTML баннера из кабинета целиком"
                    value={card.html ?? ""}
                    onChange={(event) =>
                      patchDraftCard(card.id, {
                        html: event.currentTarget.value,
                      })
                    }
                    onBlur={() => handleBlurSave(card.id)}
                    placeholder={BANNERS_HTML_PLACEHOLDER}
                    spellCheck={false}
                    autosize
                    minRows={4}
                    maxRows={24}
                    styles={{
                      input: {
                        fontFamily: "var(--mantine-font-family-monospace)",
                      },
                    }}
                  />
                ) : null}

                {card.type === "widget" ? (
                  <Textarea
                    label="HTML"
                    description="Вставьте HTML виджета из кабинета целиком"
                    value={card.html ?? ""}
                    onChange={(event) =>
                      patchDraftCard(card.id, {
                        html: event.currentTarget.value,
                      })
                    }
                    onBlur={() => handleBlurSave(card.id)}
                    placeholder={WIDGET_HTML_PLACEHOLDER}
                    spellCheck={false}
                    autosize
                    minRows={6}
                    maxRows={32}
                    styles={{
                      input: {
                        fontFamily: "var(--mantine-font-family-monospace)",
                      },
                    }}
                  />
                ) : null}

                {error ? (
                  <Alert color="red" role="alert" variant="light">
                    {error}
                  </Alert>
                ) : null}

                {configured ? (
                  <Anchor
                    component={Link}
                    href={pathForEmbedCard(card.id)}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Открыть страницу проверки
                  </Anchor>
                ) : null}
              </Stack>
            </Paper>
          );
        })}
      </Stack>

      <Button
        variant="default"
        onClick={handleAddCard}
        aria-label="Добавить карточку"
        w="fit-content"
      >
        +
      </Button>
    </Stack>
  );
}
