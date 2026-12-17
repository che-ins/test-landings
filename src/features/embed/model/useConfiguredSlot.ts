"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

/**
 * Fixed-slot Embed снят (тикет 02). Редирект на `/` до `/embed?id=` (тикет 04).
 */
export const useConfiguredSlot = (): null => {
  const router = useRouter();

  useEffect(() => {
    router.replace("/");
  }, [router]);

  return null;
};
