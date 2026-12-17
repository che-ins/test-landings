import { createTheme } from "@mantine/core";

const pointerRoot = { root: { cursor: "pointer" } };

/** Светлая утилитарная тема sandbox: зелёный accent, без dark scheme. */
export const mantineTheme = createTheme({
  primaryColor: "teal",
  fontFamily: "var(--font-source-sans), Segoe UI, sans-serif",
  fontFamilyMonospace: "var(--font-source-code), ui-monospace, monospace",
  defaultRadius: "sm",
  colors: {
    teal: [
      "#e6f6f1",
      "#c2e9dc",
      "#96d9c3",
      "#66c7a8",
      "#3fb890",
      "#1d8f72",
      "#0f6e56",
      "#0b5744",
      "#084536",
      "#053328",
    ],
  },
  components: {
    Anchor: {
      defaultProps: { underline: "hover" },
      styles: pointerRoot,
    },
    Button: { styles: pointerRoot },
    ActionIcon: { styles: pointerRoot },
    UnstyledButton: { styles: pointerRoot },
  },
});
