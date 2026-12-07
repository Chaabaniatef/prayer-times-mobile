# Identité visuelle — أوقات الصلاة : « Le ciel de Tunisie »

> Version 3, 7 décembre 2026, choisie par ATef parmi trois directions modernes.
> Les versions précédentes (porte de Sidi Bou Saïd) sont abandonnées : jugées trop classiques.
> Maquettes : [maquettes/maquettes.html](maquettes/maquettes.html) et `maquettes/maquettes.png`. Logo : `assets/brand/`.

## Idée

**L'écran prend la couleur réelle du ciel au moment où on l'ouvre.** Rose violacé à l'aube, bleu de Djerba à midi, doré l'après‑midi, orangé au coucher, indigo le soir, nuit profonde après minuit. On sait où on en est dans la journée avant même de lire une heure. C'est le seul élément fort de l'interface : tout le reste est discret (texte blanc, verre dépoli, une seule police).

La Tunisie est dans la lumière (le bleu de la mer à midi, le sable et l'abricot du Sud à l'horizon), pas dans des symboles : ni drapeau, ni motifs traditionnels.

## Les sept ciels

Dégradés verticaux, du haut de l'écran vers l'horizon. Code : `src/theme/sky.ts`.

| Période | De … à … | Couleurs (haut → horizon) | Bandeau des horaires |
|---|---|---|---|
| Nuit | Minuit (milieu de la nuit) → Fajr | `#060A22` `#111A45` `#26336F` | sombre |
| Aube | Fajr → lever du soleil | `#201A55` `#4B3A86` `#B4708F` `#EFA48A` | sombre |
| Matin | Lever → Dohr | `#1B66B3` `#3D8ED2` `#9FD3F2` `#D9EFF8` | clair |
| Midi | Dohr → Asr | `#0E5DB0` `#2E8FD6` `#8FD3F0` `#F3E2C0` | clair |
| Après‑midi | Asr → Maghreb | `#1E5A93` `#3C7FB4` `#E9B872` `#E79A55` | clair |
| Coucher | Maghreb → Icha | `#24184F` `#6E3470` `#E0675A` `#F6AE63` | sombre |
| Soir | Icha → minuit | `#0B1235` `#1F2B66` `#3B3F86` | sombre |

Lisibilité : le texte posé sur le ciel est **toujours blanc**. Le haut de chaque dégradé (où se trouvent la ville, la date et le petit texte) est assez foncé pour un contraste ≥ 4,5:1 ; le grand compte à rebours (≥ 100 px) reste au‑dessus de 3:1 sur le milieu du dégradé (seuil WCAG pour le grand texte). Le bandeau du bas change de ton selon le ciel : verre clair et texte `#0D2B4A` le jour, verre sombre et texte blanc la nuit.

Option « Ciel animé » dans les réglages : transition douce entre deux ciels (sur 10 minutes autour de chaque horaire). Désactivée si l'utilisateur a demandé de réduire les animations.

## Logo

**La course du soleil** : une ligne d'horizon, un arc en pointillés et le soleil posé sur l'arc, l'après‑midi. Fond : un ciel qui passe du bleu à l'abricot.

| Fichier | Usage |
|---|---|
| `assets/brand/icon.svg` / `icon.png` (1024 px) | Icône iOS et stores |
| `assets/brand/icon-foreground.svg` / `adaptive-foreground.png` | Icône adaptative Android (fond `#0E5DB0`) |
| `assets/brand/logo-mono.svg` / `logo-mono.png` | Une couleur : notifications Android, widgets |

Couleur soleil : `#FFE29A`. Couleur de marque : `#1B66B3`.

## Typographie

Une seule famille : **Readex Pro** (Google Fonts, licence OFL), dessinée pour l'arabe et le latin ensemble, à graisse variable. Chargée avec `@expo-google-fonts/readex-pro`.

| Élément | Taille | Graisse |
|---|---|---|
| Compte à rebours | 104 | 200 (ExtraLight) |
| Ville | 28 | 600 |
| « Asr dans », heure cible | 17–19 | 300–400 |
| Horaires du bandeau | 15 | 600, chiffres tabulaires |
| Petits textes | 12–13 | 400 |

## Composition de l'écran Aujourd'hui

```
┌──────────────────────────┐
│ Tunis                    │  ville + date grégorienne et hégirienne
│ lundi 7 décembre · …     │
│                          │
│ Asr dans                 │
│ 2 h 03                   │  le compte à rebours, très grand et très fin
│ à 14:45                  │
│                          │
│        · · ☀ · ·         │  course du soleil, prières de la journée
│ ─────────────────────    │  horizon (lever 07:19, coucher 17:05)
│ ┌──────────────────────┐ │
│ │Fajr Dohr [Asr] Mag Ich│ │  bandeau en verre, prochaine prière en pastille
│ └──────────────────────┘ │
└──────────────────────────┘
```

- Aligné à gauche en français, à droite en arabe (miroir complet).
- À l'aube, le compte à rebours montre la **fin du Fajr** (lever du soleil), utile pour ne pas rater la prière.
- Qibla et Réglages gardent le ciel du moment en fond ; les réglages sont posés sur des cartes blanches translucides.

## Ton

Sobre et précis : « Asr dans 2 h 03 ». Pas d'emoji, pas de formules marketing. Textes arabes relus par un arabophone avant publication.
