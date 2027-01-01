import { describe, expect, it } from "vitest";
import {
  ajouter,
  compterChangements,
  deplacer,
  ecrireNombre,
  lireNombre,
  refus,
  reverseCesu,
  tauxDuPalier,
} from "@/components/admin/reglages/regles";

const courses = {
  budgetMaxCents: 10_000,
  recommendedShoppingFeeMinCents: 1_500,
  minCancelNoticeMinutes: 120,
  silenceConfirms: false,
  instantPayoutFeeBps: 150,
  instantPayoutFeeMinCents: 50,
};
const calendrier = { horizonWeeks: 4, confirmDays: 10, remindDays: 7, releaseDays: 5 };

describe("la saisie d'un nombre", () => {
  it("accepte la virgule et les espaces, et se relit telle quelle", () => {
    expect(lireNombre("1 200,50", 100)).toBe(120_050);
    expect(lireNombre(ecrireNombre(120_050, 100), 100)).toBe(120_050);
  });
  it("une case vide ou illisible n'est pas un zéro", () => {
    expect(lireNombre("", 100)).toBeNaN();
    expect(lireNombre("abc")).toBeNaN();
    expect(refus({ courses: { ...courses, budgetMaxCents: NaN } })).not.toBeNull();
  });
});

describe("ce qui empêche d'enregistrer", () => {
  it("les valeurs par défaut passent", () => {
    expect(refus({ calendrier, courses, cesu: { defaultBps: 1_000, byTier: {} }, frais: 4 })).toBeNull();
  });
  it("les étapes des sessions régulières restent dans l'ordre", () => {
    expect(refus({ calendrier: { ...calendrier, remindDays: 5 } })).toMatch(/rappel/);
    expect(refus({ calendrier: { ...calendrier, horizonWeeks: 1 } })).toMatch(/créneaux/);
  });
  it("un taux de palier hors limites et un nom vide sont refusés", () => {
    expect(refus({ cesu: { defaultBps: 1_000, byTier: { tier_2: 3_100 } } })).toMatch(/30 %/);
    expect(refus({ modes: [{ code: "four", label: " " }] })).toMatch(/Modes/);
  });
});

describe("le compte des modifications", () => {
  it("un par réglage, une liste compte pour un", () => {
    expect(compterChangements(courses, courses)).toBe(0);
    expect(compterChangements(courses, { ...courses, budgetMaxCents: 1, silenceConfirms: true })).toBe(2);
    expect(compterChangements([{ code: "a", label: "A" }], [])).toBe(1);
  });
  it("un taux propre ajouté compte, et se retire sans trace", () => {
    const avant = { defaultBps: 1_000, byTier: {} };
    const avec = tauxDuPalier(avant, "tier_2", 800);
    expect(compterChangements(avant, avec)).toBe(1);
    expect(tauxDuPalier(avec, "tier_2", null)).toEqual(avant);
  });
});

describe("les listes", () => {
  it("donne un code accepté par l'API, jamais deux fois le même", () => {
    const un = ajouter([], "Crème brûlée");
    expect(ajouter(un, "Creme brulee").map((e) => e.code)).toEqual(["creme-brulee", "creme-brulee-2"]);
    const long = "a".repeat(60);
    for (const { code } of ajouter(ajouter([], long), long)) expect(code).toMatch(/^[a-z0-9_-]{1,40}$/);
  });
  it("ne sort pas de la liste en déplaçant", () => {
    const l = ajouter(ajouter([], "A"), "B");
    expect(deplacer(l, 0, 1).map((e) => e.label)).toEqual(["B", "A"]);
    expect(deplacer(l, 0, -1)).toBe(l);
  });
});

it("le reversé d'un paiement CESU suit le calcul de l'API : commission et frais sur le HT", () => {
  expect(reverseCesu(15_000, 1_000, 1_500, 1_000)).toEqual({
    ht: 13_636,
    tva: 1_364,
    commission: 2_045,
    frais: 1_159,
    net: 10_432,
  });
});
