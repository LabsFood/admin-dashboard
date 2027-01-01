## [1.10.0](https://github.com/LabsFood/admin-dashboard/compare/v1.9.0...v1.10.0) (2027-01-01)

### Features

* afficher l'heure d'arrivée des demandes et offres sur-mesure ([55201bc](https://github.com/LabsFood/admin-dashboard/commit/55201bc8ae5f501fdeff7a8a718756f40bba581c))
* allumer ou éteindre le parrainage, les codes promo et la vente de cartes cadeaux ([6b3d8d9](https://github.com/LabsFood/admin-dashboard/commit/6b3d8d98aed69c0c7858d167ddf437c17cbdc264))
* **urssaf:** say which bank detail is wrong before a registration ([70454a4](https://github.com/LabsFood/admin-dashboard/commit/70454a47b2af9ab3433b3e7790fce3f3edd146b7))

### Bug Fixes

* **deps:** corriger les vulnérabilités signalées par Dependabot ([aa28640](https://github.com/LabsFood/admin-dashboard/commit/aa28640bab4eaed8087f0f3c10b6efd1be57976a))

## [1.9.0](https://github.com/LabsFood/admin-dashboard/compare/v1.8.0...v1.9.0) (2026-12-28)

### Features

* **clients:** fiche client centralisée, préinscription client ou batch cooker, plus de changement de rôle ([86e4574](https://github.com/LabsFood/admin-dashboard/commit/86e45744b1f92ace934bd230d6c0a4e0b6ecd6fe))
* **codes:** page Codes et cartes, codes sur la fiche client ([#114](https://github.com/LabsFood/admin-dashboard/issues/114)) ([23740d3](https://github.com/LabsFood/admin-dashboard/commit/23740d3e822a27420ffacabb0c63b98f595d2426))
* **console:** cloche des urgences, recherche dans toute la base, erreurs en français ([721acc5](https://github.com/LabsFood/admin-dashboard/commit/721acc50bf55aeedfe46c929d180ffd6a0243a7d))
* **notifications:** notifications de l’équipe, sujet par sujet ([#115](https://github.com/LabsFood/admin-dashboard/issues/115)) ([c102763](https://github.com/LabsFood/admin-dashboard/commit/c1027635a8340d77f44be01e8f7a3e242fd66b10))
* page Protection, mode attaque et blocage d'un compte ([e0eef7f](https://github.com/LabsFood/admin-dashboard/commit/e0eef7f1d6e42aefdb72b86f32b7b4a1a6c50fb9))
* **paliers:** page Paliers et commissions, palier sur la fiche batch cooker ([#109](https://github.com/LabsFood/admin-dashboard/issues/109)) ([5c4aa95](https://github.com/LabsFood/admin-dashboard/commit/5c4aa9579817f1c57dfc836469afb122ca5055d2))
* **reservations:** sessions régulières dans la console ([eb9bde3](https://github.com/LabsFood/admin-dashboard/commit/eb9bde3bf70dad5e71e68f528bef2f28f70225c5))
* **transactions:** dire qui supporte une contestation perdue ([d0e5f62](https://github.com/LabsFood/admin-dashboard/commit/d0e5f627e6b6be328cea302acbe044bad048840a))
* **urssaf:** bouton d'action par client et correction du formulaire ([5fb0d37](https://github.com/LabsFood/admin-dashboard/commit/5fb0d37d46613bd6ceddeb073f425787bb46e4f5))

### Bug Fixes

* **console:** montants justes, raison d'une annulation sans frais, date passée ([#111](https://github.com/LabsFood/admin-dashboard/issues/111)) ([9a41e07](https://github.com/LabsFood/admin-dashboard/commit/9a41e07c323734d4701e4c10733fbf3f08a01683))
* **console:** remboursements à régulariser, encaissé réel et compteurs justes ([0b6fa1f](https://github.com/LabsFood/admin-dashboard/commit/0b6fa1f62d9d8b7ca336d24dfef1de5f8334ad02))
* **demandes:** chiffrer depuis le prix payé par le client ([27172c8](https://github.com/LabsFood/admin-dashboard/commit/27172c87c112c7d9bc04341672c62b38ec7e7953))
* revue complète, points 44, 50 et 60 ([d83f73b](https://github.com/LabsFood/admin-dashboard/commit/d83f73bf0f0a8d9fa363568ffed79c7e78231135))
* **security:** corriger les failles de Next.js et Node, protéger le relais PostHog ([#108](https://github.com/LabsFood/admin-dashboard/issues/108)) ([40a218d](https://github.com/LabsFood/admin-dashboard/commit/40a218df90d89a55cacaf14a0592522de8b50b01))

### Performance Improvements

* **catalogue:** liste des plats légère, recette lue à l'ouverture du plat ([406f82d](https://github.com/LabsFood/admin-dashboard/commit/406f82d27da4797e925bf081024793889c816d09))
* **console:** afficher le menu et le titre sans attendre la connexion ([da874ad](https://github.com/LabsFood/admin-dashboard/commit/da874ad4b4f45dabdab9a77d3d8519b1e34907dc))

## [1.8.0](https://github.com/LabsFood/admin-dashboard/compare/v1.7.0...v1.8.0) (2026-12-19)

### Features

* **urssaf:** bouton « Dossier » sur chaque client de la page URSSAF ([b39591d](https://github.com/LabsFood/admin-dashboard/commit/b39591dea8cf3891c028da0ff9b55e9392c770ba))

## [1.7.0](https://github.com/LabsFood/admin-dashboard/compare/v1.6.0...v1.7.0) (2026-12-19)

### Features

* **messagerie:** refonte de l'écran avec les composants UI Stacks ([#102](https://github.com/LabsFood/admin-dashboard/issues/102)) ([85c1357](https://github.com/LabsFood/admin-dashboard/commit/85c13575084ef3d1bca7c10cf969fe897c570136))
* **reservations:** « Modifier les plats » dans la fiche réservation ([#104](https://github.com/LabsFood/admin-dashboard/issues/104)) ([4f45b27](https://github.com/LabsFood/admin-dashboard/commit/4f45b27eb11f047e0e4ff241bbf154cdc3e40c45))
* **reservations:** annuler pour une partie, frais tardifs, reports sans limite pour l'équipe ([#105](https://github.com/LabsFood/admin-dashboard/issues/105)) ([fd72323](https://github.com/LabsFood/admin-dashboard/commit/fd72323c66d7ddb86ed022c52ec522fc32739a88))
* **urssaf:** page URSSAF de la console ([#103](https://github.com/LabsFood/admin-dashboard/issues/103)) ([32d0491](https://github.com/LabsFood/admin-dashboard/commit/32d04911678f8d063956bbf77724e5f4b7570641))

## [1.6.0](https://github.com/LabsFood/admin-dashboard/compare/v1.5.0...v1.6.0) (2026-12-15)

### Features

* **batchcookers:** candidatures en cours seulement, dernière connexion et filtre déroulant ([3f5a82e](https://github.com/LabsFood/admin-dashboard/commit/3f5a82eed7afb41596d45b3081b5d7d45a91884b))
* **messagerie:** les initiales et le nom ouvrent la fiche de la personne ([5370591](https://github.com/LabsFood/admin-dashboard/commit/537059189f54baf8e8364a1303aeaaeb5fca811b))

### Bug Fixes

* **clients:** comptes supprimés archivés, plus d'identifiants techniques à l'écran ([f1e9094](https://github.com/LabsFood/admin-dashboard/commit/f1e9094edeac88728e5549d7a06abd17a6f5a68a))
* **console:** Clerk à jour, attente du jeton bornée, trace Sentry du chargement trop long ([70ddb1e](https://github.com/LabsFood/admin-dashboard/commit/70ddb1e69ac0152f471257891e2656f6af032015))
* **console:** la clé publique Clerk passée au build ([904c123](https://github.com/LabsFood/admin-dashboard/commit/904c123e419e745a15f0255520a10f3ad2ee3b74))
* **console:** les mots trop longs ne font plus dézoomer la page sur iPhone ([cf09ddc](https://github.com/LabsFood/admin-dashboard/commit/cf09ddcb17d485cb1eeea878f0ad3017b9a3fbdd))
* **console:** moins de relectures de la messagerie et du rapprochement ([8990803](https://github.com/LabsFood/admin-dashboard/commit/89908037c3a0e02c97d12301bb688e11ab1e29c6))
* **console:** page 404 dans le cadre de la console ([#98](https://github.com/LabsFood/admin-dashboard/issues/98)) ([6ea2282](https://github.com/LabsFood/admin-dashboard/commit/6ea2282147e031458edcb12a1780a5dca9b98b32))
* **console:** plus de commentaires techniques à l'écran ([#96](https://github.com/LabsFood/admin-dashboard/issues/96)) ([4dbb8fc](https://github.com/LabsFood/admin-dashboard/commit/4dbb8fc4eb294fff621a908af2232acba5ce235a))
* **errors:** erreurs du navigateur vers Sentry seul ([#97](https://github.com/LabsFood/admin-dashboard/issues/97)) ([0353bcc](https://github.com/LabsFood/admin-dashboard/commit/0353bcc39718f229121300aa2cccab92867119b4))

## [1.5.0](https://github.com/LabsFood/admin-dashboard/compare/v1.4.0...v1.5.0) (2026-12-08)

### Features

* **argent:** les admins téléversent la facture de chaque séance, l'avance immédiate se corrige en bac à sable et en production ([#93](https://github.com/LabsFood/admin-dashboard/issues/93)) ([02ff3dd](https://github.com/LabsFood/admin-dashboard/commit/02ff3dd5cdfe7d2f0400eeb4ffa5d108644d1e18))
* **avis:** bascule Cartes / Liste sur la page des avis ([b176e05](https://github.com/LabsFood/admin-dashboard/commit/b176e054f0b2d3dae183bc9f748242bcc0a37b2d))
* **candidatures:** libellé « Statut SAP » avec info-bulle, coopérative affichée ([3dafbd7](https://github.com/LabsFood/admin-dashboard/commit/3dafbd7b2a60e9970bd9e36235b565bed95b0013))
* **clients:** la liste des clients classée par activité ([#89](https://github.com/LabsFood/admin-dashboard/issues/89)) ([eb26246](https://github.com/LabsFood/admin-dashboard/commit/eb262463e4304b2ea66a8c47ae3daaa159ff672b))
* **console:** demandes sur-mesure triées par étape, avec la prochaine action à droite ([#92](https://github.com/LabsFood/admin-dashboard/issues/92)) ([ca600c5](https://github.com/LabsFood/admin-dashboard/commit/ca600c549debb7636f2ea9f1e7d3a0caa554f5ee))
* **console:** menu latéral réorganisé, « Signalements » en tête ([fd83dc0](https://github.com/LabsFood/admin-dashboard/commit/fd83dc0f3d65d8adc4b8f28c773ed85abbffecca))
* **console:** retours du client du 03/12 ([#86](https://github.com/LabsFood/admin-dashboard/issues/86)) ([d1159d4](https://github.com/LabsFood/admin-dashboard/commit/d1159d495fa3831e15445e570753e3cb10e5ea2e))
* **console:** signalements à trancher, dossier de candidature en cartes ([#90](https://github.com/LabsFood/admin-dashboard/issues/90)) ([f0f7d55](https://github.com/LabsFood/admin-dashboard/commit/f0f7d5539df418fa5e28f1a1066e6a1aeac5f799))
* **courses:** retours utilisateurs du 06/12 ([#88](https://github.com/LabsFood/admin-dashboard/issues/88)) ([ef25460](https://github.com/LabsFood/admin-dashboard/commit/ef2546028ef68cd9fa4037590b910734e0edc9a6))
* **reservations:** filtres statut de la prestation et état de la demande, recherche sur toute la base ([b23b69e](https://github.com/LabsFood/admin-dashboard/commit/b23b69e1ea67b870742e76b64da0b2bdcb43010c))
* **reservations:** pagination à la hauteur de l'écran, sans défilement ([dce0c25](https://github.com/LabsFood/admin-dashboard/commit/dce0c2569e3b6c03c1fb689b9408ec97b79385d4))
* **versements:** vérifier et lire le RIB du batch cooker ([#85](https://github.com/LabsFood/admin-dashboard/issues/85)) ([9995f26](https://github.com/LabsFood/admin-dashboard/commit/9995f26cdba6f65bbf1fc5b64f1c93d1dd47c6f3))

### Bug Fixes

* **paiement:** libellé « Carte bancaire à enregistrer » ([0ac7dd3](https://github.com/LabsFood/admin-dashboard/commit/0ac7dd355fe65a519bd12816c49733c3812c4f77))

## [1.4.0](https://github.com/LabsFood/admin-dashboard/compare/v1.3.0...v1.4.0) (2026-12-02)

### Features

* **artemis:** l'IA s'appelle Artemis dans la console, statut liste finale ([#82](https://github.com/LabsFood/admin-dashboard/issues/82)) ([9b0b68b](https://github.com/LabsFood/admin-dashboard/commit/9b0b68b31ce410a8b0a7d107356d3eaac9d7faf3))
* **avis:** modération des avis clients sur l'API ([#80](https://github.com/LabsFood/admin-dashboard/issues/80)) ([23662d5](https://github.com/LabsFood/admin-dashboard/commit/23662d53284f7d80c477ea387e9ebf48fc7aedb7))
* **candidatures:** déclaration NOVA à son nom pour tous, plus de voie coopérative ([#78](https://github.com/LabsFood/admin-dashboard/issues/78)) ([976ab4e](https://github.com/LabsFood/admin-dashboard/commit/976ab4ec19b97d5f2d3dcb56b06800a92620bd27)), closes [LF-BackEnd#130](https://github.com/LabsFood/LF-BackEnd/issues/130)
* **catalogue:** importer une recette avec l'IA à la création d'un plat ([#67](https://github.com/LabsFood/admin-dashboard/issues/67)) ([1f4f23f](https://github.com/LabsFood/admin-dashboard/commit/1f4f23f5602316a359503c7b98f7a7c16db9029e))
* **catalogue:** proposer un plat ou un menu Lab's Food à un batch cooker ([30a8008](https://github.com/LabsFood/admin-dashboard/commit/30a80086cf25fe67269a77a4897b245194e91d67))
* **catalogue:** relier le pays d'origine et la région culinaire ([#68](https://github.com/LabsFood/admin-dashboard/issues/68)) ([809b14b](https://github.com/LabsFood/admin-dashboard/commit/809b14b191e6a4c7ab87213a45cd28f36fb61d3f))
* **catalogue:** une recherche dans la bibliothèque de plats ([#75](https://github.com/LabsFood/admin-dashboard/issues/75)) ([3259618](https://github.com/LabsFood/admin-dashboard/commit/32596183fbbe936f8d79738736fb339884de0adc))
* **console:** page Budget IA ([#66](https://github.com/LabsFood/admin-dashboard/issues/66)) ([556664a](https://github.com/LabsFood/admin-dashboard/commit/556664adb31a860010a1252a57844968928d8d87))
* **ingredients:** compléter les fiches et créer la file à relier avec l'IA ([347b65f](https://github.com/LabsFood/admin-dashboard/commit/347b65f0a497ae95a0ee96f6af875d02b807e126))
* **plats:** « Prête » mis à jour pendant la saisie, congélation à 3 mois par défaut ([2c0ac75](https://github.com/LabsFood/admin-dashboard/commit/2c0ac75712ff3cef885d8a225770d2ded7766414))
* **plats:** créer en brouillon plusieurs recettes d'un même import ([#70](https://github.com/LabsFood/admin-dashboard/issues/70)) ([28356b2](https://github.com/LabsFood/admin-dashboard/commit/28356b20e6f4d161f10905f379ac064baaa55611))
* **plats:** import IA dans une fenêtre avec le fil d'activité ([#69](https://github.com/LabsFood/admin-dashboard/issues/69)) ([b6772d1](https://github.com/LabsFood/admin-dashboard/commit/b6772d16df99bd183bbb1a55cf2fd871cc60dc73))
* **plats:** sections de la fiche recette en accordéon, avec résumé et alertes une fois repliées ([9698e70](https://github.com/LabsFood/admin-dashboard/commit/9698e7039c8ab71aa46019b7b553227e555b4d6b))
* **reservations:** « Réalisée », suppléments et allergènes acceptés ([ccd13f7](https://github.com/LabsFood/admin-dashboard/commit/ccd13f715bf4999dd470a30c76e989ab3372c838))
* **transactions:** versements aux batch cookers au prix net ([#74](https://github.com/LabsFood/admin-dashboard/issues/74)) ([4b56d97](https://github.com/LabsFood/admin-dashboard/commit/4b56d972f8e7cde16f0be93088cb783bbf7482bc))

### Bug Fixes

* **budget-ia:** les onglets de « Qui consomme le plus » ne bloquent plus la page ([29dd9c2](https://github.com/LabsFood/admin-dashboard/commit/29dd9c2910863dd8b67dfd2fc37e3c4205a49148))
* **candidatures:** l'aperçu d'une pièce se ferme à nouveau ([082c2ee](https://github.com/LabsFood/admin-dashboard/commit/082c2eeb7571a5f52c5ff3bba67992ec83a33448))
* **courses:** panneau courses du mandat de débours ([#81](https://github.com/LabsFood/admin-dashboard/issues/81)) ([e7a9998](https://github.com/LabsFood/admin-dashboard/commit/e7a99983b0e3f80857eb8ab49feb23ad6a12ef5d))
* **plats:** reprendre le réchauffage complet d'un import IA ([0bfab9a](https://github.com/LabsFood/admin-dashboard/commit/0bfab9a63a4a0503452928d334d195e21aef9ff9))
* **transactions:** avance immédiate et attestations sous le SAP de Lab's Food ([#77](https://github.com/LabsFood/admin-dashboard/issues/77)) ([ff38757](https://github.com/LabsFood/admin-dashboard/commit/ff38757384b4146eb0588e0dfefbabe528b1ee5c)), closes [LF-BackEnd#130](https://github.com/LabsFood/LF-BackEnd/issues/130)

## [1.3.0](https://github.com/LabsFood/admin-dashboard/compare/v1.2.0...v1.3.0) (2026-11-20)

### Features

* **argent:** avance immédiate par Unipros et prélèvement manuel des commissions ([#57](https://github.com/LabsFood/admin-dashboard/issues/57)) ([7612639](https://github.com/LabsFood/admin-dashboard/commit/7612639df26b995956098dad14a9df481aadd082)), closes [LF-BackEnd#92](https://github.com/LabsFood/LF-BackEnd/issues/92)
* **batchcookers:** modifier les zones depuis la fiche d'un batch cooker avec candidature ([1f49865](https://github.com/LabsFood/admin-dashboard/commit/1f4986537708c40646acde297910c9453a738203))
* **candidatures:** ouvrir une candidature pour un batch cooker ([8cf0e90](https://github.com/LabsFood/admin-dashboard/commit/8cf0e902b444020028b280fd30693ee849fc485c))
* **demandes:** show the dishes of a custom request's offer ([#58](https://github.com/LabsFood/admin-dashboard/issues/58)) ([d63f860](https://github.com/LabsFood/admin-dashboard/commit/d63f8606ab6886d84f932c5de0850cef9c9aee9a))
* **legal:** CGV V1 blocks in the console (withdrawal, contract, chef identity) ([f0914a6](https://github.com/LabsFood/admin-dashboard/commit/f0914a6867312a42c7f4f57b0457c9bec4d82f30))
* **photos:** resize and convert photos to WebP before upload ([9a40a02](https://github.com/LabsFood/admin-dashboard/commit/9a40a0202ca28f6f29a600a99e723e070bb45b65))
* **recettes:** groceries step and list reminders on a booking ([#53](https://github.com/LabsFood/admin-dashboard/issues/53)) ([861a1a4](https://github.com/LabsFood/admin-dashboard/commit/861a1a4ba2e1a7c843d8a78e4c95bb44d0b8d8d5))
* **recettes:** lot 6 groundwork — grocery amounts setting and « Forfait courses » ([#54](https://github.com/LabsFood/admin-dashboard/issues/54)) ([d473b57](https://github.com/LabsFood/admin-dashboard/commit/d473b5792d7a04a035a0f58d5e37a06acd25c2e4))
* **recettes:** lot 6, the groceries in the console ([#61](https://github.com/LabsFood/admin-dashboard/issues/61)) ([98c0bbd](https://github.com/LabsFood/admin-dashboard/commit/98c0bbd887ef611e32a1b9249503e80cacc7c61c))
* **recettes:** recipe foundation V4 (lot 2b) and frozen menu (lot 3) ([#52](https://github.com/LabsFood/admin-dashboard/issues/52)) ([1d11577](https://github.com/LabsFood/admin-dashboard/commit/1d11577aa84b1efa29ecd1b7e7ad5ba8a5ca7ff0))
* **reservations:** show the CGV V1 booking request — method, card, chef answer, charge date ([#63](https://github.com/LabsFood/admin-dashboard/issues/63)) ([08813f1](https://github.com/LabsFood/admin-dashboard/commit/08813f15bee051bb8d82e96b58be6d14625a82ee))
* **ui:** squelettes de chargement, guidelines UI/UX et passe anti-slop sur la console ([#56](https://github.com/LabsFood/admin-dashboard/issues/56)) ([4452b12](https://github.com/LabsFood/admin-dashboard/commit/4452b128c606bb028fc43b281e8b60949be0c57a)), closes [#5F6B7A](https://github.com/LabsFood/admin-dashboard/issues/5F6B7A)
* **zones:** villes précises dans l'éditeur de zones, et leurs noms sur la fiche ([10eb284](https://github.com/LabsFood/admin-dashboard/commit/10eb284069529c0368ca349dac29d80eb2f3985f))

### Bug Fixes

* **clients:** la carte d'un compte sans profil reprend le squelette d'une fiche client ([8eeffcf](https://github.com/LabsFood/admin-dashboard/commit/8eeffcfbe71348c093c94a5c1030b21aa10b6bbe))
* **clients:** un compte sans profil se supprime depuis la liste ([911206a](https://github.com/LabsFood/admin-dashboard/commit/911206a3e64578a5fd32a6b87c0f734c4caa5dba))
* **posthog:** relay /ingest assets through eu.i.posthog.com ([2164b82](https://github.com/LabsFood/admin-dashboard/commit/2164b82b044dc564c7cf390a227e83bbe275c40a))
* **recettes:** « facultatif » badge on optional shopping lines ([#60](https://github.com/LabsFood/admin-dashboard/issues/60)) ([889c94c](https://github.com/LabsFood/admin-dashboard/commit/889c94cc13d476f2d910eb46a5b63486bf6b983f))
* **recettes:** courses panel shows cent amounts in euros ([1979a7f](https://github.com/LabsFood/admin-dashboard/commit/1979a7fea620e8ff6d33b4729dfee35d738c12b7))
* **sentry:** ignore malformed router state header errors from scanners ([6485474](https://github.com/LabsFood/admin-dashboard/commit/6485474635c8d1822b32b300620f5bb4dab19cf8))
* update references from Unipros to cooperative in various components ([04980db](https://github.com/LabsFood/admin-dashboard/commit/04980db161042c8fe99d335e2fd154e33696b579))

## [1.2.0](https://github.com/LabsFood/admin-dashboard/compare/v1.1.0...v1.2.0) (2026-11-10)

### Features

* add readiness checks and reheat modes management ([160ef6f](https://github.com/LabsFood/admin-dashboard/commit/160ef6f12627b6f05f604445af0570c1ca73bc48))
* **batchcookers:** set a batch cooker's tier from their page ([3e9937b](https://github.com/LabsFood/admin-dashboard/commit/3e9937bbd9ac36cde360634246e1289cd9388cae))
* **batchcookers:** set a batch cooker's tier from their page ([45900d1](https://github.com/LabsFood/admin-dashboard/commit/45900d128a49404fdcc32a39c397964086e01c2b))
* **clients:** read a client's allergies on their page only ([fcc39f2](https://github.com/LabsFood/admin-dashboard/commit/fcc39f27cbcf00d3d7dd0fde7a0889257819e0d2))
* **clients:** read a client's allergies on their page only ([51f704a](https://github.com/LabsFood/admin-dashboard/commit/51f704a5c97f9a0ef9acfdd2612007ae1ac1ab1d))
* **observability:** report console errors to Sentry ([#45](https://github.com/LabsFood/admin-dashboard/issues/45)) ([cbedb35](https://github.com/LabsFood/admin-dashboard/commit/cbedb35abe27568fb19b0de9ecbbf162385e6385))
* paliers et rappel de saison des ingrédients (BLK-26, BLK-33) ([#48](https://github.com/LabsFood/admin-dashboard/issues/48)) ([709e419](https://github.com/LabsFood/admin-dashboard/commit/709e419284cae18875a702d14fe2a83eae7f39b7))
* **parametres:** edit the names of the four chef tiers ([6deb778](https://github.com/LabsFood/admin-dashboard/commit/6deb778c41593f2c5bcd24a8f446030bd1195fd7))
* **parametres:** edit the names of the four chef tiers ([617a8ae](https://github.com/LabsFood/admin-dashboard/commit/617a8ae6569a6a7712a39517ecdde57b00c31767))
* **reservations:** flag a dish to replace after a client's new allergy ([0c0c760](https://github.com/LabsFood/admin-dashboard/commit/0c0c760908c32bd77d78ddf68cfb7aaa7d4deb74))
* **reservations:** flag a dish to replace after a client's new allergy ([fda9200](https://github.com/LabsFood/admin-dashboard/commit/fda9200bfdaba66d04eb978658cab745c608ae64))
* **reservations:** show the client's answer to the shopping list ([a18630c](https://github.com/LabsFood/admin-dashboard/commit/a18630c25dc04e8173d60c42f1a34ab14e282321))
* **reservations:** show the client's answer to the shopping list ([76fa645](https://github.com/LabsFood/admin-dashboard/commit/76fa64559fbcde3ee70dd136aa98716ee1854856))
* **transactions:** catch up the invoices of past card payments ([#42](https://github.com/LabsFood/admin-dashboard/issues/42)) ([9a4077f](https://github.com/LabsFood/admin-dashboard/commit/9a4077f28dc16b04abf9ccd741a2c2cb5e81008b))
* **ui:** add hints that stay until they are clicked ([6dbac8b](https://github.com/LabsFood/admin-dashboard/commit/6dbac8b801abf07eede486080c756bb5a3f40d6b))
* **ui:** add hints that stay until they are clicked ([10ef31b](https://github.com/LabsFood/admin-dashboard/commit/10ef31b51921b45b20b6267c82cfd69678e893d8))
* **ui:** add the explanation popover ([75d7ffc](https://github.com/LabsFood/admin-dashboard/commit/75d7ffc6245ed30cc3a4f1af3c6a6a2b8ede73b8))
* **ui:** add the explanation popover ([8ead8c7](https://github.com/LabsFood/admin-dashboard/commit/8ead8c71201d1393976073bbdaee78e739532a06))
* **ui:** motion polish on buttons, the popover and page entrances ([#44](https://github.com/LabsFood/admin-dashboard/issues/44)) ([d4ad2c8](https://github.com/LabsFood/admin-dashboard/commit/d4ad2c826da64650b1b52cc21ae9a5ca74e8c476))
* update cooperative references to include "SAP" for clarity ([cc8bbe3](https://github.com/LabsFood/admin-dashboard/commit/cc8bbe3e9c86ec19e5da8a0b0a57262cd7f05fa9))
* **users:** implement user management with updated API integration and remove recent users memoization ([d7e8ccd](https://github.com/LabsFood/admin-dashboard/commit/d7e8ccd09d9f3062594bb80e9b4bd5ba180705f1))

### Bug Fixes

* **analytics:** pass the PostHog token to the build, no replay, masked text ([#46](https://github.com/LabsFood/admin-dashboard/issues/46)) ([1a84beb](https://github.com/LabsFood/admin-dashboard/commit/1a84bebcd638834a88f8456c447d3edfd5f132a8))
* **auth:** une clé fixe pour les Server Actions (ADMIN-DASHBOARD-1) ([fcf551a](https://github.com/LabsFood/admin-dashboard/commit/fcf551a39d5408619258a5fe1748c33f2e799565))
* **palette:** ignorer les keydown sans touche ([d1a48c5](https://github.com/LabsFood/admin-dashboard/commit/d1a48c5dc641902f3f52593b1faa96891f97f028))

## [1.1.0](https://github.com/LabsFood/admin-dashboard/compare/v1.0.0...v1.1.0) (2026-11-01)

### Features

* **nav:** retire the Kossam orders page from the console ([5124579](https://github.com/LabsFood/admin-dashboard/commit/5124579560b641759310c9cebff4d501ad20eaa8))

## 1.0.0 (2026-10-31)

### Features

* add admin dashboard modules for client management, user role assignment, and authentication handling ([13fea41](https://github.com/LabsFood/admin-dashboard/commit/13fea41a04bf0bc5c81cbf7e7953b187a04994c5))
* add custom login page with animated UI and configure husky pre-push hook for build validation ([7d5154d](https://github.com/LabsFood/admin-dashboard/commit/7d5154de237a27795c20a0396983ffb8fbb76dee))
* **admin:** candidatures on the real API, dynamic tables, sharper console ([b839bb9](https://github.com/LabsFood/admin-dashboard/commit/b839bb99d6ddd28861a95cb43ad84c40a5315a71))
* **admin:** deciding on a candidature, document by document ([f23f7b5](https://github.com/LabsFood/admin-dashboard/commit/f23f7b5e0d5d107c96295796beed3ba454fcfe9e))
* **admin:** the candidature dossier reads, and documents open in place ([37a0374](https://github.com/LabsFood/admin-dashboard/commit/37a03748f000aa94853864d11921750da99682e7))
* **avatar:** la photo de profil dans la console ([22534a2](https://github.com/LabsFood/admin-dashboard/commit/22534a292666c797eee2a15d4e4d42aabbd33906))
* **batch cookers:** le réseau sort des maquettes, et la modale se ferme ([09a1ad2](https://github.com/LabsFood/admin-dashboard/commit/09a1ad27ec2d04d9ac3da1120ce4f44ef778e653))
* **batch cookers:** renvoyer le lien de connexion, et noter les statuts SAP ([c78e5fb](https://github.com/LabsFood/admin-dashboard/commit/c78e5fb8410110bdd4361542825f015291cfdd8a))
* **batchcookers:** align admin review with the new application form ([e116c85](https://github.com/LabsFood/admin-dashboard/commit/e116c85182fbfdd9ff014937a5b37240955784a7))
* **batchcookers:** la liste vient enfin de l'API (LF-0164) ([2a90542](https://github.com/LabsFood/admin-dashboard/commit/2a90542c5978b260dcfe777d590555f1a585e65b))
* **batchcookers:** modifier les zones, avec la perte nommée ([61193ab](https://github.com/LabsFood/admin-dashboard/commit/61193ab9c32a4238e9fd85c684defbc1ab1e6850))
* **batchcookers:** three professional statuses, as on the application form ([07bf0f7](https://github.com/LabsFood/admin-dashboard/commit/07bf0f7c0e4baf279e700b8deb2b25f79427217d))
* **candidatures:** le second geste, mettre la vitrine en ligne ([158351d](https://github.com/LabsFood/admin-dashboard/commit/158351da868d7c158c14dd56971d61b30e970480))
* **catalogue:** la photo d'un plat maison s'envoie enfin ([55c099e](https://github.com/LabsFood/admin-dashboard/commit/55c099e516451a47171cd8c94352d81cefe53edb))
* **catalogue:** le catalogue et la modération sur la vraie API ([5d54aa2](https://github.com/LabsFood/admin-dashboard/commit/5d54aa21b14363e67a9775365df61c41eb640359))
* **catalogue:** le formulaire de plat écrit enfin tout ce que l'API attend ([3425c48](https://github.com/LabsFood/admin-dashboard/commit/3425c48d2c885b2bd3971062ca7957e1561f2869))
* **client:** implement preferences editor for culinary profile updates ([c6135dc](https://github.com/LabsFood/admin-dashboard/commit/c6135dc9be66f9fc6a7a9183f3a81801d1808151))
* **comptes:** supprimer un compte depuis la console, avec ses conséquences dites avant ([5424657](https://github.com/LabsFood/admin-dashboard/commit/54246571068baab19114053adc2c8d55fad444d9))
* configure build-time environment variables in Dockerfile and implement API client utility ([32829d7](https://github.com/LabsFood/admin-dashboard/commit/32829d78ac2e033e5881442ceafcf8f7ce80c424))
* **console:** vue d'ensemble, demandes et formules quittent les maquettes ([4c0ed50](https://github.com/LabsFood/admin-dashboard/commit/4c0ed509fb44bccc5ebe62b2340bb624a60fcdb8))
* **contact:** la boîte de contact lit et répond pour de vrai ([735dda4](https://github.com/LabsFood/admin-dashboard/commit/735dda4cbd99b0eb36179578c369d1b4125e2622))
* **demandes, modération, réservations:** la réponse du backend du 17/10 ([0948d80](https://github.com/LabsFood/admin-dashboard/commit/0948d80ed8e45e7868ad86d00c063603d321e576))
* **demandes:** offres sur-mesure, réattribution et commission (BLK-10) ([01cd4c3](https://github.com/LabsFood/admin-dashboard/commit/01cd4c3f7519fcf3ceb7a2a2cbaef5e9391fa2ad))
* **documents:** add sepa-mandate type for API documents and update decision logic ([589b2e6](https://github.com/LabsFood/admin-dashboard/commit/589b2e63083c73020217a6b4600ea04f59c863ff))
* **fiches:** montrer la photo de profil, et pouvoir la retirer ([938eff1](https://github.com/LabsFood/admin-dashboard/commit/938eff1cde012ae395fbc716b9a16b2d526d3864))
* **formules:** add batch cookers' formulas and related API integration ([6428d18](https://github.com/LabsFood/admin-dashboard/commit/6428d182cb29ea3cea41de205e15d60494512ef2))
* implement admin dashboard features for user provisioning, role management, and client profile viewing ([8c63b8d](https://github.com/LabsFood/admin-dashboard/commit/8c63b8da3f8225febe307e48f138757d9f206110))
* implement admin dashboard menus and recipes management with drawer-based editing components ([8beddaa](https://github.com/LabsFood/admin-dashboard/commit/8beddaaa055c2ab351b3cbf1409a28d8a0afe3e9))
* implement API integration layer, React Query providers, and admin authentication guard. ([01c9780](https://github.com/LabsFood/admin-dashboard/commit/01c9780765974c56d7e381620e53677a3c94f2b9))
* implement secure admin authentication flow with Clerk and route protection ([89fe631](https://github.com/LabsFood/admin-dashboard/commit/89fe6313eb1083e65435be80d236e07135e9f725))
* implement transaction dashboard and integrate TanStack Query with devtools ([b87fc00](https://github.com/LabsFood/admin-dashboard/commit/b87fc009df56c750fbd64ea4b1a84abaf7b72911))
* integrate Clerk authentication with custom branding and login page layout ([83594b0](https://github.com/LabsFood/admin-dashboard/commit/83594b0e8109aa6defcc3c65cad44d50dda8ca18))
* **menus, modération:** une semaine se corrige enfin, et les photos reviennent ([14cb051](https://github.com/LabsFood/admin-dashboard/commit/14cb051469904e4fe40787bf0a0394b18ed8c845))
* **messagerie:** l'équipe peut écrire la première ([fee7bd6](https://github.com/LabsFood/admin-dashboard/commit/fee7bd6cebe294c4664e213fc499c281c0d0884a))
* **messagerie:** la console lit et répond pour de vrai ([442503a](https://github.com/LabsFood/admin-dashboard/commit/442503af56254c9f064bc0acd7a2fbf6c62ea6de))
* **messagerie:** les images s'affichent dans le fil, avec un aperçu ([3023ce0](https://github.com/LabsFood/admin-dashboard/commit/3023ce0eefa0883ff4ac6cadc7da2d18a748ca95))
* **moderation:** enhance moderation drawer with additional review fields and allergen display logic ([b26a55d](https://github.com/LabsFood/admin-dashboard/commit/b26a55da64bbbc0ee34127bdffa5c15cb6e42c0c))
* **moderation:** update review logic to handle modified or republished items ([5477b46](https://github.com/LabsFood/admin-dashboard/commit/5477b46421a20971772de50635ee59ff99c08be2))
* **réservations:** /admin/bookings, paginée, filtrée, et fermée aux non-admins ([22fd458](https://github.com/LabsFood/admin-dashboard/commit/22fd458b4830c2bff6530fc6d2e58e91505ca235))
* **réservations:** la console lit les vraies réservations ([711fb14](https://github.com/LabsFood/admin-dashboard/commit/711fb14d6ef41b7dd3c4a3e0e25995fc45fda58d))
* **réservations:** les suppléments se règlent depuis la console ([5fbffe4](https://github.com/LabsFood/admin-dashboard/commit/5fbffe445a440ed942b4ac4e8581363c82b40601))
* scaffold core admin dashboard structure, authentication provider, and mock data infrastructure ([b4617ec](https://github.com/LabsFood/admin-dashboard/commit/b4617ec037b02bdcf5c8a5c2509f7d4a35630b71))
* **topbar:** la recherche cherche, la cloche compte ([f4c07b8](https://github.com/LabsFood/admin-dashboard/commit/f4c07b804c9771b264609aff5d6e1ca918e86a82))
* **transactions:** le module argent, sur les douze routes qui attendaient ([c3693c0](https://github.com/LabsFood/admin-dashboard/commit/c3693c0835caa10210044791557594b0a77e8125))

### Bug Fixes

* **admin:** an explicit button to open a candidature ([99282dc](https://github.com/LabsFood/admin-dashboard/commit/99282dc6a363d6bc8fd1b70743e320611c8a0a47))
* **batchcookers:** les statuts SAP avec les valeurs que l'API accepte ([67784a9](https://github.com/LabsFood/admin-dashboard/commit/67784a9f2e75d5b723e58e0749b6b97b7eec2d4f))
* **clients:** une ligne de la liste est un compte ET son profil ([fca2909](https://github.com/LabsFood/admin-dashboard/commit/fca290984891e83c57a729fc4d31d08c5324a0a2))
* **console:** « Se reconnecter » marche même quand Clerk est bloqué ([6ed9cc3](https://github.com/LabsFood/admin-dashboard/commit/6ed9cc32684449de6953ce81bc7dd486cf21b311))
* **console:** se tromper de porte ne doit pas coûter ses clés ([b8e04a0](https://github.com/LabsFood/admin-dashboard/commit/b8e04a0d0f5266c492cd208ea7a1d6034b2bce6a))
* **demandes:** le net d'une offre est borné avant l'envoi ([7609a4b](https://github.com/LabsFood/admin-dashboard/commit/7609a4be0da88298cfe271d8f6d13a38d2f5d8e1))
* **modération:** le dernier message d'erreur brut passe par adminErrorMessage ([5c83b20](https://github.com/LabsFood/admin-dashboard/commit/5c83b207fc3fd312c333646a25542284c735b030))
* regenerate package-lock.json to include husky/lint-staged ([e4316d1](https://github.com/LabsFood/admin-dashboard/commit/e4316d1916d90b33b751cfe92d4f0fa905f8d9a4))
* **session:** un écran de chargement qui ne ment plus ([73281c7](https://github.com/LabsFood/admin-dashboard/commit/73281c729968b3e00ec9788c1e9d7b747c52bfcf))
