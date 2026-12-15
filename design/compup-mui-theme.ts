import { createTheme } from "@mui/material";
import type { CustomWidth, Interpolation, Shadows, Theme, ThemeOptions } from "@mui/material";

const FONT_FAMILY = "Source Sans Pro, Open Sans";

const customTypography: ThemeOptions["typography"] = {
  fontFamily: "Source Sans Pro, Open Sans",
  h1: {
    fontSize: "64px",
    fontWeight: 700,
    fontFamily: FONT_FAMILY,
  },
  h2: {
    fontSize: "48px",
    fontWeight: 700,
    fontFamily: FONT_FAMILY,
  },
  h3: {
    fontSize: "30px",
    fontWeight: 700,
    fontFamily: FONT_FAMILY,
  },
  h4: {
    fontSize: "24px",
    fontWeight: 700,
    fontFamily: FONT_FAMILY,
  },
  h5: {
    fontSize: "20px",
    fontWeight: 700,
    fontFamily: FONT_FAMILY,
  },
  h6: {
    fontSize: "18px",
    fontWeight: 700,
    fontFamily: FONT_FAMILY,
  },
  subtitle1: {
    fontSize: "16px",
    fontWeight: 600,
    fontFamily: FONT_FAMILY,
  },
  subtitle2: {
    fontSize: "14px",
    fontWeight: 600,
    fontFamily: FONT_FAMILY,
  },
  subtitle3: {
    fontSize: "20px",
    fontWeight: 600,
    fontFamily: FONT_FAMILY,
  },
  subtitle4: {
    fontSize: "24px",
    fontWeight: 600,
    fontFamily: FONT_FAMILY,
  },
  subtitle5: {
    fontSize: "20px",
    fontWeight: 500,
    fontFamily: FONT_FAMILY,
  },
  body1: {
    fontSize: "20px",
    fontWeight: 400,
    fontFamily: FONT_FAMILY,
  },
  body2: {
    fontSize: "16px",
    fontWeight: 400,
    fontFamily: FONT_FAMILY,
  },
  body3: {
    fontSize: "14px",
    fontWeight: 400,
    fontFamily: FONT_FAMILY,
  },
  body4: {
    fontSize: "12px",
    fontWeight: 700,
    fontFamily: FONT_FAMILY,
  },
  body5: {
    fontSize: "12px",
    fontWeight: 600,
    fontFamily: FONT_FAMILY,
  },
  body6: {
    fontSize: "14px",
    fontWeight: 700,
    fontFamily: FONT_FAMILY,
  },
  body7: {
    fontSize: "18px",
    fontWeight: 400,
    fontFamily: FONT_FAMILY,
  },
  "button-large": {
    fontSize: "15px",
    fontWeight: 700,
    fontFamily: FONT_FAMILY,
  },
  "button-medium": {
    fontSize: "14px",
    fontWeight: 700,
    fontFamily: FONT_FAMILY,
  },
  "button-small": {
    fontSize: "13px",
    fontWeight: 700,
    fontFamily: FONT_FAMILY,
  },
  caption: {
    fontSize: "12px",
    fontWeight: 400,
    fontFamily: FONT_FAMILY,
  },
  captionBold: {
    fontSize: "12px",
    fontWeight: 600,
    fontFamily: FONT_FAMILY,
  },
  overline: {
    fontSize: "10px",
    fontWeight: 400,
    fontFamily: FONT_FAMILY,
  },
  overlineBold: {
    fontSize: "10px",
    fontWeight: 600,
    fontFamily: FONT_FAMILY,
  },
};

// 1. custom width keys and values
const customWidth: Record<keyof CustomWidth, string> = {
  "3xs": "16rem",
  "2xs": "18rem",
  xs: "20rem",
  sm: "24rem",
  md: "28rem",
  lg: "32rem",
  xl: "36rem",
  "2xl": "42rem",
  "3xl": "48rem",
  "4xl": "56rem",
  "5xl": "64rem",
  "6xl": "72rem",
  "7xl": "80rem",
  auto: "auto",
  full: "100%",
  screen: "100vw",
  min: "min-content",
  max: "max-content",
  fit: "fit-content",
  "1/2": "50%",
  "1/3": "33.3333%",
  "2/3": "66.6667%",
  "1/4": "25%",
  "2/4": "50%",
  "3/4": "75%",
  "1/5": "20%",
  "2/5": "40%",
  "3/5": "60%",
  "4/5": "80%",
  "1/6": "16.6667%",
  "5/6": "83.3333%",
};

const shadows = [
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
];

const customShadows = [...createTheme({}).shadows.map((shadow, i) => shadows[i] ?? shadow)] as Shadows;

const customColors = [
  "#FF6C40",
  "#E6E6FA",
  "#297373",
  "#FFC8DD",
  "#A5E5F8",
  "#FFE700",
  "#D0BFFF",
  "#44b4a7",
  "#FFBD98",
  "#C4CDD5",
  "#2CD9C5",
  "#FDFFB6",
  "#9E86FF",
  "#D7F9F1",
  "#FFE16A",
  "#B5EAEA",
  "#AAF27F",
  "#EAD7FF",
  "#C6DAFF",
  "#FFD6A5",
  "#A4F7CC",
  "#9BF6FF",
  "#F7D2FF",
  "#E2F0CB",
  "#DDBEA9",
  "#CCD5AE",
  "#E9C46A",
  "#C9ADA7",
  "#B8D8BA",
  "#D6CCC2",
  "#A8DADC",
];
export const Palette = {
  primary: {
    lighter: "#C6DAFF",
    light: "#71A3FF",
    base: "#387DFF",
    main: "#20335B",
    dark: "#004EDE",
    darker: "#002F85",
    lightBase: "rgba(56, 125, 255, 0.16)",
    soft: "#EEF4FF",
    strong: "#221C9C",
    gradient: "linear-gradient(135deg, #71A3FF 0%, #004EDE 100%)",
    "100": "#387DFF14",
    "200": "#387DFF1F",
    "300": "#387DFF29",
    "400": "#387DFF3D",
    "500": "#387DFF52",
    "600": "#387DFF7A",
    "700": "#DFEAFF",
    A100: "rgba(56, 125, 255, 0.08)",
    A200: "#F5F8FF",
  },
  secondary: {
    lighter: "#597BC5",
    light: "#304C88",
    base: "#20335B",
    main: "#172441",
    dark: "#1A2A4E",
    darker: "#172441",
    gradient: "linear-gradient(135deg, #3462C8 0%, #102552 100%)",
    "100": "#20335B14",
    "200": "#20335B1F",
    "300": "#20335B29",
    "400": "#20335B3D",
    "500": "#20335B52",
    "600": "#20335B7A",
    strong: "#919eab3d",
  },
  info: {
    lighter: "#D9F4FC",
    light: "#A5E5F8",
    base: "#4CC9F0",
    main: "#11A4D1",
    dark: "#11A4D1",
    darker: "#0E83A7",
    lightBase: "#E3F1F0",
    strong: "#7A097C",
    gradient: "linear-gradient(135deg, #A5E5F8 0%, #11A4D1 100%)",
    "100": "#4CC9F014",
    "200": "#4CC9F01F",
    "300": "#4CC9F029",
    "400": "#4CC9F03D",
    "500": "#4CC9F052",
    "600": "#20335B",
  },
  success: {
    lighter: "#E9FCD4",
    light: "#AAF27F",
    base: "#54D62C",
    main: "#08660D",
    dark: "#229A16",
    darker: "#08660D",
    lightBase: "#409282",
    soft: "rgba(84, 214, 44, 0.16)",
    strong: "#1E923B",
    gradient: "linear-gradient(135deg, #AAF27F 0%, #229A16 100%)",
    "100": "#54D62C14",
    "200": "#54D62C1F",
    "300": "#54D62C29",
    "400": "#54D62C3D",
    "500": "#54D62C52",
    "600": "#54D62C7A",
  },
  warning: {
    lighter: "#FFF7CD",
    light: "#FFE16A",
    base: "#FFC107",
    main: "#D8A100",
    dark: "#D8A100",
    darker: "#AA7802",
    strong: "#FE9A00",
    lightBase: "rgba(255, 193, 7, 0.16)",
    gradient: "linear-gradient(135deg, #FFE16A 0%, #FFC107 100%)",
    "100": "#FFC10714",
    "200": "#FFC1071F",
    "300": "#FFC10729",
    "400": "#FFC1073D",
    "500": "#FFC10752",
    "600": "#FFC1077A",
  },
  error: {
    lighter: "#FADEE1",
    light: "#ED7A89",
    base: "#D91E36",
    main: "#9A1527",
    dark: "#9A1527",
    darker: "#5C0D17",
    strong: "#DD3B1A",
    gradient: "linear-gradient(135deg, #ED7A89 0%, #9A1527 100%)",
    "100": "#D91E3614",
    "200": "#D91E361F",
    "300": "#D91E3629",
    "400": "#D91E363D",
    "500": "#D91E3652",
    "600": "#D91E367A",
  },
  grey: {
    "100": "#F9FAFB",
    "200": "#F4F6F8",
    "300": "#DFE3E8",
    "400": "#C4CDD5",
    "500": "#919EAB",
    "600": "#637381",
    "700": "#454F5B",
    "800": "#212B36",
    "900": "#1E2022",
    "50": "#EFF5FF",
    A100: "#72819D",
    A200: "#E2E8F0",
  },
  common: {
    black: "#000000",
    white: "#FFFFFF",
    slackPrimary: "#4A154B",
  },
};

export const LightTheme = createTheme({
  // main - existing theme color
  // base - from the color palette
  palette: {
    mode: "light",
    ...Palette,
    background: {
      neutral: "#FADEE1",
      default: "#FFFFFF",
      paper: "#FFFFFF",
    },

    charts: {
      blue: "#90CAF9",
      green: "#B2E2D5",
      pink: "#F0D7E5",
      yellow: "#FBF7C6",
      orange: "#FFD699",
    },
    custom: {
      main: "rgba(145, 158, 171, 0.24)",
      lightBase: "rgba(145, 158, 171, 0.20)",
      light: "rgba(249, 250, 251, 1)",
      lighter: "rgba(145, 158, 171, 0.08)",
    },
    divider: "#919EAB3D",
    action: {
      hover: "#919EAB14",
      active: "#637381",
      selected: "#919EAB29",
      disabled: "#919EABCC",
      disabledBackground: "#919EAB3D",
      focus: "#919EAB3D",
    },
    text: {
      primary: "#212B36",
      secondary: "#637381",
      disabled: "#919EAB",
    },
    purple: {
      lighter: "#F7D2FF",
      light: "#D0AEFF",
      base: "#9E86FF",
      main: "#826AF9",
      dark: "#4E2AFF",
      "100": "#826AF914",
      "200": "#826AF91F",
      "300": "#826AF929",
      "400": "#826AF93D",
    },
    orange: {
      lighter: "#FFF2D4",
      light: "#FFBD98",
      base: "#FF8F6D",
      main: "#FF6C40",
      "100": "#FF8F6D14",
      "200": "#FF8F6D1F",
      "300": "#FF8F6D29",
      "400": "#FF8F6D3D",
    },
  },
  typography: customTypography,
  shadows: customShadows,
  width: customWidth,
  components: {
    MuiButton: {
      styleOverrides: {
        root: ({ theme }) => ({
          borderRadius: theme.spacing(1),
        }),
      },
    },
  },
  customColors,
});

export const DarkTheme = createTheme({
  palette: {
    mode: "dark",
    primary: {
      lighter: "#C6DAFF",
      light: "#71A3FF",
      base: "#387DFF",
      main: "#20335B",
      dark: "#004EDE",
      darker: "#002F85",
      gradient: "linear-gradient(135deg, #71A3FF 0%, #004EDE 100%)",
    },
    secondary: {
      lighter: "#597BC5",
      light: "#304C88",
      base: "#20335B",
      main: "#172441",
      dark: "#1A2A4E",
      darker: "#172441",
      gradient: "linear-gradient(135deg, #3462C8 0%, #102552 100%)",
    },
    info: {
      lighter: "#D9F4FC",
      light: "#A5E5F8",
      base: "#4CC9F0",
      main: "#11A4D1",
      dark: "#11A4D1",
      darker: "#0E83A7",
      gradient: "linear-gradient(135deg, #A5E5F8 0%, #11A4D1 100%)",
    },
    success: {
      lighter: "#E9FCD4",
      light: "#AAF27F",
      base: "#54D62C",
      main: "#08660D",
      dark: "#229A16",
      darker: "#08660D",
      gradient: "linear-gradient(135deg, #AAF27F 0%, #229A16 100%)",
    },
    warning: {
      lighter: "#FFF7CD",
      light: "#FFE16A",
      base: "#FFC107",
      main: "#D8A100",
      dark: "#D8A100",
      darker: "#AA7802",
      gradient: "linear-gradient(135deg, #FFE16A 0%, #D8A100 100%)",
    },
    error: {
      lighter: "#FADEE1",
      light: "#ED7A89",
      base: "#D91E36",
      main: "#9A1527",
      dark: "#9A1527",
      darker: "#5C0D17",
      gradient: "linear-gradient(135deg, #ED7A89 0%, #9A1527 100%)",
    },
    background: {
      neutral: "#FADEE1",
      default: "#FFFFFF",
      paper: "#FFFFFF",
    },
    grey: {
      100: "#F9FAFB",
      200: "#F4F6F8",
      300: "#DFE3E8",
      400: "#C4CDD5",
      500: "#919EAB",
      600: "#637381",
      700: "#454F5B",
      800: "#212B36",
      900: "#161C24",
    },
    divider: "#919EAB3D",
    action: {
      hover: "#919EAB14",
      active: "#637381",
      selected: "#919EAB29",
      disabled: "#919EABCC",
      disabledBackground: "#919EAB3D",
      focus: "#919EAB3D",
    },
    text: {
      primary: "#212B36",
      secondary: "#637381",
      disabled: "#919EAB",
    },
    common: {
      black: "#000000",
      white: "#FFFFFF",
    },
  },
  typography: customTypography,
  shadows: customShadows,
  components: {
    MuiButton: {
      styleOverrides: {
        root: ({ theme }) => ({
          borderRadius: theme.spacing(1),
        }),
      },
    },
  },
});

export const globalStyles: Interpolation<Theme> = (theme) => ({
  ".MuiButtonBase-root": {
    textTransform: "capitalize !important",
    "& .MuiTypography-root": {
      textTransform: "none !important",
    },
    "&.MuiButton-contained": {
      boxShadow: "0px 8px 16px 0px rgba(56, 125, 255, 0.24) !important",
    },
    "&.MuiButton-contained:hover": {
      backgroundColor: theme.palette.primary.main,
    },
    "&.MuiFab-root:hover": {
      backgroundColor: theme.palette.primary.main,
    },
    "&[disabled].MuiButton-contained": {
      boxShadow: "none !important",
    },
    "&.MuiCheckbox-root": {
      "&.Mui-checked": {
        color: theme.palette.primary.base,
      },
      "&.MuiCheckbox-indeterminate": {
        color: theme.palette.primary.base,
      },
      "&.Mui-disabled": {
        color: theme.palette.action.disabled,
      },
    },
    "&.MuiRadio-root": {
      "&.Mui-checked": {
        color: theme.palette.primary.base,
      },
      "&.Mui-disabled": {
        color: theme.palette.action.disabled,
      },
    },
  },

  ".MuiSwitch-thumb": {
    boxShadow: `-2px 0px 2px ${theme.palette.divider}, 0px 12px 24px -4px ${theme.palette.divider} !important`,
  },

  ".rd3t-svg .rd3t-g .rd3t-link": {
    stroke: theme.palette.grey[400],
  },
  ".MuiDataGrid-root[role='grid']": {
    border: "none",
    borderRadius: 12,
    ".MuiDataGrid-main": {
      "& .MuiDataGrid-row.Mui-odd": {
        backgroundColor: theme.palette.grey[100],
      },
      "& .MuiDataGrid-row:hover,& .MuiDataGrid-row.Mui-odd:hover": {
        backgroundColor: theme.palette.primary[100],
      },
      "& .MuiDataGrid-columnHeaders": {
        borderBottom: "none",
        fontSize: "14px",
        fontWeight: 600,
        borderTopLeftRadius: 12,
        borderTopRightRadius: 12,
      },
      "& .MuiDataGrid-cell:focus-within": {
        outline: "none",
      },
      "& .MuiDataGrid-columnHeader:focus-within": {
        outline: "none",
      },
      "& div div div div >.MuiDataGrid-cell": {
        borderBottom: "none",
        cursor: "pointer",
      },
      "& .MuiDataGrid-columnSeparator--sideRight": {
        display: "none",
      },
      "& .MuiDataGrid-toolbarContainer": {
        marginBottom: 0,
      },
    },
  },
  ".MuiDataGrid-main": {
    border: "none",
  },
  ".MuiDataGrid-columnHeaders": {
    backgroundColor: theme.palette.grey[200],
    color: theme.palette.text.secondary,
  },

  "@supports (-webkit-appearance: none)": {
    ".MuiOutlinedInput-root legend": {
      visibility: "visible !important",
    },
  },

  ".MuiAutocomplete-listbox li": {
    listStyle: "none !important",
  },
});

export const hsGray = {
  main: "#72819D",
  light: "#637381",
};

export const hsDarkText = {
  main: "#212B36",
};
export const GREY = {
  0: "#FFFFFF",
  100: "#F9FAFB",
  200: "#F4F6F8",
  300: "#DFE3E8",
  400: "#C4CDD5",
  500: "#919EAB",
  600: "#637381",
  700: "#454F5B",
  800: "#212B36",
  900: "#161C24",
};

export const HsGrayLight = {
  main: GREY[100],
  light: "#919EAB3D",
  lighter: "#919EABCC",
  contrastText: GREY[500],
};

export const hsGrayDark = {
  main: "#212B36",
  light: "#919EAB",
};
