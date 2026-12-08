# Sons d'adhan

Déposer ici les adhans au format `.wav` ou `.caf` (iOS) / `.mp3` ou `.wav` (Android), **30 secondes au maximum** pour iOS.
Vérifier les droits d'utilisation de chaque enregistrement avant de l'ajouter (voir `docs/SPEC.md` §3.4).
Puis les déclarer dans `app.json` → plugin `expo-notifications` → `sounds`.

## Adhan tunisien (utilisé par l'app)

Noms attendus, détectés automatiquement au build par `app.config.ts` :

- `adhan_tn.wav` (ou `.mp3` / `.ogg`) : adhan pour Dohr, Asr, Maghreb et Icha. **Obligatoire** pour activer l'option.
- `adhan_tn_fajr.wav` : adhan du Fajr (avec « as-salâtu khayrun min an-nawm »). Facultatif : sinon le premier est utilisé.

Sans ces fichiers, l'app ne propose que le bip. N'utiliser qu'un enregistrement dont on a le droit
(enregistrement personnel avec l'accord du muezzin, ou licence libre explicite). Il faut committer le fichier :
EAS Build n'envoie que les fichiers suivis par git. Après ajout, refaire un build (`eas build`).

Conseil : mono, 44,1 kHz, volume normalisé, sans silence au début. Sur Android, le son de la notification
est joué en entier ; iOS coupe au-delà de 30 secondes.
