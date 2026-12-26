const PLAIN = /^\d+$/;
/** 12.000 or 1.234.567,50: every dot is followed by exactly three digits. */
const GROUPED = /^[1-9]\d{0,2}(\.\d{3})+(,\d{1,2})?$/;
/** 12,5 or 12.5: one or two decimals. */
const DECIMAL = /^\d+[.,]\d{1,2}$/;

/**
 * Reads a number the way people here type it: "12.000" is twelve thousand, "12,5" is twelve and a half.
 * Returns null for an empty field and NaN for text that is unclear ("12,000" could mean 12 or 12.000),
 * so the caller can ask again instead of calculating with a wrong amount.
 */
export function parseNumber(text: string): number | null {
  const t = text.replace(/\s/g, "");
  if (t === "") return null;
  if (PLAIN.test(t)) return Number(t);
  if (GROUPED.test(t)) return Number(t.replaceAll(".", "").replace(",", "."));
  if (DECIMAL.test(t)) return Number(t.replace(",", "."));
  return NaN;
}
