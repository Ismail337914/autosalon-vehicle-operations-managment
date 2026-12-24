import { SourceNotReadyError, type ExternalListing, type ListingSource, type SearchCriteria } from "./types";

/**
 * OLX.ba search through the Claude API (Iske's choice for now, 24.12.2026).
 *
 * Not wired yet, on purpose:
 * - Server only. It needs AI_PROVIDER=anthropic and AI_API_KEY in the server environment
 *   (same variables as the AI analyst in .env.example, never NEXT_PUBLIC_).
 * - OLX.ba has its own terms of use for automated access. The official route is the
 *   OLX/PIK API, which Iske has already asked for; when access arrives, add an
 *   `olx-api.ts` adapter with the same interface and switch to it.
 * - Search results must keep the listing URL, so prices can be checked at the source.
 *
 * Until then status() says what is missing and search() refuses instead of returning made-up data.
 */
export const olxClaudeSource: ListingSource = {
  id: "olx-claude",
  label: "OLX.ba (pretraga preko Claude API-ja)",
  status() {
    if (process.env.AI_PROVIDER !== "anthropic" || !process.env.AI_API_KEY) {
      return { ready: false, reason: "Nema API ključa za Claude.", needs: ["AI_PROVIDER=anthropic", "AI_API_KEY"] };
    }
    return { ready: false, reason: "Pretraga još nije napravljena (Faza 3).", needs: ["implementacija pretrage"] };
  },
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  async search(_criteria: SearchCriteria): Promise<ExternalListing[]> {
    const s = this.status();
    if (!s.ready) throw new SourceNotReadyError(this.id, s.needs);
    return [];
  },
};
