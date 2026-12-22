import type { ReactNode } from "react";
import css from "./site-preview.module.css";

export const trades = [
  { id: "tech", label: "Magazin IT" },
  { id: "salon", label: "Salon" },
  { id: "dentist", label: "Cabinet dentar" },
  { id: "shop", label: "Magazin online" },
] as const;

export type TradeId = (typeof trades)[number]["id"];

const memory = ["8 GB", "16 GB", "32 GB"];
const looks = ["Tuns", "Vopsit", "Coafat"];
const treatments = ["Consultație", "Detartraj", "Tratament carii", "Albire"];
const products = ["Cafea", "Detergent", "Șampon", "Biscuiți"];
const weekdays = ["L", "M", "M", "J", "V"];

function Laptop() {
  return (
    <svg viewBox="0 0 220 140" className={css.laptop} aria-hidden="true">
      <rect x="28" y="4" width="164" height="110" rx="10" fill="#dfeaf7" />
      <rect x="37" y="13" width="146" height="92" rx="4" fill="#0c2036" />
      <rect x="48" y="24" width="46" height="70" rx="4" className={css.fillAccent} />
      <path d="M106 30h64M106 44h48M106 58h56" stroke="#dfeaf7" strokeWidth="6" />
      <rect x="103" y="74" width="40" height="20" rx="4" className={css.fillAccent} />
      <path d="M6 118h208l-8 14H14Z" fill="#b7cbe2" />
    </svg>
  );
}

function Tooth() {
  return (
    <svg viewBox="0 0 60 66" className={css.tooth} aria-hidden="true">
      <path
        d="M30 10C22 3 5 4 5 21c0 13 6 17 8 29 1 7 3 12 7 12 6 0 4-19 10-19s4 19 10 19c4 0 6-5 7-12 2-12 8-16 8-29C55 4 38 3 30 10Z"
        fill="#fff"
      />
    </svg>
  );
}

function Product({ index }: { index: number }) {
  const shapes = [
    "M16 10h28l5 44H11Z",
    "M22 8h14v8h8v38H16V22h6Z",
    "M24 6h12v10H24ZM18 16h24v38H18Z",
    "M8 20h44v28H8Z",
  ];
  return (
    <svg viewBox="0 0 60 60" className={css.product} aria-hidden="true">
      <path d={shapes[index]} className={css.fillAccent} />
      <path d="M22 30h16v10H22Z" fill="#fff" />
    </svg>
  );
}

function Tech() {
  return (
    <div className={css.tech}>
      <p className={css.title}>Laptopul potrivit pentru tine</p>
      <Laptop />
      <div className={css.options}>
        <p>Alege memoria</p>
        <div className={css.choices}>
          {memory.map((size) => (
            <span key={size}>{size}</span>
          ))}
        </div>
      </div>
    </div>
  );
}

function Salon() {
  return (
    <div className={css.salon}>
      <p className={css.title}>O oră doar pentru tine</p>
      <span className={css.action}>Rezervă un loc</span>
      <div className={css.arches}>
        {looks.map((look) => (
          <span key={look}>{look}</span>
        ))}
      </div>
    </div>
  );
}

function Dentist() {
  return (
    <div className={css.dentist}>
      <div className={css.dentistIntro}>
        <Tooth />
        <p className={css.title}>Fără emoții la dentist</p>
        <span className={css.action}>Programează-te</span>
      </div>
      <ul className={css.treatments}>
        {treatments.map((treatment) => (
          <li key={treatment}>{treatment}</li>
        ))}
      </ul>
      <div className={css.week}>
        {weekdays.map((day, index) => (
          <span key={index} data-free={index === 1 || index === 3 || undefined}>
            {day}
          </span>
        ))}
      </div>
    </div>
  );
}

function Shop() {
  return (
    <div className={css.shop}>
      <div className={css.search}>Caută un produs</div>
      <p className={css.title}>Comanzi acum, ridici azi</p>
      <ul className={css.products}>
        {products.map((product, index) => (
          <li key={product}>
            <Product index={index} />
            {product}
            <span>În stoc</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

const layouts: Record<TradeId, { menu: string[]; page: ReactNode }> = {
  tech: { menu: ["Laptopuri", "Accesorii", "Contact"], page: <Tech /> },
  salon: { menu: ["Servicii", "Echipă", "Contact"], page: <Salon /> },
  dentist: { menu: ["Tratamente", "Medici", "Contact"], page: <Dentist /> },
  shop: { menu: ["Produse", "Oferte", "Coș"], page: <Shop /> },
};

function addressFor(name: string): string {
  const slug = name
    .normalize("NFD")
    .replace(/[^a-zA-Z0-9 ]/g, "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, "-");
  return `${slug || "firma-ta"}.ro`;
}

function Screen({ trade, name }: { trade: TradeId; name: string }) {
  const { menu, page } = layouts[trade];
  return (
    <div className={css.screen}>
      <div className={css.site} data-trade={trade}>
        <div className={css.head}>
          <span className={css.name}>{name}</span>
          <span className={css.menu}>
            {menu.map((item) => (
              <span key={item}>{item}</span>
            ))}
          </span>
        </div>
        {page}
      </div>
    </div>
  );
}

export function SitePreview({ trade, name }: { trade: TradeId; name: string }) {
  const label = trades.find((item) => item.id === trade)?.label;
  return (
    <div
      role="img"
      aria-label={`Exemplu de site pentru „${name}”, ${label}, pe calculator și pe telefon`}
      className={css.stage}
    >
      <div className={css.browser}>
        <div className={css.bar}>
          <span className={css.address}>{addressFor(name)}</span>
          <span className={css.tag}>Exemplu</span>
        </div>
        <Screen key={trade} trade={trade} name={name} />
      </div>
      <div className={css.phone}>
        <Screen key={trade} trade={trade} name={name} />
      </div>
    </div>
  );
}
