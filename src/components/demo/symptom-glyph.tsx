const screens: Record<string, string> = {
  "nu-porneste": "M24 10v7M19.500 13a7 7 0 1 0 9 0",
  "merge-greu": "M13 17h22M13 17h7",
  "se-incalzeste": "M22 8v9a4 4 0 1 0 4 0V8a2 2 0 0 0-4 0Z",
  "ecran-spart": "M24 5l-4 8 7 3-5 10M27 16l9-4M20 13l-9-3",
  "fara-internet": "M14 14a14 14 0 0 1 20 0M18 18a8.500 8.500 0 0 1 12 0M24 22.500v.1M15 24 33 8",
  "date-pierdute": "M17 8h9l5 5v11H17ZM21.500 17h5",
};

export function SymptomGlyph({ id }: { id: string }) {
  return (
    <svg
      viewBox="0 0 48 38"
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="w-10 shrink-0 stroke-brand xs:w-14"
    >
      <rect x="6" y="2" width="36" height="27" rx="3" strokeWidth="2" className="fill-mint" />
      <path d="M2 34h44" strokeWidth="4" />
      <path d={screens[id]} strokeWidth="2" className="stroke-pine" />
    </svg>
  );
}
