import { fixturesEnabled } from "./fixtures";

export type Brand = {
  name: string;
  shortName: string;
  domain: string | null;
  email: string | null;
  phone: string | null;
  whatsapp: string | null;
  colors: {
    accent: string;
    brand: string;
    ink: string;
    mark: string;
    night: string;
    paper: string;
  };
};

const ownerBrand: Brand = {
  name: "SBT Software",
  shortName: "SBT",
  domain: null,
  email: null,
  phone: null,
  whatsapp: null,
  colors: {
    accent: "#D3F3E2",
    brand: "#00684A",
    ink: "#08312A",
    mark: "#FF7FB0",
    night: "#0d1f1b",
    paper: "#FFFFFF",
  },
};

export const brand: Brand = fixturesEnabled
  ? {
      ...ownerBrand,
      email: "contact@example.com",
      phone: "+40700000000",
      whatsapp: "+40700000000",
    }
  : ownerBrand;

export const siteUrl = brand.domain ? `https://${brand.domain}` : "http://localhost:3000";
