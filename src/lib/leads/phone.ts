const nationalPattern = /^[237]\d{8}$/;

export function normalizeRomanianPhone(input: string): string | null {
  const compact = input.trim().replace(/[\s().\-/]/g, "");
  if (!/^\+?\d+$/.test(compact)) return null;
  const national = compact.replace(/^(?:\+40|0040|40(?=\d{9}$))/, "").replace(/^0/, "");
  return nationalPattern.test(national) ? `+40${national}` : null;
}
