export type ThemeEffect = "snow" | "confetti" | "petals";

export type ThemeColors = {
  accent: string;
  accentDeep: string;
  onAccent: string;
  paperOnAccent: string;
  ink: string;
  inkSoft: string;
  accentOnInk: string;
  accentOnInkDeep: string;
};

export type ThemeOption = {
  key: string;
  label: string;
  hint: string;
  default: boolean;
  effect: ThemeEffect;
  colors: readonly string[];
};

export type SiteTheme = {
  key: string;
  name: string;
  description: string;
  previewColors: readonly string[];
  colors: ThemeColors | null;
  garland: readonly string[];
  motif: string | null;
  options: readonly ThemeOption[];
};

export const defaultThemeKey = "default";

const effectPlaces =
  "Apare doar pe paginile de prezentare. Nu apare la cererea de ofertă, la contact, în paginile legale și nici pentru vizitatorii care au cerut mai puțină animație.";

const burst = (x: number, y: number, radius: number, color: string) =>
  Array.from({ length: 12 }, (_, index) => {
    const angle = (index * Math.PI) / 6;
    const point = (distance: number) =>
      `${(x + Math.cos(angle) * distance).toFixed(1)} ${(y + Math.sin(angle) * distance).toFixed(1)}`;
    return `<path d="M${point(radius * 0.35)}L${point(radius)}" stroke="${color}" stroke-width="7"/>`;
  }).join("");

export const siteThemes: readonly SiteTheme[] = [
  {
    key: defaultThemeKey,
    name: "Tema implicită",
    description: "Aspectul obișnuit al site-ului: galben, negru și alb, fără decoruri.",
    previewColors: ["#FFCE1F", "#141414", "#F2F2F0", "#FFFFFF"],
    colors: null,
    garland: [],
    motif: null,
    options: [],
  },
  {
    key: "christmas",
    name: "Tema de Crăciun",
    description:
      "Roșu de Crăciun, verde de brad și auriu, cu o ghirlandă peste antet și subsol și un brad în capul paginii.",
    previewColors: ["#B91C1C", "#10291F", "#F5C542", "#FFFFFF"],
    colors: {
      accent: "#B91C1C",
      accentDeep: "#991B1B",
      onAccent: "#FFFFFF",
      paperOnAccent: "#7F1D1D",
      ink: "#10291F",
      inkSoft: "#1C4030",
      accentOnInk: "#F5C542",
      accentOnInkDeep: "#E3B02B",
    },
    garland: ["#B91C1C", "#F5C542", "#166534", "#F5C542"],
    motif:
      '<path d="M100 14l8 17 18 2-13 13 3 18-16-9-16 9 3-18-13-13 18-2z" fill="#F5C542"/><path d="M100 48l38 48H62zM100 78l54 58H46zM100 112l72 66H28z" fill="#14532D"/><path d="M88 178h24v20H88z" fill="#10291F"/><g fill="#F5C542"><circle cx="92" cy="88" r="5"/><circle cx="120" cy="122" r="6"/><circle cx="74" cy="126" r="6"/><circle cx="56" cy="166" r="6"/><circle cx="104" cy="158" r="7"/><circle cx="142" cy="166" r="6"/></g>',
    options: [
      {
        key: "snowfall",
        label: "Efect de ninsoare",
        hint: `Fulgi discreți, mai puțini pe telefon. ${effectPlaces}`,
        default: true,
        effect: "snow",
        colors: ["#94A8C2"],
      },
    ],
  },
  {
    key: "new_year",
    name: "Tema de Anul Nou",
    description:
      "Albastru de miez de noapte și auriu, cu artificii în capul paginii și confetti opționale.",
    previewColors: ["#27348B", "#0E1330", "#F2CC5B", "#FFFFFF"],
    colors: {
      accent: "#27348B",
      accentDeep: "#1F2A72",
      onAccent: "#FFFFFF",
      paperOnAccent: "#1B2560",
      ink: "#0E1330",
      inkSoft: "#1B2350",
      accentOnInk: "#F2CC5B",
      accentOnInkDeep: "#DFB53C",
    },
    garland: ["#F2CC5B", "#27348B", "#F2CC5B", "#0E1330"],
    motif: `${burst(118, 74, 62, "#F2CC5B")}${burst(52, 140, 40, "#8FA2FF")}${burst(154, 160, 32, "#F2CC5B")}`,
    options: [
      {
        key: "confetti",
        label: "Efect de confetti",
        hint: `Confetti aurii și albastre, puține. ${effectPlaces}`,
        default: true,
        effect: "confetti",
        colors: ["#D9A520", "#5367D6", "#B9C3F5"],
      },
    ],
  },
  {
    key: "easter",
    name: "Tema de Paște",
    description:
      "Verde de primăvară și violet, cu ouă încondeiate în capul paginii și petale opționale.",
    previewColors: ["#C8E6A0", "#2F1F4F", "#F6C7D9", "#FFFFFF"],
    colors: {
      accent: "#C8E6A0",
      accentDeep: "#B3D886",
      onAccent: "#2F1F4F",
      paperOnAccent: "#FFFFFF",
      ink: "#2F1F4F",
      inkSoft: "#443068",
      accentOnInk: "#C8E6A0",
      accentOnInkDeep: "#B3D886",
    },
    garland: ["#8E6BBF", "#F6C7D9", "#7DB343", "#FFE08A"],
    motif:
      '<g transform="rotate(-12 72 118)"><path d="M72 46c30 0 48 50 48 82s-20 52-48 52-48-20-48-52 18-82 48-82z" fill="#8E6BBF"/><path d="M27 108l15-13 15 13 15-13 15 13 15-13 15 13v14l-15-13-15 13-15-13-15 13-15-13-15 13z" fill="#FFE08A"/><path d="M27 142h90" stroke="#F6C7D9" stroke-width="10"/></g><g transform="rotate(14 140 134)"><path d="M140 78c23 0 38 40 38 64s-16 40-38 40-38-16-38-40 15-64 38-64z" fill="#D65F8C"/><g fill="#FFFFFF"><circle cx="124" cy="132" r="6"/><circle cx="140" cy="122" r="6"/><circle cx="156" cy="132" r="6"/></g><path d="M104 152h72" stroke="#C8E6A0" stroke-width="9"/></g>',
    options: [
      {
        key: "petals",
        label: "Efect de petale",
        hint: `Petale care cad lent. ${effectPlaces}`,
        default: true,
        effect: "petals",
        colors: ["#E9A3BF", "#C9A7E8"],
      },
    ],
  },
  {
    key: "martisor",
    name: "Tema de Mărțișor",
    description: "Alb și roșu, cu șnur împletit peste antet, pentru 1–8 martie.",
    previewColors: ["#F9D0D6", "#5A0F1C", "#C8102E", "#FFFFFF"],
    colors: {
      accent: "#F9D0D6",
      accentDeep: "#F3B8C1",
      onAccent: "#5A0F1C",
      paperOnAccent: "#FFFFFF",
      ink: "#5A0F1C",
      inkSoft: "#761A2A",
      accentOnInk: "#F9D0D6",
      accentOnInkDeep: "#F3B8C1",
    },
    garland: ["#C8102E", "#FFFFFF", "#C8102E", "#FFFFFF"],
    motif:
      '<path d="M100 10c-34 26-46 48-38 74M100 10c34 26 46 48 38 74" fill="none" stroke="#C8102E" stroke-width="7"/><path d="M100 10c-26 28-36 48-30 74M100 10c26 28 36 48 30 74" fill="none" stroke="#FFFFFF" stroke-width="5"/><circle cx="66" cy="96" r="16" fill="#C8102E"/><path d="M50 108h32l8 74H42z" fill="#C8102E"/><circle cx="134" cy="96" r="16" fill="#FFFFFF"/><path d="M118 108h32l8 74h-48z" fill="#FFFFFF"/>',
    options: [
      {
        key: "petals",
        label: "Efect de petale",
        hint: `Petale care cad lent. ${effectPlaces}`,
        default: false,
        effect: "petals",
        colors: ["#E77A8C", "#F0AAB6"],
      },
    ],
  },
  {
    key: "national_day",
    name: "Tema de 1 Decembrie",
    description: "Albastru, galben și roșu, cu bandă tricoloră peste antet și subsol.",
    previewColors: ["#FFD100", "#0B2A6B", "#CE1126", "#FFFFFF"],
    colors: {
      accent: "#FFD100",
      accentDeep: "#F0C000",
      onAccent: "#0B2A6B",
      paperOnAccent: "#FFFFFF",
      ink: "#0B2A6B",
      inkSoft: "#163C8C",
      accentOnInk: "#FFD100",
      accentOnInkDeep: "#F0C000",
    },
    garland: ["#0B2A6B", "#FFD100", "#CE1126"],
    motif:
      '<path d="M28 0h48v176l-24-22-24 22z" fill="#0B2A6B"/><path d="M76 0h48v176l-24-22-24 22z" fill="#FFD100"/><path d="M124 0h48v176l-24-22-24 22z" fill="#CE1126"/><path d="M28 4h144v172l-24-22-24 22-24-22-24 22-24-22-24 22z" fill="none" stroke="#0B2A6B" stroke-width="7" stroke-linejoin="round"/>',
    options: [],
  },
];

export const siteThemeKeys = siteThemes.map((theme) => theme.key);

export function findSiteTheme(key: unknown): SiteTheme | null {
  return siteThemes.find((theme) => theme.key === key) ?? null;
}
