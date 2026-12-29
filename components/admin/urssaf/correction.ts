import type { FormulaireCorrigeable } from "@/lib/api/urssaf";

/* La correction d'un formulaire URSSAF : ses champs, et ce qui demande l'accord du client.
   L'API applique la même règle (`urssaf-correction.rules.ts`) et a le dernier mot ; ici,
   elle sert à montrer la case au bon moment. */

export const CHAMPS = {
  firstNames: { label: "Prénoms", requis: true },
  birthName: { label: "Nom de naissance", requis: true },
  usageName: { label: "Nom d'usage", requis: false },
  birthDate: { label: "Date de naissance", requis: true },
  mobilePhone: { label: "Mobile", requis: true },
  email: { label: "E-mail", requis: true },
  "address.line1": { label: "Adresse", requis: true },
  "address.line2": { label: "Complément d'adresse", requis: false },
  "address.postalCode": { label: "Code postal", requis: true },
  "address.city": { label: "Commune", requis: true },
} as const;

export type Champ = keyof typeof CHAMPS;
export type Valeurs = Record<Champ, string>;

export const valeursDe = (d: FormulaireCorrigeable): Valeurs => ({
  firstNames: d.firstNames,
  birthName: d.birthName,
  usageName: d.usageName ?? "",
  birthDate: d.birthDate,
  mobilePhone: d.mobilePhone,
  email: d.email,
  "address.line1": d.address.line1,
  "address.line2": d.address.line2 ?? "",
  "address.postalCode": d.address.postalCode,
  "address.city": d.address.city,
});

/** Le formulaire lu, avec les valeurs corrigées. Champ par champ : le compte bancaire n'y passe pas. */
export const formulaireDe = (d: FormulaireCorrigeable, v: Valeurs): FormulaireCorrigeable => ({
  civility: d.civility,
  birthName: v.birthName,
  usageName: v.usageName.trim() || null,
  firstNames: v.firstNames,
  birthDate: v.birthDate,
  birthCountryCode: d.birthCountryCode,
  birthDepartmentCode: d.birthDepartmentCode ?? null,
  birthCommuneCode: d.birthCommuneCode ?? null,
  birthCommuneName: d.birthCommuneName ?? null,
  mobilePhone: v.mobilePhone,
  email: v.email,
  address: {
    line1: v["address.line1"],
    line2: v["address.line2"].trim() || null,
    postalCode: v["address.postalCode"],
    city: v["address.city"],
    countryCode: d.address.countryCode,
  },
});

export const champsChanges = (avant: Valeurs, apres: Valeurs) =>
  (Object.keys(avant) as Champ[]).filter((c) => avant[c].trim() !== apres[c].trim());

/** Lettres et chiffres seuls ; deux nombres côte à côte restent deux nombres. */
const nu = (v: string) =>
  v
    .toLowerCase()
    .replace(/(\d)[^\p{L}\p{N}]+(?=\d)/gu, "$1|")
    .replace(/[^\p{L}\p{N}|]/gu, "");

/** Seuls la ponctuation, les espaces ou l'ordre des lignes d'adresse ont changé. */
export function deForme(avant: Valeurs, apres: Valeurs, emailRefuse: boolean) {
  const adresse = nu(`${avant["address.line1"]} ${avant["address.line2"]}`);
  const memeAdresse =
    nu(`${apres["address.line1"]} ${apres["address.line2"]}`) === adresse ||
    nu(`${apres["address.line2"]} ${apres["address.line1"]}`) === adresse;
  return champsChanges(avant, apres).every((c) => {
    if (c === "address.line1" || c === "address.line2") return memeAdresse;
    if (c === "email" && !emailRefuse) return false;
    return nu(avant[c]) === nu(apres[c]);
  });
}

/** Pourquoi l'URSSAF refuserait ce champ, et quoi faire. */
export function motif(champ: string, code: string): string {
  if (code === "INVALID_EMAIL") return "Un point, un espace ou un accent en trop ?";
  if (code === "TOO_LONG")
    return champ === "address.line1"
      ? "Trop longue : passez l'appartement ou le bâtiment au complément."
      : "38 caractères au plus.";
  if (code === "ADDRESS_CITY_MISMATCH") return "La commune ne correspond pas au code postal.";
  if (code === "INVALID_NAME") return "Lettres, espaces, tirets et apostrophes seulement.";
  if (code === "INVALID_DATE") return "Une date passée, au format AAAA-MM-JJ.";
  if (code === "INVALID_MOBILE") return "Un mobile français : 06, 07 ou +33.";
  if (code === "INVALID_POSTAL_CODE") return "Cinq chiffres.";
  if (code === "INVALID_IBAN") return "L'IBAN n'est pas valide.";
  if (code === "INVALID_BIC") return "Le BIC n'est pas valide.";
  if (code === "BIC_NOT_OF_IBAN_BANK") return "Le BIC n'est pas celui de la banque de l'IBAN.";
  if (code === "REQUIRED") return "À remplir.";
  return "L'URSSAF ne l'accepterait pas.";
}

/** Les quatre contrôles montrés avant l'inscription, et les champs que chacun couvre. */
export const CONTROLES: { titre: string; couvre: (champ: string) => boolean }[] = [
  { titre: "État civil", couvre: (c) => /^(birth|civility|firstNames|usageName)/.test(c) },
  { titre: "E-mail et mobile", couvre: (c) => c === "email" || c === "mobilePhone" },
  { titre: "Adresse", couvre: (c) => c.startsWith("address.") },
  { titre: "Compte bancaire", couvre: (c) => /^(iban|bic|accountHolder)$/.test(c) },
];

/** Les champs qu'un administrateur ne corrige pas ici : le client s'en charge. */
export const corrigeable = (champ: string) => champ in CHAMPS;

const nomDuChamp = (c: string) =>
  c in CHAMPS ? CHAMPS[c as Champ].label.toLowerCase() : "lieu de naissance";
export const nomsDesChamps = (champs: string[]) => [...new Set(champs.map(nomDuChamp))].join(", ");
