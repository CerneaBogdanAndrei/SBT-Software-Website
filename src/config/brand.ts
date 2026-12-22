import { fixturesEnabled } from "./fixtures";

export type Brand = {
  name: string;
  shortName: string;
  domain: string | null;
  email: string | null;
  phone: string | null;
  whatsapp: string | null;
  colors: { accent: string; ink: string; paper: string };
};

const ownerBrand: Brand = {
  name: "SBT Software",
  shortName: "SBT",
  domain: null,
  email: null,
  phone: null,
  whatsapp: null,
  colors: { accent: "#FFCE1F", ink: "#141414", paper: "#FFFFFF" },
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
