/**
 * Point d'entrée : l'app (expo-router) et, sur Android, le widget de l'écran d'accueil.
 * 1. L'enregistreur d'erreurs est installé avant tout le reste (require dans l'ordre).
 * 2. Si l'app s'est fermée sur une erreur au lancement précédent, on affiche cette erreur
 *    à la place de l'app (une seule fois), pour pouvoir la lire même si l'erreur se répète au démarrage.
 */
/* eslint-disable @typescript-eslint/no-require-imports */
import { createElement } from 'react';

const crash = require('./src/crash') as typeof import('./src/crash');
crash.installCrashRecorder();
const last = crash.takeLastCrash();

if (last) {
  const { registerRootComponent } = require('expo') as typeof import('expo');
  const { CrashScreen } = require('./src/CrashScreen') as typeof import('./src/CrashScreen');
  registerRootComponent(() => createElement(CrashScreen, { text: last }));
} else {
  require('expo-router/entry');
}
(require('./src/widget/register') as typeof import('./src/widget/register')).registerWidget();
