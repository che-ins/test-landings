"use client";

import { Button, Stack, Text, Title } from "@mantine/core";

import {
  CARD_TYPES,
  isCardConfigured,
  type CardType,
} from "@/entities/landingsConfig";

import { useConfigEditorState } from "../model/useConfigEditorState";

import { ConfigCardItem } from "./ConfigCardItem";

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

export function ConfigEditor() {
  const {
    ready,
    draftCards,
    saved,
    errors,
    handleAddCard,
    handleRemoveCard,
    handleTypeChange,
    patchDraftCard,
    handleBlurSave,
  } = useConfigEditorState();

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

          return (
            <ConfigCardItem
              key={card.id}
              card={card}
              index={index}
              configured={configured}
              error={errors[card.id]}
              typeOptions={TYPE_OPTIONS}
              onRemove={handleRemoveCard}
              onTypeChange={handleTypeChange}
              onPatch={patchDraftCard}
              onBlurSave={handleBlurSave}
            />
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
