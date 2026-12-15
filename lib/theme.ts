/**
 * CompUp theme — the values from design/compup-mui-theme.ts (the MUI theme used by the main product),
 * kept here without the MUI dependency. THIS FILE IS THE SOURCE OF TRUTH for Teamboard's look:
 * `npm run theme` (also run automatically before dev/build) turns it into app/theme.generated.css.
 * Keep it in sync with the product's theme.ts — copy values across, don't invent new ones.
 */

const FONT_FAMILY = "Source Sans Pro, Open Sans";

export const typography = {
  fontFamily: FONT_FAMILY,
  h1: { fontSize: "64px", fontWeight: 700 },
  h2: { fontSize: "48px", fontWeight: 700 },
  h3: { fontSize: "30px", fontWeight: 700 },
  h4: { fontSize: "24px", fontWeight: 700 },
  h5: { fontSize: "20px", fontWeight: 700 },
  h6: { fontSize: "18px", fontWeight: 700 },
  subtitle1: { fontSize: "16px", fontWeight: 600 },
  subtitle2: { fontSize: "14px", fontWeight: 600 },
  subtitle3: { fontSize: "20px", fontWeight: 600 },
  subtitle4: { fontSize: "24px", fontWeight: 600 },
  subtitle5: { fontSize: "20px", fontWeight: 500 },
  body1: { fontSize: "20px", fontWeight: 400 },
  body2: { fontSize: "16px", fontWeight: 400 },
  body3: { fontSize: "14px", fontWeight: 400 },
  body4: { fontSize: "12px", fontWeight: 700 },
  body5: { fontSize: "12px", fontWeight: 600 },
  body6: { fontSize: "14px", fontWeight: 700 },
  body7: { fontSize: "18px", fontWeight: 400 },
  "button-large": { fontSize: "15px", fontWeight: 700 },
  "button-medium": { fontSize: "14px", fontWeight: 700 },
  "button-small": { fontSize: "13px", fontWeight: 700 },
  caption: { fontSize: "12px", fontWeight: 400 },
  captionBold: { fontSize: "12px", fontWeight: 600 },
  overline: { fontSize: "10px", fontWeight: 400 },
  overlineBold: { fontSize: "10px", fontWeight: 600 },
} as const;

/** theme.shadows (indices 0–10 as defined in the product theme) */
export const shadows = [
  "none",
  "0px 1px 2px rgba(145, 158, 171, 0.16)",
  "0px 8px 16px rgba(145, 158, 171, 0.16)",
  "0px 12px 24px -4px rgba(145, 158, 171, 0.16)",
  "0px 16px 32px -4px rgba(145, 158, 171, 0.16)",
  "0px 20px 40px -4px rgba(145, 158, 171, 0.16)",
  "0px 24px 48px rgba(145, 158, 171, 0.16)",
  "0px 0px 2px rgba(145, 158, 171, 0.2), 0px 12px 12px -4px rgba(145, 158, 171, 0.12)",
  "-40px 40px 80px -8px rgba(145, 158, 171, 0.24)",
  "0px 0px 2px rgba(145, 158, 171, 0.24), -20px 20px 40px -4px rgba(145, 158, 171, 0.24)",
  "0px 0px 2px rgba(145, 158, 171, 0.2), 0px 12px 24px -4px rgba(145, 158, 171, 0.12)",
] as const;

export const customColors = [
  "#FF6C40", "#E6E6FA", "#297373", "#FFC8DD", "#A5E5F8", "#FFE700", "#D0BFFF", "#44b4a7", "#FFBD98", "#C4CDD5",
  "#2CD9C5", "#FDFFB6", "#9E86FF", "#D7F9F1", "#FFE16A", "#B5EAEA", "#AAF27F", "#EAD7FF", "#C6DAFF", "#FFD6A5",
  "#A4F7CC", "#9BF6FF", "#F7D2FF", "#E2F0CB", "#DDBEA9", "#CCD5AE", "#E9C46A", "#C9ADA7", "#B8D8BA", "#D6CCC2", "#A8DADC",
] as const;

export const Palette = {
  primary: {
    lighter: "#C6DAFF", light: "#71A3FF", base: "#387DFF", main: "#20335B", dark: "#004EDE", darker: "#002F85",
    lightBase: "rgba(56, 125, 255, 0.16)", soft: "#EEF4FF", strong: "#221C9C",
    gradient: "linear-gradient(135deg, #71A3FF 0%, #004EDE 100%)",
    "100": "#387DFF14", "200": "#387DFF1F", "300": "#387DFF29", "400": "#387DFF3D", "500": "#387DFF52", "600": "#387DFF7A",
    "700": "#DFEAFF", A100: "rgba(56, 125, 255, 0.08)", A200: "#F5F8FF",
  },
  secondary: {
    lighter: "#597BC5", light: "#304C88", base: "#20335B", main: "#172441", dark: "#1A2A4E", darker: "#172441",
    gradient: "linear-gradient(135deg, #3462C8 0%, #102552 100%)",
    "100": "#20335B14", "200": "#20335B1F", "300": "#20335B29", "400": "#20335B3D", "500": "#20335B52", "600": "#20335B7A",
    strong: "#919eab3d",
  },
  info: {
    lighter: "#D9F4FC", light: "#A5E5F8", base: "#4CC9F0", main: "#11A4D1", dark: "#11A4D1", darker: "#0E83A7",
    lightBase: "#E3F1F0", strong: "#7A097C", gradient: "linear-gradient(135deg, #A5E5F8 0%, #11A4D1 100%)",
    "100": "#4CC9F014", "200": "#4CC9F01F", "300": "#4CC9F029", "400": "#4CC9F03D", "500": "#4CC9F052", "600": "#20335B",
  },
  success: {
    lighter: "#E9FCD4", light: "#AAF27F", base: "#54D62C", main: "#08660D", dark: "#229A16", darker: "#08660D",
    lightBase: "#409282", soft: "rgba(84, 214, 44, 0.16)", strong: "#1E923B",
    gradient: "linear-gradient(135deg, #AAF27F 0%, #229A16 100%)",
    "100": "#54D62C14", "200": "#54D62C1F", "300": "#54D62C29", "400": "#54D62C3D", "500": "#54D62C52", "600": "#54D62C7A",
  },
  warning: {
    lighter: "#FFF7CD", light: "#FFE16A", base: "#FFC107", main: "#D8A100", dark: "#D8A100", darker: "#AA7802",
    strong: "#FE9A00", lightBase: "rgba(255, 193, 7, 0.16)", gradient: "linear-gradient(135deg, #FFE16A 0%, #FFC107 100%)",
    "100": "#FFC10714", "200": "#FFC1071F", "300": "#FFC10729", "400": "#FFC1073D", "500": "#FFC10752", "600": "#FFC1077A",
  },
  error: {
    lighter: "#FADEE1", light: "#ED7A89", base: "#D91E36", main: "#9A1527", dark: "#9A1527", darker: "#5C0D17",
    strong: "#DD3B1A", gradient: "linear-gradient(135deg, #ED7A89 0%, #9A1527 100%)",
    "100": "#D91E3614", "200": "#D91E361F", "300": "#D91E3629", "400": "#D91E363D", "500": "#D91E3652", "600": "#D91E367A",
  },
  grey: {
    "100": "#F9FAFB", "200": "#F4F6F8", "300": "#DFE3E8", "400": "#C4CDD5", "500": "#919EAB", "600": "#637381",
    "700": "#454F5B", "800": "#212B36", "900": "#1E2022", "50": "#EFF5FF", A100: "#72819D", A200: "#E2E8F0",
  },
  common: { black: "#000000", white: "#FFFFFF", slackPrimary: "#4A154B" },
  /* from LightTheme.palette */
  purple: {
    lighter: "#F7D2FF", light: "#D0AEFF", base: "#9E86FF", main: "#826AF9", dark: "#4E2AFF",
    "100": "#826AF914", "200": "#826AF91F", "300": "#826AF929", "400": "#826AF93D",
  },
  orange: {
    lighter: "#FFF2D4", light: "#FFBD98", base: "#FF8F6D", main: "#FF6C40",
    "100": "#FF8F6D14", "200": "#FF8F6D1F", "300": "#FF8F6D29", "400": "#FF8F6D3D",
  },
  background: { default: "#FFFFFF", paper: "#FFFFFF" },
  divider: "#919EAB3D",
  action: { hover: "#919EAB14", active: "#637381", selected: "#919EAB29", disabled: "#919EABCC", disabledBackground: "#919EAB3D", focus: "#919EAB3D" },
  text: { primary: "#212B36", secondary: "#637381", disabled: "#919EAB" },
} as const;

/** MUI Button: borderRadius theme.spacing(1) = 8px; globalStyles: capitalize + contained shadow */
export const components = {
  buttonRadius: "8px",
  buttonTextTransform: "capitalize",
  containedShadow: "0px 8px 16px 0px rgba(56, 125, 255, 0.24)",
} as const;

/**
 * Teamboard is dark-only (charcoal). The product theme's DarkTheme keeps light surfaces and dark text,
 * so these surfaces are Teamboard's own extension; every accent still comes from Palette above.
 */
export const Dark = {
  canvas: "#09090B",      // charcoal black
  sidebar: "#0C0C0E",
  paper: "#121215",       // cards, panels
  raised: "#18181C",      // inputs, popovers, hovered cards
  well: "#0E0E11",        // board columns, grouped rows
  line: "rgba(255, 255, 255, 0.07)",
  lineSoft: "rgba(255, 255, 255, 0.045)",
  hover: "rgba(255, 255, 255, 0.035)",
  selected: "rgba(255, 255, 255, 0.06)",
  text: { primary: "#EDEDEF", secondary: "#B4B4BB", muted: "#7C7C86", faint: "#4E4E57" },
  /* signature accents come from the CompUp mark: ember (orange.main) + sun (logo yellow) */
  accent: Palette.orange.main, accentHover: Palette.orange.base, accentInk: Palette.orange.light, accentSoft: "rgba(255, 108, 64, 0.14)",
  sun: "#F6C344",
  shadow: {
    card: "inset 0 1px 0 rgba(255, 255, 255, 0.04), 0 0 0 1px rgba(255, 255, 255, 0.06), 0 1px 2px rgba(0, 0, 0, 0.6)",
    cardHover: "inset 0 1px 0 rgba(255, 255, 255, 0.06), 0 0 0 1px rgba(255, 255, 255, 0.11), 0 16px 40px -12px rgba(0, 0, 0, 0.8)",
    pop: "inset 0 1px 0 rgba(255, 255, 255, 0.06), 0 0 0 1px rgba(255, 255, 255, 0.09), 0 32px 80px -16px rgba(0, 0, 0, 0.9)",
    glow: "0 0 0 1px rgba(255, 108, 64, 0.5), 0 8px 24px -6px rgba(255, 108, 64, 0.45)",
  },
} as const;
