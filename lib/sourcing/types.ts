import type { CurrencyCode } from "@/data/types";
import type { SourceCountry } from "@/lib/import-assumptions";

/** What the buyer is looking for. */
export type SearchCriteria = {
  brand?: string;
  model?: string;
  yearFrom?: number;
  yearTo?: number;
  maxMileageKm?: number;
  maxPrice?: number;
  currency?: CurrencyCode;
  countries?: SourceCountry[];
};

/** One listing as a source returns it, before duplicate detection and analysis. */
export type ExternalListing = {
  source: string;
  /** Link to the original listing. Required, so every number can be checked at its source. */
  url: string;
  title: string;
  price?: number;
  currency?: CurrencyCode;
  year?: number;
  mileageKm?: number;
  country?: string;
  fetchedAt: string;
};

export type SourceStatus =
  | { ready: true }
  | { ready: false; reason: string; needs: string[] };

/**
 * A place listings come from. Each source is an adapter: the rest of the app only sees
 * this interface, so a source can be swapped (Claude search today, an official API later)
 * without touching pages.
 */
export interface ListingSource {
  id: string;
  label: string;
  status(): SourceStatus;
  search(criteria: SearchCriteria): Promise<ExternalListing[]>;
}

export class SourceNotReadyError extends Error {
  constructor(public readonly source: string, public readonly needs: string[]) {
    super(`Izvor ${source} nije spreman: nedostaje ${needs.join(", ")}`);
  }
}
