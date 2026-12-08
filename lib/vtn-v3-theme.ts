export type VTN3ThemeMode = "light" | "dark"

export type VTN3Palette = {
  mode: VTN3ThemeMode
  primaryBackground: string
  secondaryBackground: string
  primaryText: string
  secondaryText: string
  controlBackground: string
  secondaryBorder: string
  primaryButtonBackground: string
  primaryButtonText: string
  bottomBarSurface: string
  bottomBarIconActive: string
  bottomBarIconInactive: string
  novelAccent: string
  accentWarm: string
  accentDeep: string
  premiumBannerStart: string
  premiumBannerEnd: string
  premiumBannerTitle: string
  premiumBannerSubtitle: string
  premiumArrowSurface: string
  premiumArrowIcon: string
  cardShadow: string
  segmentShadow: string
  dockBorder: string
  highlight: string
}

export const vtn3Radius = {
  card: 20,
  cardLarge: 24,
  note: 24,
  segmentOuter: 14,
  segmentInner: 10,
  premiumBanner: 25,
  pill: 999,
} as const

export const vtn3Spacing = {
  xs: 8,
  s: 12,
  m: 16,
  l: 20,
  xl: 24,
} as const

export const vtn3Type = {
  greeting: 12,
  name: 22,
  quickTitle: 22,
  quickSubtitle: 12,
  releaseLabel: 14,
  releaseTitle: 16,
  releaseBody: 10,
  segment: 14,
  noteTitle: 16,
  noteBody: 12,
} as const

const light: VTN3Palette = {
  mode: "light",
  primaryBackground: "#F9F9F9",
  secondaryBackground: "#FFFFFF",
  primaryText: "#000000",
  secondaryText: "#6A6A6A",
  controlBackground: "#ECECEE",
  secondaryBorder: "#C7C7C7",
  primaryButtonBackground: "#000000",
  primaryButtonText: "#FFFFFF",
  bottomBarSurface: "#000000",
  bottomBarIconActive: "#FFFFFF",
  bottomBarIconInactive: "#C4C4C4",
  novelAccent: "#FF0D4A",
  accentWarm: "#FF4A0D",
  accentDeep: "#FF0D4A",
  premiumBannerStart: "#000000",
  premiumBannerEnd: "#2C2C2C",
  premiumBannerTitle: "#F9F9F9",
  premiumBannerSubtitle: "#6A6A6A",
  premiumArrowSurface: "#FFFFFF",
  premiumArrowIcon: "#000000",
  cardShadow: "0 1px 6px rgba(0,0,0,0.06)",
  segmentShadow: "0 4px 4px rgba(0,0,0,0.10)",
  dockBorder: "rgba(0,0,0,0.08)",
  highlight: "rgba(0,0,0,0.08)",
}

const dark: VTN3Palette = {
  mode: "dark",
  primaryBackground: "#0D0D0D",
  secondaryBackground: "#171717",
  primaryText: "#FFFFFF",
  secondaryText: "#9C9C9C",
  controlBackground: "#000000",
  secondaryBorder: "#494949",
  primaryButtonBackground: "#FFFFFF",
  primaryButtonText: "#000000",
  bottomBarSurface: "#FFFFFF",
  bottomBarIconActive: "#000000",
  bottomBarIconInactive: "#000000",
  novelAccent: "#FF0D4A",
  accentWarm: "#FF4A0D",
  accentDeep: "#FF0D4A",
  premiumBannerStart: "#FFFFFF",
  premiumBannerEnd: "#D1D5DB",
  premiumBannerTitle: "#0D0D0D",
  premiumBannerSubtitle: "#374151",
  premiumArrowSurface: "#000000",
  premiumArrowIcon: "#FFFFFF",
  cardShadow: "0 1px 6px rgba(0,0,0,0.28)",
  segmentShadow: "0 4px 4px rgba(0,0,0,0.28)",
  dockBorder: "rgba(0,0,0,0.08)",
  highlight: "rgba(255,255,255,0.12)",
}

export function vtn3Palette(mode: VTN3ThemeMode): VTN3Palette {
  return mode === "dark" ? dark : light
}

export const vtn3BrandCrimson = "#FF2D55"
