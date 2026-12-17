"use client";

import { AppShell as MantineAppShell, Anchor, Container } from "@mantine/core";
import Link from "next/link";
import type { ReactNode } from "react";

type AppShellProps = {
  children: ReactNode;
};

export function AppShell({ children }: AppShellProps) {
  return (
    <MantineAppShell header={{ height: 56 }} padding="md">
      <MantineAppShell.Header>
        <Container size="sm" h="100%" px="md">
          <Anchor
            component={Link}
            href="/"
            fw={600}
            c="dark"
            underline="never"
            style={{
              display: "inline-flex",
              alignItems: "center",
              height: "100%",
            }}
          >
            Partner tools sandbox
          </Anchor>
        </Container>
      </MantineAppShell.Header>
      <MantineAppShell.Main>
        <Container size="sm" py="md">
          {children}
        </Container>
      </MantineAppShell.Main>
    </MantineAppShell>
  );
}
