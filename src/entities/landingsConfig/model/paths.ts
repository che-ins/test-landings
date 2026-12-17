/** Путь Embed page для Config card (query `id`). */
export const pathForEmbedCard = (cardId: string): string =>
  `/embed?id=${encodeURIComponent(cardId)}`;
