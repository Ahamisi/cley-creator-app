export const APP_NAME = "Cleyverse";
export const APP_DESCRIPTION = "Create without walls";

export const COLORS = {
  blue: "#0662BB",
  yellow: "#F9C33D",
  lightBlue: "#F3FDFB",
} as const;

export const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000/api";

// Icon Libraries
// - Lucide React: https://lucide.dev
// - Phosphor Icons: https://phosphoricons.com
export const ICON_SIZE = {
  sm: 16,
  md: 24,
  lg: 32,
  xl: 48,
} as const;

