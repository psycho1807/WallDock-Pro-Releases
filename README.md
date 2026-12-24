# WallDock Pro — téléchargements / downloads

![WallDock Pro](cover.png)

**WallDock Pro** est la version Pro de [WallDock](https://github.com/psycho1807/WallDock), l'appli de tablette murale pour Home Assistant.
Ce dépôt contient uniquement les APK de WallDock Pro (pas le code source).

*WallDock Pro is the Pro edition of [WallDock](https://github.com/psycho1807/WallDock), the Home Assistant wall-tablet app. This repository only hosts the WallDock Pro APKs (no source code).*

## Télécharger / Download

➡️ **[Dernière version / Latest release](https://github.com/psycho1807/WallDock-Pro-Releases/releases/latest)** — fichier `WallDock-x.y.z-pro.apk`

Mises à jour automatiques dans l'appli, ou avec [Obtainium](https://github.com/ImranR98/Obtainium) (ajoutez l'adresse de ce dépôt).
*Automatic updates in the app, or with Obtainium (add this repository's URL).*

## Essai et licence / Trial and licence

- **3 jours d'essai gratuit**, toutes les fonctions Pro. *3-day free trial, all Pro features.*
- Ensuite : **6,99 € une seule fois** (clé de licence, 1 clé = 3 tablettes) → **[becasseau.gumroad.com/l/walldock-pro](https://becasseau.gumroad.com/l/walldock-pro)**
  *Then €6.99 once (licence key, 1 key = 3 tablets).*
- Réglages → **Licence WallDock Pro** → coller la clé → **Activer**. *Settings → WallDock Pro licence → paste the key → Activate.*
- Sans licence, l'appli continue de fonctionner comme la version gratuite. *Without a licence, the app keeps working like the free version.*

## Nouveautés WallDock Pro 0.19.4 — Visio depuis le téléphone

**Appelez la maison en vidéo.** Depuis Home Assistant sur votre téléphone, appelez une tablette, y compris à distance. La tablette sonne avec un nouvel écran d'appel : la caméra et le micro ne s'ouvrent qu'après **Décrocher**.

![Écran d'appel de WallDock Pro sur la tablette](images/visio.png)

*Visuel illustratif de l'écran d'appel. Illustration of the incoming call screen.*

Il faut : Home Assistant en **https**, un compte **administrateur** sur le téléphone, et l'autorisation **« Afficher par-dessus les autres applis »** sur la tablette. Le bouton d'appel est une carte Home Assistant à installer une fois (ci-dessous).

*Video-call a wall tablet from Home Assistant on your phone, even away from home. The tablet rings; camera and microphone open only after you answer. Requires https, an administrator account, the "display over other apps" permission, and a Home Assistant card, installed once (below).*

### Installer la carte d'appel / Install the call card

La tablette doit avoir WallDock Pro 0.19.4 ou plus récent et être ajoutée à Home Assistant (intégration ESPHome). *The tablet needs WallDock Pro 0.19.4 or later, added to Home Assistant through ESPHome.*

1. Téléchargez **[walldock-visio-card.js](https://raw.githubusercontent.com/psycho1807/WallDock-Pro-Releases/main/walldock-visio-card.js)** (clic droit → Enregistrer sous) et copiez-le dans `/config/www/`. Si le dossier `www` n'existait pas, redémarrez Home Assistant. *Save the file into `/config/www/` (restart Home Assistant if you had to create that folder).*
2. Paramètres → Tableaux de bord → ⋮ → **Ressources** → Ajouter : URL `/local/walldock-visio-card.js`, type **Module JavaScript**. Le menu Ressources n'apparaît qu'avec le mode avancé sur certaines versions. *Add it as a JavaScript module resource.*
3. Trouvez le nom de votre tablette : Outils de développement → Actions → cherchez `_visio`. Dans `esphome.walldock_abc123_visio`, le nom est `walldock_abc123`. *Find the tablet name in Developer tools → Actions.*
4. Ajoutez une carte « Manuelle » à un tableau de bord / *add a manual card*:

```yaml
type: custom:walldock-visio-card
title: Appeler la maison
tablets:
  - name: Salon
    device: walldock_abc123   # remplacez par le nom de votre tablette
```

5. Sur le téléphone, ouvrez ce tableau de bord, touchez la tablette à appeler et autorisez la caméra et le micro. *Open the dashboard on your phone, tap the tablet and allow camera and microphone.*

Les textes de la carte sont en français pour l'instant. *The card is in French for now.*

![Carte « Appeler la maison » dans Home Assistant](images/visio-carte.png)

*La carte sur le téléphone, ici avec un style personnalisé ; l'apparence dépend de votre thème. Shown with custom styling; the look follows your theme.*

### Aussi depuis la 0.18.4

- **Écran de veille photos** (0.18.7) : option « Afficher la photo entière, sans recadrage ». *Show the whole photo without cropping.*
- **Mode invité** (0.18.5) : les gestes système Android (notifications, retour) sont bloqués pendant le verrouillage tactile. *System gestures are blocked while touch is locked.*

## Nouveautés WallDock Pro 0.18.4 — Gotham intégral et Alfred

**Personnalisez le nom de votre assistant.** WallDock Pro peut afficher **A.L.F.R.E.D.**, J.A.R.V.I.S. ou un autre nom dans l'animation vocale. Le changement du nom affiché **ne modifie pas automatiquement le mot de réveil** : un mot personnalisé s'apprend directement sur la tablette (fonction expérimentale).

**Nouveau thème Gotham élégant pendant toute la conversation.** Dès la 0.18.4, l'animation peut adopter un style noir anthracite et bleu acier pour **l'écoute** (barres réactives au microphone), **la réflexion** (balayage et points animés), **la réponse** (pulsations et panneau épuré) et **l'erreur** (signal discret). Le choix **Classique** reste disponible par défaut.

**Réglages dans Home Assistant.** Via l'intégration ESPHome, le nom affiché de l'assistant, le nom du mot personnalisé et le choix **Classique / Gotham élégant** sont modifiables depuis HA. Les options de sélection du mot de réveil ont été stabilisées pour limiter les états inconnus. Si les nouvelles entités n'apparaissent pas, recharger l'intégration ESPHome de WallDock.

| Version | Principales évolutions |
|---|---|
| **0.18.4** | Gotham étendu à l'écoute, la réflexion, la réponse et les erreurs |
| **0.18.3** | Introduction du thème Gotham pour les réponses vocales et réglage dans Home Assistant |
| **0.18.2** | Synchronisation des noms assistant / mot personnalisé avec HA, correction des choix du mot de réveil |
| **0.18.1** | Nom affiché de l'assistant personnalisable (ex. Alfred) |

*English: Customizable assistant display name (e.g. Alfred), Home Assistant ESPHome settings for the assistant and custom wake word, plus the optional Gotham elegant theme across listening, thinking, speaking and error states. Classic remains the default. Training a custom wake word is a separate, local and experimental step.*

**Historique détaillé : [CHANGELOG.md](CHANGELOG.md).** Le téléchargement de l'APK dépend de sa présence dans [les versions publiées](https://github.com/psycho1807/WallDock-Pro-Releases/releases).

## Nouveautés WallDock Pro 0.18.0

![WallDock Pro — couverture](cover.png)

**SmartFlow Daily** : quatre ambiances automatiques selon l'heure (matin, jour, soirée, nuit), avec météo et prévisions, événements du calendrier, état de la maison, sécurité et trafic, selon les entités disponibles dans Home Assistant.

**Jarvis** : reconnaissance faciale sur la tablette pour des salutations personnalisées, animation de l'assistant et réglages de voix française (voix unifiée expérimentale et facultative, avec repli sur l'audio Home Assistant).

**Compatibilité** : sélection manuelle ou détection des entités météo, calendrier, alarme et température, y compris pour les installations qui ne disposent pas de tous ces capteurs.

*Les visuels présents sur cette page sont illustratifs. Les fonctionnalités dépendent des autorisations Android et de la configuration Home Assistant.*

### Jarvis sur WallDock Pro

Voici une capture de l'interface Jarvis intégrée à WallDock Pro :

![Capture de Jarvis dans WallDock Pro](images/jarvis.jpg)

*Capture d'interface illustrative. L'affichage peut varier selon la tablette et les réglages.*

## Fonctions Pro / Pro features

- Mots de réveil au choix (Hey Jarvis, Okay Nabu, Alexa, Hey Mycroft…) et mot personnalisé — *wake word choice and custom wake word*
- Interphone entre tablettes — *intercom between tablets*
- Appel vidéo d'un téléphone vers une tablette — *video call from a phone to a tablet*
- Écran de la tablette en direct dans Home Assistant, avec clics et gestes — *live tablet screen in Home Assistant, with taps and swipes*
- Kiosque verrouillé (propriétaire de l'appareil) — *locked kiosk (device owner)*
- Administration à distance : page web + API REST — *remote admin web page + REST API*
- MQTT avec découverte Home Assistant — *MQTT with Home Assistant discovery*
- Onglets et lecteur PDF — *tabs and PDF viewer*

L'appli s'installe à côté de la version gratuite (`app.walldock.pro`). Confidentialité : [PRIVACY.md](https://github.com/psycho1807/WallDock/blob/main/PRIVACY.md).
*Installs alongside the free version. Privacy: see PRIVACY.md.*
