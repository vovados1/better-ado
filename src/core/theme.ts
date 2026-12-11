export type Theme = "light" | "dark";

/** Reads "#rgb", "#rrggbb" or "rgb()/rgba()". Anything else counts as light. */
export function themeOf(background: string): Theme {
  const value = background.trim();
  let channels: number[] = [];
  if (value.startsWith("#")) {
    const hex = value.slice(1);
    const full = hex.length === 3 ? [...hex].map((c) => c + c).join("") : hex;
    channels = [0, 2, 4].map((i) => Number.parseInt(full.slice(i, i + 2), 16));
  } else if (value.startsWith("rgb")) {
    channels = (value.match(/[\d.]+/g) ?? []).slice(0, 3).map(Number);
  }
  const [r, g, b] = channels;
  if (r === undefined || g === undefined || b === undefined) return "light";
  return 0.2126 * r + 0.7152 * g + 0.0722 * b < 128 ? "dark" : "light";
}
