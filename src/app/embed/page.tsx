import { Suspense } from "react";

import { EmbedByCard } from "@/features/embed";

export default function EmbedPage() {
  return (
    <Suspense fallback={null}>
      <EmbedByCard />
    </Suspense>
  );
}
