# Spécification — Application mobile d'horaires de prière

> Version : **brouillon 0.2** du 7 décembre 2026. Réponses d'ATef intégrées ; les autres questions suivent mes recommandations (marquées **[RECO RETENUE]**), modifiables à tout moment.
> - **[À COMPLÉTER]** : décision ou information que toi seul peux donner.
> - **[RECO RETENUE]** : choix que j'ai fait par défaut, accepté ; tu peux le changer.
> - **[DÉCIDÉ]** : réponse d'ATef.
> - **[À VÉRIFIER]** : point technique à confirmer sur un vrai téléphone.
>
> Le choix technologique est détaillé dans [CHOIX-TECHNO.md](CHOIX-TECHNO.md).

---

## 1. Vision

Une application d'horaires de prière **exacte, sobre et respectueuse de la vie privée**, qui fonctionne **hors ligne** et dont les horaires correspondent aux sources officielles (INM / meteo.tn pour la Tunisie, méthodes reconnues ailleurs). Elle s'appuie sur le moteur `islamic-prayer-times-engine` déjà testé.

- **Nom de l'application :** [DÉCIDÉ] **أوقات الصلاة** (« Awqat Salat » en lettres latines pour les fiches des stores). Le nom affiché sous l'icône est en arabe dans toutes les langues. Nom du repo : `prayer-times-mobile`. Nom très courant : le nom exact sur les stores devra peut‑être porter un complément (ex. « أوقات الصلاة – تونس »).
- **Public principal :** [RECO RETENUE] la Tunisie et la France d'abord ; puis le Maghreb (Algérie, Maroc) et la Belgique, la Suisse et le Canada francophones, qui sont déjà couverts par les méthodes du moteur.
- **Plateformes :** [RECO RETENUE] une seule base de code pour Android et iOS ; on développe et on teste sur Android d'abord, on publie Android en premier, puis iOS dès que l'app est stable.
- **Modèle économique :** [DÉCIDÉ] **gratuit et sans publicité**, sans compte, sans achat intégré. Le code reste privé pour l'instant.
- **Ce qui la distingue :** [RECO RETENUE] exactitude vérifiée (méthode Tunisie alignée sur l'INM avec l'altitude), zéro pistage, pas de pub.

## 2. Périmètre des versions

| Fonction | v1 (MVP) | v1.x | v2 | Plus tard |
|---|:-:|:-:|:-:|:-:|
| Horaires du jour + prochaine prière + compte à rebours | ✅ | | | |
| Localisation GPS + recherche de ville hors ligne | ✅ | | | |
| Choix de la méthode (24) et de l'école d'Asr | ✅ | | | |
| Notifications à l'heure de chaque prière | ✅ | | | |
| Son d'adhan court (≤ 30 s) | ✅ | | | |
| Langues ar / fr / en, RTL | ✅ | | | |
| Mode sombre | ✅ | | | |
| Qibla (boussole) | | ✅ | | |
| Calendrier hégirien + date du jour | | ✅ | | |
| Rappel avant la prière (X min avant) | | ✅ | | |
| Horaires du mois / export PDF | | ✅ | | |
| Plusieurs villes enregistrées | | ✅ | | |
| Widgets écran d'accueil | | | ✅ | |
| Adhan complet en arrière‑plan (Android) | | | ✅ | |
| Horaires de Ramadan (Imsak, Iftar) mis en avant | | ✅ | | |
| Apple Watch / Wear OS | | | | ❓ |
| Adhkar, Coran, mosquées à proximité | | | | ❌ [DÉCIDÉ] hors périmètre pour le moment |

[RECO RETENUE] Découpage validé par défaut.

## 3. Fonctionnalités détaillées

### 3.1 Horaires
- Affiche **Imsak, Fajr, Chourouk (lever), Dohr, Asr, Maghreb, Icha** et, en option, **Minuit** (milieu de la nuit).
- Met en avant la **prochaine prière** avec un compte à rebours.
- Navigation jour précédent / suivant ; vue mensuelle (v1.x).
- Une heure qui n'existe pas (hautes latitudes, été) s'affiche « — » avec une explication, jamais une valeur inventée (comportement du moteur).
- Format 24 h par défaut [RECO RETENUE], 12 h en option.
- Ajustement manuel par prière (±1 à ±30 min) pour coller à la mosquée locale [HYPOTHÈSE : utile en France].

### 3.2 Localisation et villes
- **Mode automatique :** GPS à l'ouverture (permission « pendant l'utilisation » seulement). On garde la dernière position connue. Ville affichée = ville la plus proche dans la base embarquée (géocodage inverse **hors ligne**, pas d'appel réseau).
- **Mode manuel :** recherche de ville hors ligne, en français, arabe et anglais, tolérante aux accents (« Sfax », « صفاقس »).
- **Base de villes :** [RECO RETENUE] GeoNames `cities15000` (licence CC BY 4.0, mention dans « À propos ») + **les 264 délégations tunisiennes** avec leur altitude (pour la méthode Tunisie). Taille cible < 5 Mo.
- **Fuseau horaire :** pris depuis la ville (nom IANA, ex. `Africa/Tunis`, `Europe/Paris`), heure d'été incluse. En mode GPS : fuseau du téléphone.
- **Altitude :** depuis la base de villes ; option avancée pour la saisir.
- [RECO RETENUE] Mode « voyage » : en mode GPS, si la position a changé de plus de 20 km à l'ouverture, on met à jour la ville et on propose la méthode du nouveau pays (sans la changer d'office).

### 3.3 Méthodes de calcul
- **Choix automatique selon le pays** [RECO RETENUE] :

  | Pays | Méthode par défaut |
  |---|---|
  | Tunisie | `TUNISIA` (aligné INM, avec altitude) |
  | France | [RECO RETENUE] `MWL` (18°/17°), l'angle le plus répandu. Au premier lancement en France, un écran explique les trois usages courants (18°, 15° = `ISNA`, 12° = `UOIF`) et invite à choisir celui de sa mosquée ; ajustements manuels possibles |
  | Maroc / Algérie / Égypte / Turquie / Arabie | `MOROCCO` / `ALGERIA` / `EGYPT` / `DIYANET` / `UMM_AL_QURA` |
  | Autres | `MWL` |
- L'utilisateur peut choisir l'une des **24 méthodes** du moteur.
- École d'Asr : standard (Maliki, Shafi'i, Hanbali) ou Hanafite.
- Hautes latitudes : `angle_based` par défaut, les autres règles en option avancée.
- Ramadan : basculer `UMM_AL_QURA` → `UMM_AL_QURA_RAMADAN` automatiquement pendant le mois [RECO RETENUE].
- Écran « Pourquoi cet horaire ? » qui affiche la méthode, les angles, les marges et la source (transparence).

### 3.4 Notifications et adhan
- Notification à l'heure de chaque prière, **activable prière par prière**.
- Types par prière : silencieux / notification simple / son d'adhan / vibration.
- **Rappel avant** la prière (ex. 10 min) [v1.x].
- Sons : [RECO RETENUE] 2 ou 3 adhans au départ (un pour Fajr, un pour les autres prières), **uniquement des enregistrements sous licence libre (CC0 / CC BY) ou avec l'accord écrit du muezzin**, avec la source notée dans « À propos ». Version courte ≤ 30 s pour iOS, plus le son système « simple ».
- **Contraintes connues :**
  - iOS : **64 notifications en attente au maximum** → on programme une fenêtre glissante (ex. 7 jours × 7 = 49 max) et on re‑programme à chaque ouverture, à chaque changement de réglage et en tâche de fond.
  - iOS : **son de notification ≤ 30 s** → adhan court. L'adhan complet ne se joue que si l'app est ouverte.
  - Android 12+ : alarmes exactes → demander `SCHEDULE_EXACT_ALARM` ; Android 13+ : permission `POST_NOTIFICATIONS`. [À VÉRIFIER] droit à `USE_EXACT_ALARM` sur Google Play.
  - Android : économiseurs de batterie des constructeurs (Xiaomi, Huawei, Samsung) qui tuent les alarmes → écran d'aide « autoriser en arrière‑plan ».
- Re‑programmation quand : l'heure d'été change, le fuseau change, la ville change, la méthode change.
- [RECO RETENUE] Pas de mode « Ne pas déranger pendant la prière » en v1 (Android uniquement, permission sensible). À revoir après la v1.

### 3.5 Qibla (v1.x)
- Cap vers la Kaaba (21,4225° N, 39,8262° E) par l'orthodromie, depuis la position actuelle.
- Boussole avec le **cap vrai** (corrigé de la déclinaison magnétique) ; indicateur de calibration quand la précision est mauvaise.
- Affiche aussi l'angle en degrés et la distance jusqu'à La Mecque.
- Mode « sans boussole » : angle par rapport au nord + position du soleil [HYPOTHÈSE, utile si le capteur est mauvais].

### 3.6 Calendrier hégirien (v1.x)
- Date hégirienne du jour sur l'écran principal, calendrier mensuel double (grégorien / hégirien).
- Calcul : Umm al‑Qura par défaut [RECO RETENUE] ; **ajustement manuel ±2 jours**, car la Tunisie et la France suivent l'observation du croissant (annonce du Mufti de la République en Tunisie, du CFCM / Grande Mosquée de Paris en France).
- Événements : début du Ramadan, Aïd al‑Fitr, Aïd al‑Adha, Achoura, Mawlid, Nouvel an hégirien, Laylat al‑Qadr (estimée).
- [DÉCIDÉ] **100 % local** : pas de serveur ni de téléchargement de dates officielles. L'utilisateur corrige avec l'ajustement ±2 jours ; on lui rappelle de vérifier à l'approche du Ramadan et des Aïds.

### 3.7 Widgets (v2)
- iOS : petit (prochaine prière + compte à rebours), moyen (les 5 prières du jour), écran verrouillé.
- Android : widget « horaires du jour » (contenu mis à jour par instantané, pas de timeline).
- [À VÉRIFIER] Faisabilité avec `expo-widgets` côté Android ; sinon module natif Kotlin (Glance).

### 3.8 Hors ligne
- **Tout fonctionne sans réseau** : calcul local, base de villes embarquée, sons embarqués.
- Aucun appel réseau obligatoire en v1 [RECO RETENUE].

### 3.9 Langues et accessibilité
- **Arabe, français, anglais** ; langue du téléphone par défaut, modifiable dans les réglages.
- **RTL complet en arabe** (miroir de la mise en page, icônes directionnelles inversées). Changer de langue vers/depuis l'arabe redémarre l'app (contrainte de `I18nManager`).
- Chiffres : [DÉCIDÉ] **selon la configuration du téléphone** : on formate avec `Intl.NumberFormat` / `toLocaleString` dans la langue et la région du téléphone (ex. `ar-TN` donne 0‑9, `ar-EG` donne ٠‑٩). Pas de réglage dédié dans l'app. [À VÉRIFIER] rendu sous Hermes.
- Noms des prières : libellés du moteur (`LABELS`), à relire par un arabophone.
- Accessibilité : tailles de police dynamiques, VoiceOver/TalkBack (libellés sur tous les boutons), contrastes AA.

### 3.10 Vie privée
- **Aucun compte, aucune publicité, aucun outil d'analyse, aucun pistage.**
- La position ne quitte jamais le téléphone. Permission « pendant l'utilisation » uniquement, jamais « toujours ».
- Rapports de plantage : [RECO RETENUE] **aucun en v1** (cohérent avec « 100 % local »). On s'appuie sur les rapports anonymes intégrés à Google Play et App Store Connect.
- Politique de confidentialité courte, en 3 langues (obligatoire pour les stores) ; fiches « Data safety » (Google) et « App Privacy » (Apple) : « aucune donnée collectée ».

## 4. Écrans

| # | Écran | Contenu |
|---|---|---|
| 1 | **Accueil (Aujourd'hui)** | Fond = ciel du moment ; ville, date grégorienne + hégirienne, grand compte à rebours vers la prochaine prière, course du soleil, bandeau des 5 prières |
| 2 | **Mois** (v1.x) | Tableau du mois, export/partage PDF |
| 3 | **Qibla** (v1.x) | Boussole, angle, distance, aide à la calibration |
| 4 | **Calendrier** (v1.x) | Mois grégorien/hégirien, événements |
| 5 | **Réglages** | Ville / GPS, méthode, Asr, hautes latitudes, ajustements, notifications et sons, langue, thème, format horaire |
| 6 | **Choix de ville** | Recherche, villes enregistrées, « utiliser ma position » |
| 7 | **Notifications d'une prière** | Type d'alerte, son, rappel avant |
| 8 | **Premier lancement** | Langue → localisation (GPS ou ville) → méthode proposée → notifications (permission) |
| 9 | **À propos** | Version, méthode et sources, licences (GeoNames, moteur), confidentialité |

Navigation [RECO RETENUE] : barre d'onglets **Aujourd'hui · Qibla · Calendrier · Réglages**.

Design : [DÉCIDÉ] direction « **Le ciel de Tunisie** » (choisie par ATef) : l'écran prend la couleur du ciel du moment, grand compte à rebours, course du soleil. Voir [IDENTITE-VISUELLE.md](IDENTITE-VISUELLE.md) et [maquettes/maquettes.html](maquettes/maquettes.html).

## 5. Architecture

```
app/                    Écrans (expo-router)
src/engine/             Copie du moteur TypeScript (ne pas modifier ici)
src/services/
  prayerTimes.ts        Adaptateur : réglages + lieu + date -> horaires (Date)
  qibla.ts              Cap et distance vers la Kaaba
  notifications.ts      Fenêtre glissante de notifications
  location.ts           GPS + ville la plus proche
  hijri.ts              Date hégirienne + ajustement
src/storage/            Réglages persistés (versionnés, migrables)
src/i18n/               fr.json, ar.json, en.json
assets/sounds/          Adhans (≤ 30 s pour iOS)
assets/data/            Base de villes
```

Principes :
- **Le moteur est la seule source de vérité du calcul.** L'app ne refait aucun calcul astronomique pour les horaires.
- **Couche d'adaptation** `prayerTimes.ts` : le moteur renvoie des chaînes `HH:MM` locales ; l'adaptateur les convertit en instants (`Date`) pour les notifications, en tenant compte du fuseau et du passage à minuit (Icha / Minuit après 00:00).
- **Évolution souhaitée du moteur** [RECO RETENUE] : ajouter une fonction qui renvoie directement des instants UTC (millisecondes) en plus des chaînes. À faire dans le repo du moteur, dans les 4 langages.
- **Calcul à la demande**, pas de cache : un jour se calcule en moins d'une milliseconde.
- **Notifications** : un seul module, idempotent : « annuler tout ce qui est à nous, puis programmer les N prochains jours ». Appelé à l'ouverture, au changement de réglage et par la tâche de fond.
- **Pas de serveur en v1.**

## 6. Données

### Réglages (stockés en local)
```ts
type Settings = {
  version: 1;
  language: 'ar' | 'fr' | 'en' | 'system';
  location:
    | { mode: 'gps'; last?: { lat: number; lng: number; elevation?: number; tz: string; name?: string } }
    | { mode: 'city'; cityId: string };
  savedCities: string[];
  method: string;                 // clé de Presets, ex. 'TUNISIA'
  asrFactor: 1 | 2;
  highLatRule: 'none' | 'angle_based' | 'one_seventh' | 'middle_of_night';
  adjustments: Partial<Record<'fajr' | 'sunrise' | 'dhuhr' | 'asr' | 'maghrib' | 'isha', number>>; // minutes
  timeFormat: '24h' | '12h';
  theme: 'system' | 'light' | 'dark';
  hijriOffset: -2 | -1 | 0 | 1 | 2;
  notifications: Record<'fajr' | 'dhuhr' | 'asr' | 'maghrib' | 'isha' | 'sunrise' | 'imsak',
    { enabled: boolean; kind: 'silent' | 'default' | 'adhan'; sound?: string; remindBeforeMin?: number }>;
};
```

### Ville
`{ id, names: { ar, fr, en }, country, admin1, lat, lng, elevation, tz, population }`

## 7. Tests

- **Unitaires (Jest)** sur les services : Qibla (valeurs connues : Tunis ≈ 113°, Paris ≈ 119°), conversion chaîne → instant, passage à l'heure d'été, fenêtre de notifications ≤ 64.
- **Tests « golden » d'exactitude** : réutiliser les jeux de données du repo moteur (meteo.tn 23 gouvernorats × 12 mois, cas AlAdhan, NOAA). Objectif : mêmes résultats que le moteur Python à la minute, et ≥ 99 % à ±1 min de meteo.tn.
- **Test `Intl`/Hermes sur appareil** (risque n° 1) : Paris les jours de changement d'heure, Tunis, une ville de l'hémisphère sud.
- **Bout‑en‑bout (Maestro)** : premier lancement, changement de ville, changement de langue vers l'arabe.
- **Tests manuels notifications** sur : un iPhone, un Pixel, un Samsung, un Xiaomi [À COMPLÉTER] quels appareils as‑tu ? (les marques chinoises coupent souvent les alarmes, c'est le test le plus important).
- CI : GitHub Actions (lint + types + Jest) sur chaque push [RECO RETENUE].

## 8. Publication

- Comptes : Google Play Console, Apple Developer Program [RECO RETENUE] à ton nom (compte personnel). Attention : un compte Google Play personnel récent doit faire un test fermé avec des testeurs avant de publier [À VÉRIFIER] règles actuelles.
- Identifiant d'app : [RECO RETENUE] `tn.chaabani.awqatsalat` (définitif une fois publié : à valider avant la première mise en ligne).
- Builds : EAS Build (cloud), pas besoin de Mac.
- Mises à jour JS sans passer par les stores : EAS Update [HYPOTHÈSE, optionnel].
- Version minimale : [RECO RETENUE] celle exigée par Expo SDK 58.

## 9. Décisions et questions restantes

| # | Question | Décision |
|---|---|---|
| 1 | Nom et identifiant | **أوقات الصلاة** [DÉCIDÉ], `tn.chaabani.awqatsalat` [RECO RETENUE] |
| 2 | Plateformes | Android et iOS, Android publié en premier [RECO RETENUE] |
| 3 | Pays prioritaires | Tunisie, France, puis Maghreb et francophonie [RECO RETENUE] |
| 4 | Méthode par défaut en France | MWL 18°/17° + écran de choix au premier lancement [RECO RETENUE] |
| 5 | Adhans | Enregistrements sous licence libre ou avec accord écrit [RECO RETENUE] |
| 6 | Modèle | **Gratuit, sans pub** [DÉCIDÉ] |
| 7 | Chiffres en arabe | **Selon la configuration du téléphone** [DÉCIDÉ] |
| 8 | Dates hégiriennes | **100 % local**, ajustement manuel ±2 j [DÉCIDÉ] |
| 9 | Rapports de plantage | Aucun en v1 [RECO RETENUE] |
| 10 | « Ne pas déranger » | Pas en v1 [RECO RETENUE] |
| 11 | Adhkar, Coran, mosquées | **Rien pour le moment** [DÉCIDÉ] |
| 12 | Appareils de test | **[À COMPLÉTER]** quels téléphones as‑tu sous la main ? |
| 13 | Identité visuelle | **« Le ciel de Tunisie »**, moderne, sans le drapeau : [IDENTITE-VISUELLE.md](IDENTITE-VISUELLE.md), maquettes dans `docs/maquettes/` [DÉCIDÉ] |
