import { fixturesEnabled } from "./fixtures";

export type OpeningHours = {
  label: string;
  days: ReadonlyArray<
    "Monday" | "Tuesday" | "Wednesday" | "Thursday" | "Friday" | "Saturday" | "Sunday"
  >;
  opens: string;
  closes: string;
};

export type TeamPerson = {
  id: string;
  name: string | null;
  role: string | null;
  focus: string | null;
  phone: string | null;
  email: string | null;
  photo: { src: string; width: number; height: number } | null;
};

export type Company = {
  legalName: string | null;
  cui: string | null;
  tradeRegisterNumber: string | null;
  registeredOffice: string | null;
  visitAddress: {
    street: string;
    locality: string;
    postalCode: string | null;
    mapUrl: string;
  } | null;
  acceptsVisits: boolean | null;
  openingHours: OpeningHours[] | null;
  baseLocality: string;
  onSiteAreas: string[];
  remoteArea: string;
  leadRetentionMonths: { proposed: number; confirmedByOwner: boolean };
  team: TeamPerson[];
};

const ownerCompany: Company = {
  legalName: null,
  cui: null,
  tradeRegisterNumber: null,
  registeredOffice: null,
  visitAddress: null,
  acceptsVisits: null,
  openingHours: null,
  baseLocality: "Galați",
  onSiteAreas: ["Galați", "Brăila"],
  remoteArea: "România",
  leadRetentionMonths: { proposed: 12, confirmedByOwner: false },
  team: [1, 2, 3].map((position) => ({
    id: `partener-${position}`,
    name: null,
    role: null,
    focus: null,
    phone: null,
    email: null,
    photo: null,
  })),
};

const fixtureCompany: Company = {
  ...ownerCompany,
  legalName: "Firmă de Test S.R.L.",
  cui: "RO00000000",
  tradeRegisterNumber: "J00/0000/0000",
  registeredOffice: "Strada Exemplu nr. 0, Galați",
  acceptsVisits: false,
  openingHours: [
    {
      label: "Luni–Vineri",
      days: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
      opens: "09:00",
      closes: "18:00",
    },
  ],
  team: ["Unu", "Doi", "Trei"].map((suffix, index) => ({
    id: `partener-${index + 1}`,
    name: `Partener ${suffix}`,
    role: "Rol de test",
    focus: "Text de test pentru responsabilitățile partenerului.",
    phone: "+40700000000",
    email: "partener@example.com",
    photo: null,
  })),
};

export const company: Company = fixturesEnabled ? fixtureCompany : ownerCompany;

export const publicTeam = company.team.filter(
  (person): person is TeamPerson & { name: string; role: string } =>
    person.name !== null && person.role !== null,
);
