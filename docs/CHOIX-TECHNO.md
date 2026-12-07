# Choix technologique

> Statut : **proposition**, à valider par ATef. Date : 7 décembre 2026.
> Les points marqués **[À VÉRIFIER]** sont des hypothèses que je n'ai pas pu tester sur un vrai téléphone.

## Recommandation

**React Native avec Expo (SDK 58, React Native 0.88), en TypeScript.**

La raison principale : le moteur de calcul existe déjà en TypeScript, il est testé (864 cas identiques entre les 4 langages, 1573/1585 horaires à ±1 min de meteo.tn sur les 23 gouvernorats). Avec Expo, l'application réutilise ce fichier tel quel. Avec n'importe quelle autre option, il faut écrire et maintenir une 5e (voire 6e) version du moteur, et refaire toute la campagne de tests contre meteo.tn.

## Les options comparées

| Critère | **Expo / React Native** | Flutter | Natif (Swift + Kotlin) | Kotlin Multiplatform |
|---|---|---|---|---|
| Réutilise le moteur existant | **Oui, tel quel (TS)** | Non : portage en Dart | Non : 2 portages (Swift, Kotlin) | Non : portage en Kotlin |
| Une seule base de code UI | Oui | Oui | Non (2 apps) | Partiel (UI souvent native) |
| Notifications locales programmées | Bon (`expo-notifications`) | Bon (`flutter_local_notifications`) | Le meilleur | Le meilleur (natif) |
| Adhan complet en arrière-plan (Android) | Module natif à écrire | Plugin à écrire / trouver | Natif direct | Natif direct |
| Widgets écran d'accueil | `expo-widgets` (iOS complet, Android partiel) | `home_widget` + code natif | Le meilleur | Natif |
| Arabe + RTL | Bon (`I18nManager`) | Très bon | Très bon | Très bon |
| Builds iOS sans Mac | **Oui (EAS Build dans le cloud)** | Codemagic / CI macOS | Non, Mac obligatoire | Mac obligatoire |
| Courbe d'apprentissage si on connaît TS/JS | Faible | Moyenne (Dart) | Forte (2 langages, 2 SDK) | Forte |
| Coût de maintenance pour une personne seule | **Faible** | Moyen | Élevé | Moyen à élevé |

### Pourquoi pas Flutter ?
Flutter est un très bon choix pour une app de ce type (rendu homogène, bon RTL). Mais il impose de réécrire le moteur en Dart et de refaire les tests de conformité. Pour une app dont la valeur principale est **l'exactitude des horaires**, garder un seul moteur testé vaut plus que les petits avantages d'UI de Flutter.

### Pourquoi pas le natif ?
C'est l'option la plus solide pour les notifications d'adhan et les widgets, mais c'est deux applications, deux portages du moteur et un Mac obligatoire pour iOS. Trop lourd pour démarrer. Si un jour un point natif bloque (adhan complet sur Android, widget Android riche), on l'écrit en **module natif Expo** (Kotlin/Swift) à l'intérieur du projet React Native, sans tout réécrire.

## La pile retenue

| Besoin | Choix | Remarque |
|---|---|---|
| Framework | Expo SDK 58, React Native 0.88, React 19.3 | Node.js ≥ 22.13 requis |
| Langage | TypeScript strict | Même langage que le moteur |
| Navigation | `expo-router` (onglets) | Routes = fichiers dans `app/` |
| Moteur de calcul | `src/engine/prayerEngine.ts`, **copié** depuis le repo du moteur | Script `scripts/sync-engine.mjs`, voir ci‑dessous |
| Localisation GPS | `expo-location` | Position approximative suffit |
| Boussole / Qibla | `expo-location` (`watchHeadingAsync`, cap vrai) ou `expo-sensors` | Calcul du cap dans `src/services/qibla.ts` |
| Notifications | `expo-notifications` (locales uniquement, aucun serveur) | Fenêtre glissante, voir le spec §5 |
| Tâche de fond | `expo-background-task` | Re-programmer les notifications **[À VÉRIFIER]** fréquence réelle sur iOS |
| Stockage réglages | `expo-sqlite` (kv-store) ou `react-native-mmkv` | Petit volume, tout en local |
| Base de villes | Fichier JSON/SQLite embarqué (GeoNames, CC BY 4.0) + liste INM des délégations tunisiennes avec altitude | Recherche hors ligne |
| Interface « ciel » | `expo-linear-gradient`, `react-native-svg`, police Readex Pro (`@expo-google-fonts/readex-pro`) | Voir IDENTITE-VISUELLE.md |
| Traductions | `i18next` + `react-i18next` + `expo-localization` | ar / fr / en |
| Widgets | `expo-widgets` (v2) | iOS : timeline ; Android : snapshot seulement |
| Tests unitaires | Jest (`jest-expo`) | Tests « golden » contre meteo.tn |
| Tests bout‑en‑bout | Maestro | Plus tard |
| Build et publication | EAS Build + EAS Submit | Pas besoin de Mac pour iOS |

## Réutiliser le moteur

Le moteur n'est pas publié sur npm, et npm ne sait pas installer un sous‑dossier (`typescript/`) d'un repo Git. Trois possibilités :

1. **Copie versionnée (recommandée pour démarrer).** `scripts/sync-engine.mjs` copie `typescript/src/prayerEngine.ts` depuis le clone local du moteur (`D:\islamic-prayer-times-engine`) et note le commit d'origine dans `src/engine/ENGINE_VERSION.md`. Simple, aucun outil de plus, et on voit dans le diff chaque mise à jour du moteur.
2. Sous‑module Git. Plus « propre » mais plus pénible au quotidien (clone, mises à jour).
3. Publier le moteur sur npm (public ou GitHub Packages). Le mieux à terme si d'autres projets l'utilisent.

## Risques techniques à lever tôt

1. **`Intl` sous Hermes [À VÉRIFIER].** Le moteur utilise `Intl.DateTimeFormat` avec `timeZone` pour les fuseaux IANA et l'heure d'été. Hermes le prend en charge sur Android et iOS d'après sa documentation, mais il faut le confirmer **sur appareil** dès la première semaine (test : Paris le jour du changement d'heure). Plan B : passer un décalage numérique calculé par le téléphone.
2. **Limite de 64 notifications en attente sur iOS.** 6 rappels par jour = environ 10 jours d'avance au maximum. Il faut re‑programmer à chaque ouverture et en tâche de fond.
3. **Son d'adhan limité à 30 s sur iOS** pour une notification. L'adhan complet n'est possible que si l'app est ouverte. Sur Android, un son plus long est possible via le canal de notification ; l'adhan complet en arrière‑plan demandera un module natif (service de premier plan).
4. **Alarmes exactes sur Android 12+.** Les notifications à la minute près demandent `SCHEDULE_EXACT_ALARM` (permission que l'utilisateur doit accorder) ; Google Play encadre `USE_EXACT_ALARM` **[À VÉRIFIER]** si une app d'horaires de prière y a droit.
5. **Calendrier hégirien.** `Intl` avec `islamic-umalqura` n'est peut‑être pas complet sous Hermes **[À VÉRIFIER]**. Et la Tunisie suit l'observation du croissant annoncée par le Mufti, pas Umm al‑Qura : il faut un réglage manuel ±1/±2 jours.

## Ce dont tu as besoin pour développer

- Node.js 22.13 ou plus, Git, VS Code.
- Un téléphone Android (le plus simple pour tester) avec un *development build* Expo. Expo Go ne suffit pas pour les widgets.
- Pour publier : compte Google Play Console (25 $ une fois) et Apple Developer Program (99 $/an). Un compte Expo gratuit pour EAS Build.
