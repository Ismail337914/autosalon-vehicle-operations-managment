import assert from "node:assert/strict";
import { test } from "node:test";
import { parseNumber } from "./parse-number.ts";

test("reads Bosnian number format", () => {
  const cases: Array<[string, number]> = [
    ["12000", 12000],
    ["12.000", 12000],
    ["12 000", 12000],
    ["1.234.567", 1234567],
    ["12,5", 12.5],
    ["1.234,56", 1234.56],
    ["12000,50", 12000.5],
    ["12.5", 12.5],
    ["0", 0],
    ["0,5", 0.5],
    ["  900 ", 900],
    ["12\u00a0000", 12000],
  ];
  for (const [text, expected] of cases) assert.equal(parseNumber(text), expected, text);
});

test("an empty field is null, not zero", () => {
  assert.equal(parseNumber(""), null);
  assert.equal(parseNumber("  "), null);
});

test("unclear text is NaN, never a guess", () => {
  for (const text of ["12,000", "1,234.56", "12.00.000", "1.23.456", "0.125", "abc", "12 KM", "-5", ",5", "1e5"]) {
    assert.ok(Number.isNaN(parseNumber(text)), text);
  }
});
