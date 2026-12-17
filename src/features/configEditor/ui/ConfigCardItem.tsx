"use client";

import {
  Alert,
  Anchor,
  Button,
  Group,
  Paper,
  Select,
  Stack,
  Textarea,
  TextInput,
  Title,
} from "@mantine/core";
import Link from "next/link";

import { pathForEmbedCard, type ConfigCard } from "@/entities/landingsConfig";

import {
  BANNERS_HTML_PLACEHOLDER,
  LINKS_LABEL_PLACEHOLDER,
  LINKS_URL_PLACEHOLDER,
  WIDGET_HTML_PLACEHOLDER,
} from "../model/placeholders";

type TypeOption = { value: string; label: string };

type ConfigCardItemProps = {
  card: ConfigCard;
  index: number;
  configured: boolean;
  error: string | undefined;
  typeOptions: TypeOption[];
  onRemove: (cardId: string) => void;
  onTypeChange: (cardId: string, typeValue: string | null) => void;
  onPatch: (cardId: string, patch: Partial<ConfigCard>) => void;
  onBlurSave: (cardId: string) => void;
};

export function ConfigCardItem({
  card,
  index,
  configured,
  error,
  typeOptions,
  onRemove,
  onTypeChange,
  onPatch,
  onBlurSave,
}: ConfigCardItemProps) {
  return (
    <Paper component="li" withBorder p="md" radius="sm" bg="white">
      <Stack gap="md">
        <Group justify="space-between" align="center" wrap="wrap">
          <Title order={2} size="h4">
            Карточка {index + 1}
          </Title>
          <Button variant="default" onClick={() => onRemove(card.id)}>
            Удалить
          </Button>
        </Group>

        <Select
          label="Тип"
          data={typeOptions}
          value={card.type ?? ""}
          onChange={(value) => onTypeChange(card.id, value)}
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
                onPatch(card.id, { url: event.currentTarget.value })
              }
              onBlur={() => onBlurSave(card.id)}
              placeholder={LINKS_URL_PLACEHOLDER}
              autoComplete="off"
            />
            <TextInput
              label="Подпись"
              description="Необязательно"
              value={card.label ?? ""}
              onChange={(event) =>
                onPatch(card.id, { label: event.currentTarget.value })
              }
              onBlur={() => onBlurSave(card.id)}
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
              onPatch(card.id, { html: event.currentTarget.value })
            }
            onBlur={() => onBlurSave(card.id)}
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
              onPatch(card.id, { html: event.currentTarget.value })
            }
            onBlur={() => onBlurSave(card.id)}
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
}
