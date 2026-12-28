import { describe, expect, it } from "vitest";
import { lirePrix } from "@/components/admin/demandes/OfferEditor";
import { previewOffer } from "@/lib/api/quotes";

const taux = { commissionBps: 1_500, taxCreditBps: 5_000, saleVatRateBps: 1_000 };

describe("chiffrer depuis le prix client", () => {
  it("retire la TVA puis la commission pour donner le net", () => {
    expect(previewOffer(22_000, taux)).toEqual({
      clientPriceCents: 22_000,
      htCents: 20_000,
      vatCents: 2_000,
      commissionCents: 3_000,
      netCents: 17_000,
      afterTaxCreditCents: 11_000,
    });
  });

  it("ne perd pas un centime", () => {
    for (let ttc = 1_300; ttc < 60_000; ttc += 37) {
      const p = previewOffer(ttc, taux);
      expect(p.netCents + p.commissionCents + p.vatCents).toBe(ttc);
    }
  });

  it("refuse un prix qui laisse moins de 10 € net, ou au-delà de 20 000 €", () => {
    expect(lirePrix("12", taux).refus).toMatch(/moins de 10 €/);
    expect(lirePrix("20001", taux).refus).toMatch(/20 000 €/);
    expect(lirePrix("", taux)).toMatchObject({ apercu: null, refus: null });
    expect(lirePrix("100", null).apercu).toBeNull();
    expect(lirePrix("127,50", taux).cents).toBe(12_750);
  });
});
