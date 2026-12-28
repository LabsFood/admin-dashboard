import { describe, expect, it } from "vitest";
import { centiemes, codePropre, enTexte, euros, periode } from "@/components/admin/codes/outils";
import { apresCredit, eurosCents, grouper, htDe, paginer } from "@/components/admin/formules/outils";
import {
  BORNES,
  centiemes as centiemesBornes,
  detailTtc,
  mensuelTropBas,
  versBrouillon,
  versGrille,
} from "@/components/admin/paliers/saisie";
import type { TierGridSetting } from "@/lib/api/admin";
import type { ChefFormule } from "@/lib/api/formules";

const lisible = (texte: string) => texte.replace(/[\u00a0\u202f]/g, " ");

describe("les montants", () => {
  it("un TTC se partage en HT et TVA sans perdre un centime", () => {
    expect(detailTtc(2_999, 2_000)).toEqual({ ht: 2_499, tva: 500 });
    expect(htDe(16_500, 1_000)).toBe(15_000);
    for (let ttc = 1; ttc < 20_000; ttc += 41) {
      const { ht, tva } = detailTtc(ttc, 1_000);
      expect(ht + tva).toBe(ttc);
      expect(htDe(ttc, 1_000)).toBe(ht);
    }
    expect(apresCredit(16_500)).toBe(8_250);
  });

  it("s’écrivent en français, avec un vrai signe moins", () => {
    expect(lisible(euros(-1_364))).toBe("− 13,64 €");
    expect(lisible(euros(125_050))).toBe("1 250,50 €");
    expect(lisible(eurosCents(16_500))).toBe("165 €");
    expect(lisible(eurosCents(12_750))).toBe("127,50 €");
  });

  it.each([
    ["12,5", 1_250],
    ["1 250.05", 125_005],
    ["12,555", null],
    ["-3", null],
    ["", null],
  ])("la saisie « %s »", (saisie, attendu) => expect(centiemes(saisie)).toBe(attendu));

  it("une saisie relue redonne le même texte", () => {
    expect(enTexte(centiemes("1250,5"))).toBe("1250,5");
    expect(enTexte(null)).toBe("");
  });
});

describe("la grille des paliers", () => {
  const prix = (vitrine: number, propres: number, engage: number, libre: number) => ({
    showcaseCommissionBps: vitrine,
    ownClientCommissionBps: propres,
    committedMonthlyTtcCents: engage,
    monthlyTtcCents: libre,
  });
  const grille = {
    active: true,
    welcome: { days: 15, commissionBps: 1_500 },
    subscriptionVatRateBps: 2_000,
    tiers: {
      tier_1: prix(4_000, 4_000, 0, 0),
      tier_2: prix(2_000, 800, 2_999, 3_299),
      tier_3: prix(1_500, 600, 7_999, 8_799),
    },
    labels: { tier_1: "Pilote", tier_2: "Atelier", tier_3: "Master", tier_4: "Signature" },
  } as unknown as TierGridSetting;

  it("repart à l’identique quand on n’y touche pas", () => {
    expect(versGrille(versBrouillon(grille), true)).toEqual({
      active: true,
      welcome: grille.welcome,
      subscriptionVatRateBps: 2_000,
      tiers: grille.tiers,
    });
  });

  it("ne part pas avec un champ illisible, hors bornes, ou un mois libre moins cher", () => {
    const b = versBrouillon(grille);
    const avec = (champ: "showcaseCommissionBps" | "monthlyTtcCents", valeur: string) => ({
      ...b,
      prix: { ...b.prix, tier_2: { ...b.prix.tier_2, [champ]: valeur } },
    });
    expect(versGrille(avec("showcaseCommissionBps", "vingt"), true)).toBeNull();
    expect(versGrille(avec("showcaseCommissionBps", "60"), true)).toBeNull();
    expect(mensuelTropBas(avec("monthlyTtcCents", "19,99"), "tier_2")).toBe(true);
    expect(versGrille(avec("monthlyTtcCents", "19,99"), true)).toBeNull();
    expect(centiemesBornes("5", BORNES.commission)).toBe(500);
    expect(centiemesBornes("4,99", BORNES.commission)).toBeNull();
  });
});

describe("les formules et les codes", () => {
  const formule = (chef: string, priceCents: number, active = true) =>
    ({ chef: { id: chef, displayName: chef }, priceCents, active, bookingsCount: 1 }) as ChefFormule;

  it("la fourchette d’un batch cooker ne compte que ce qui se réserve", () => {
    const [amina, karim] = grouper(
      [formule("Amina", 9_000, false), formule("Amina", 16_500), formule("Amina", 12_000)],
      [{ id: "Karim", displayName: "Karim" }],
    ).sort((a, b) => a.nom.localeCompare(b.nom));
    expect(amina).toMatchObject({ min: 12_000, max: 16_500, reservations: 3 });
    expect(amina.offres.map((o) => o.priceCents)).toEqual([12_000, 16_500, 9_000]);
    expect(karim).toMatchObject({ min: null, offres: [] });
  });

  it("cinq lignes par page, et jamais une page vide", () => {
    const liste = [1, 2, 3, 4, 5, 6];
    expect(paginer(liste, 1)).toEqual({ items: [6], page: 1, pages: 2, debut: 6, fin: 6 });
    expect(paginer(liste, 9).page).toBe(1);
    expect(paginer([], 0)).toMatchObject({ items: [], pages: 1, debut: 0, fin: 0 });
  });

  it("un code se nettoie, une période se lit", () => {
    expect(codePropre(" été 2027 ")).toBe("ETE2027");
    expect(periode("2027-01-04", "2027-01-31")).toEqual({ jours: "4 au 31 janvier", annee: "2027" });
    expect(periode("2026-12-20", "2027-01-05")).toEqual({
      jours: "20 décembre au 5 janvier",
      annee: "2026 à 2027",
    });
  });
});
