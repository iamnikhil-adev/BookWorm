/** Clerk's widgets read the same tokens as everything else, so they follow the palette and dark mode. */
export const clerkAppearance = {
  variables: {
    colorPrimary: "rgb(var(--primary))",
    colorPrimaryForeground: "rgb(var(--primary-fg))",
    colorBackground: "rgb(var(--surface))",
    colorForeground: "rgb(var(--ink))",
    colorMutedForeground: "rgb(var(--ink-2))",
    colorMuted: "rgb(var(--muted))",
    colorInput: "rgb(var(--page))",
    colorInputForeground: "rgb(var(--ink))",
    colorNeutral: "rgb(var(--ink))",
    colorBorder: "rgb(var(--ink))",
    colorDanger: "rgb(var(--bad))",
    fontFamily: "var(--font-sans), system-ui, sans-serif",
    borderRadius: "10px",
  },
};
