# أوقات الصلاة · Awqat Salat (prayer-times-mobile)

Application mobile (Android et iOS) d'horaires de prière : exacte, hors ligne, sans pub ni pistage.
Elle réutilise le moteur [islamic-prayer-times-engine](https://github.com/Chaabaniatef/islamic-prayer-times-engine) (24 méthodes, fuseaux IANA, méthode Tunisie alignée sur l'INM avec l'altitude).

> **Statut : MVP en cours.** Fait : écran Aujourd'hui sur le ciel du moment, date hégirienne, choix de ville (recherche hors ligne ou GPS), méthode de calcul, Asr, Qibla avec boussole, rappels programmés (un simple bip pour l'instant, fenêtre glissante), écran d'accueil au premier lancement, mode Ramadan (iftar, imsak, rappel du shour), ciel animé, taille du texte, notification permanente et widget Android (APK uniquement), adhan tunisien prêt (fichier son à ajouter, voir assets/sounds/README.md), langues ar / fr / en. Calendrier mensuel grégorien + hégirien avec les fêtes. Reste : test sur téléphone (APK via `eas build`).

## Documents

- [docs/SPEC.md](docs/SPEC.md) : spécification (décisions prises ; il reste `[À COMPLÉTER]` : les appareils de test).
- [docs/CHOIX-TECHNO.md](docs/CHOIX-TECHNO.md) : pourquoi Expo / React Native, et les risques à lever.
- [docs/IDENTITE-VISUELLE.md](docs/IDENTITE-VISUELLE.md) : logo, couleurs, typographie (fichiers dans `assets/brand/`).
- [docs/maquettes/maquettes.html](docs/maquettes/maquettes.html) : maquettes des écrans (ouvrir dans un navigateur).

## Pile

Expo SDK 58 · React Native 0.88 · TypeScript · expo-router · expo-notifications · expo-location · i18next (ar / fr / en, RTL) · Jest.

## Démarrer

Prérequis : Node.js 22.13 ou plus, Git, un téléphone Android (ou un émulateur).

```bash
npm install
npx expo install --check   # aligne les versions des modules sur le SDK 58
npm test                   # tests de Qibla et d'exactitude contre meteo.tn
npm run typecheck
npx expo start             # puis scanner le QR code
```

**Voir l'app sans téléphone :** `npm run web` (ou touche `w` dans `npx expo start`) ouvre l'app dans le navigateur. Les notifications, la boussole et les widgets ne marchent pas dans le navigateur.

**Sur ton téléphone :** installe *Expo Go* (Play Store / App Store), puis scanne le QR code affiché par `npx expo start`. Le téléphone et le PC doivent être sur le même Wi‑Fi ; sur un réseau d'entreprise, utilise `npx expo start --tunnel`.

Expo Go suffit pour les premiers écrans. Pour les notifications avec son personnalisé et les widgets, il faut un *development build* (`npx expo run:android` ou EAS Build).

## Structure

```text
app/(tabs)/          Onglets : index (Aujourd'hui), qibla, calendar, settings
app/city.tsx         Choix de la ville (recherche hors ligne ou GPS)
app/method.tsx       Choix de la méthode de calcul
src/engine/          Copie du moteur TypeScript (ne pas modifier ici)
src/services/        prayerTimes, cities, location, hijri, qibla, notifications
src/state/           Réglages partagés (contexte React)
src/storage/         Réglages enregistrés sur le téléphone (AsyncStorage)
src/hooks/           useNow, usePrayerDay (horaires + ciel du moment)
src/components/      SkyBackground, SunPath, Group/Row
src/theme/           Ciels par moment de la journée (sky.ts), police
src/i18n/            Traductions ar / fr / en + RTL
assets/data/         cities.json : 2 114 villes (GeoNames, CC BY 4.0)
assets/brand/        Logo et icônes
scripts/             sync-engine.mjs, data/ (construction de cities.json)
__tests__/           Tests Jest (+ fixtures meteo.tn)
docs/                Spec, choix technologique, identité visuelle, maquettes
```

## Mettre à jour le moteur

Le moteur est **copié** dans `src/engine/`. Après une modification dans le repo du moteur :

```bash
npm run sync-engine -- D:\islamic-prayer-times-engine
npm test
```

Le script note le commit d'origine dans `src/engine/ENGINE_VERSION.md`.

## Vie privée

Gratuite, sans publicité, sans compte, aucun outil d'analyse. La position ne quitte jamais le téléphone.

## Licence

Privé, tous droits réservés (à revoir si le projet devient open source).
