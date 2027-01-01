/**
 * Écrit `lib/api/schema.gen.ts` : les types de l'API, lus dans son contrat OpenAPI.
 *
 *   npm run types:api                      # le contrat de l'API de develop
 *   npm run types:api -- ../fichier.json   # un contrat local (LF-BackEnd : npm run openapi:export)
 *
 * On ne garde que ce que la console appelle : les routes d'administration et celles
 * qu'elle partage avec le site, corps envoyés et réponses réussies, sans les textes.
 */
import { readFile, writeFile } from "node:fs/promises";
import openapiTS, { astToString } from "openapi-typescript";

const SOURCE = process.argv[2] ?? "https://lf-api-develop.up.railway.app/openapi.json";
const CIBLE = new URL("../lib/api/schema.gen.ts", import.meta.url);
const UTILES = /^\/(admin|me$|chef-missions|referentials|bookings|pricing-rules|service-offers)/;

const lire = async () => {
  if (!SOURCE.startsWith("http")) return JSON.parse(await readFile(SOURCE, "utf8"));
  const reponse = await fetch(SOURCE);
  if (!reponse.ok) throw new Error(`${SOURCE} : HTTP ${reponse.status}`);
  return reponse.json();
};

/** Les textes et les exemples ne font pas un type. `properties` garde ses clés, quelles qu'elles soient. */
function alleger(noeud, sousProperties = false) {
  if (Array.isArray(noeud)) return noeud.map((n) => alleger(n));
  if (!noeud || typeof noeud !== "object") return noeud;
  // « objet » sans champs : l'API n'a pas dit le type (souvent un texte ou `null`).
  const decrit = ["properties", "additionalProperties", "allOf", "oneOf", "anyOf"].some((c) => c in noeud);
  if (!sousProperties && noeud.type === "object" && !decrit) return {};
  return Object.fromEntries(
    Object.entries(noeud)
      .filter(([cle]) => sousProperties || !["description", "example", "examples", "default", "title"].includes(cle))
      .map(([cle, valeur]) => [cle, alleger(valeur, !sousProperties && cle === "properties")]),
  );
}

const objet = (properties) => ({ type: "object", required: Object.keys(properties), properties });
const contenu = (o) => o?.content?.["application/json"]?.schema;

/* Une entrée par appel, « GET /admin/chefs » : ce qu'on envoie, ce qu'on reçoit. */
const contrat = await lire();
const routes = {};
for (const [route, methodes] of Object.entries(contrat.paths).sort(([a], [b]) => a.localeCompare(b))) {
  if (!UTILES.test(route)) continue;
  for (const [methode, o] of Object.entries(methodes)) {
    const corps = contenu(o.requestBody);
    const reponse = contenu(Object.entries(o.responses).find(([code]) => code.startsWith("2"))?.[1]);
    if (!corps && !reponse) continue;
    routes[`${methode.toUpperCase()} ${route}`] = objet({
      ...(corps && { corps: alleger(corps) }),
      ...(reponse && { reponse: alleger(reponse) }),
    });
  }
}

/** Seulement les schémas atteints depuis ces routes. */
const schemas = {};
const visiter = (noeud) => {
  for (const [, nom] of JSON.stringify(noeud).matchAll(/"#\/components\/schemas\/([^"]+)"/g)) {
    if (nom in schemas) continue;
    schemas[nom] = alleger(contrat.components.schemas[nom]);
    visiter(schemas[nom]);
  }
};
visiter(routes);

const ast = await openapiTS(
  {
    openapi: contrat.openapi,
    info: { title: "Lab's Food", version: "0" },
    paths: {},
    components: { schemas: { ...schemas, Routes: objet(routes) } },
  },
  { alphabetize: true, defaultNonNullable: false },
);
const code = astToString(ast);
const debut = code.indexOf("export interface components");
const fin = code.indexOf("export type $defs");
await writeFile(
  CIBLE,
  `/* Écrit par \`npm run types:api\` depuis le contrat de l'API. Ne pas modifier à la main. */\n\n${code
    .slice(debut, fin)
    .replace(/^    (responses|parameters|requestBodies|headers|pathItems): never;\n/gm, "")}
export type Schemas = components["schemas"];

/** Ce qu'on envoie : \`Corps<"PATCH /admin/quotes/{id}">\`. */
export type Corps<R extends keyof Schemas["Routes"]> = Schemas["Routes"][R] extends { corps: infer C }
  ? C
  : never;

/** Ce qu'on reçoit : \`Reponse<"GET /admin/chefs/{id}">\`. */
export type Reponse<R extends keyof Schemas["Routes"]> = Schemas["Routes"][R] extends { reponse: infer C }
  ? C
  : never;
`,
);
console.log(`${Object.keys(routes).length} appels, ${Object.keys(schemas).length} schémas`);
