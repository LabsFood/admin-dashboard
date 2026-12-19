# UI Stacks dans la console

Composants **gratuits** d'[UI Stacks](https://uistacks.dev) (licence MIT, registre
shadcn `@uistacks`), copiés ici et mis à la charte de la console. Jamais le registre Pro.

Ce qui change par rapport à l'original, et pourquoi :

- **Couleurs et polices** : leurs jetons (`--fg`, `--select`, `--surface`…) sont posés
  sur la palette de la console à la fin de `app/globals.css`. Pas de mode sombre.
- **Rayons** : 6 px (`rounded-md`) au lieu de 8 à 16 px, et plus de pilules pour les
  boutons, champs et bandeaux. Les avatars, points, compteurs et les onglets en pilule
  (`Tabs variant="pill"`, choix de MajorD du 15/12) gardent leur forme ronde.
- **Avatars** (`avatar.tsx`, `avatar-stack.tsx`) : deux initiales et la couleur du rôle
  (`tone`: marine pour un client, terra pour un batch cooker) au lieu d'une teinte
  tirée du nom.
- **Badge** : ton `info` et variante `status` (texte coloré, point, capitales, sans
  fond), le statut de la console.
- **Button** : graisse 600 comme `.btn` ; le principal est terra foncé (`--grad-primary`).

Le dossier s'appelle `uistacks/` et non `ui/` : `badge.tsx` et `ui/Badge.tsx` ne
différeraient que par la casse, ce qui casse sous Windows.
