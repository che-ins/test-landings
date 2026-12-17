"use client";

import { MantineProvider as MantineCoreProvider } from "@mantine/core";
import type { ReactNode } from "react";

import { mantineTheme } from "./mantineTheme";

type MantineProviderProps = {
  children: ReactNode;
};

export function MantineProvider({ children }: MantineProviderProps) {
  return (
    <MantineCoreProvider theme={mantineTheme} forceColorScheme="light">
      {children}
    </MantineCoreProvider>
  );
}
