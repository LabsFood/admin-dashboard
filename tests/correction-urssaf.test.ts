import { describe, expect, it } from "vitest";
import { deForme, type Valeurs } from "@/components/admin/urssaf/correction";

/* La même règle que l'API (`urssaf-correction.rules.spec.ts`) : quand la case « Le client
   m'a donné son accord » apparaît. */
const avant: Valeurs = {
  firstNames: "Karim Samir",
  birthName: "Benali",
  usageName: "",
  birthDate: "1985-02-03",
  mobilePhone: "0612345678",
  email: "karim.@exemple.fr",
  "address.line1": "Appartement 4, 12 rue des Lilas",
  "address.line2": "",
  "address.postalCode": "34000",
  "address.city": "Montpellier",
};
const adresse = (l1: string, l2: string) => ({ "address.line1": l1, "address.line2": l2 });

describe("correction du formulaire URSSAF", () => {
  it.each([
    ["un tiret", { firstNames: "Karim-Samir" }],
    ["un point en trop", { email: "karim@exemple.fr" }],
    ["l'appartement au complément", adresse("12 rue des Lilas", "Appartement 4")],
  ])("de forme : %s", (_, v) => {
    expect(deForme(avant, { ...avant, ...v }, true)).toBe(true);
  });

  it.each([
    ["un prénom", { firstNames: "Karim" }],
    ["deux numéros échangés", adresse("4 rue des Lilas", "Appartement 12")],
    ["un chiffre passé d'un numéro à l'autre", adresse("2 rue des Lilas", "Appartement 41")],
  ])("avec l'accord du client : %s", (_, v) => {
    expect(deForme(avant, { ...avant, ...v }, true)).toBe(false);
  });

  it("un e-mail que l'URSSAF accepte ne change pas sans accord", () => {
    expect(deForme(avant, { ...avant, email: "karim@exemple.fr" }, false)).toBe(false);
  });
});
