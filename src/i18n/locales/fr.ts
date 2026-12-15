export const ui = {
  boot: {
    title: 'SecOps Desktop',
    subtitle: 'Un jeu de formation pratique en cybersécurité. Réalisez de vraies tâches de sécurité sur un poste de travail simulé, guidé par le même type de documentation que les équipes utilisent au quotidien.',
    chooseOs: 'Choisissez votre poste de travail',
    language: 'Langue',
    footer: 'Projet de portfolio de Thuany Kamers',
    tag: "Simulateur d'entraînement SOC",
    status: "Systèmes en ligne",
    feed: "Carte des menaces en direct",
    boot: "Démarrer",
    stats: { missions: "Missions", tracks: "Parcours métier", languages: "Langues" },
    os: { windows: 'Windows', macos: 'macOS', linux: 'Linux' },
  },
  seq: {
    title: "Démarrage du poste {{os}}",
    granted: "Accès autorisé",
    skip: "Échap pour passer",
    secure: "Connexion sécurisée",
  },
  login: {
    user: 'Analyste sécurité',
    signIn: 'Se connecter',
    back: 'Changer de poste',
    or: "ou",
    guest: "Continuer en invité",
    guestHint: "En invité, votre progression reste dans ce navigateur et n’apparaît pas au classement.",
    switchAccount: "Utiliser un autre compte",
  },
  apps: {
    missions: 'Centre de formation',
    wiki: 'Wiki',
    soc: 'Tableau de bord SOC',
    siem: 'SIEM',
    intel: 'Threat Intel',
    firewall: 'Pare-feu',
    directory: 'Annuaire',
    profile: "Profil",
    notes: 'Bloc-notes',
    terminal: 'Terminal',
    chat: "Chat",
    forum: "Forum",
    feedback: "Avis",
  },
  window: { close: 'Fermer', minimize: 'Réduire', maximize: 'Agrandir' },
  mac: {
    about: "À propos de ce Mac",
    aboutApp: "À propos de {{app}}",
    quit: "Quitter {{app}}",
    lock: "Verrouiller l'écran",
    logOut: "Fermer la session…",
    file: "Fichier",
    edit: "Édition",
    view: "Présentation",
    window: "Fenêtre",
    help: "Aide",
    closeWindow: "Fermer la fenêtre",
    undo: "Annuler",
    redo: "Rétablir",
    cut: "Couper",
    copy: "Copier",
    selectAll: "Tout sélectionner",
    enterFull: "Passer en mode plein écran",
    exitFull: "Quitter le mode plein écran",
    minimize: "Placer dans le Dock",
    zoom: "Réduire/agrandir",
    helpWiki: "Aide SecOps Desktop",
    aboutSub: "Poste d'analyste · Orbitae Logistics",
    aboutHost: "Hôte",
    aboutAgent: "Agent de sécurité",
    aboutAgentVal: "EDR actif",
    aboutNet: "Réseau",
    cc: { title: "Centre de contrôle", wifi: "Wi-Fi", on: "Activé", off: "Désactivé", focus: "Ne pas déranger", display: "Écran", sound: "Son" },
  },
  linux: { launcher: "Lanceur d'apps", search: "Rechercher des apps…", noMatch: "Aucune app trouvée", noWindows: "Aucune fenêtre" },
  taskbar: { start: 'Démarrer', logout: 'Se déconnecter', language: 'Langue', switchOs: 'Changer de système' },
  tracks: {
    soc: { name: 'Opérations de sécurité (SOC)', desc: 'Triez les alertes, enquêtez dans le SIEM, contenez les menaces et rédigez des rapports.' },
    pentest: { name: 'Tests d’intrusion', desc: 'Trouvez et exploitez les failles avant les attaquants.' },
    forensics: { name: 'Investigation numérique', desc: 'Récupérez des preuves sur disques, en mémoire et dans les logs.' },
    cloud: { name: 'Sécurité du cloud', desc: 'Sécurisez identités, stockage et charges de travail dans le cloud.' },
    grc: { name: 'Gouvernance, risques et conformité', desc: 'Politiques, audits et analyses de risques.' },
  },
  hub: {
    title: 'Centre de formation',
    intro: 'Bienvenue chez Orbitae Logistics. Choisissez une mission. Chacune arrive comme un vrai travail : un ticket, un runbook dans le Wiki et les outils de votre bureau.',
    comingSoon: 'Bientôt disponible',
    start: 'Lancer la mission',
    restart: 'Recommencer',
    resume: 'Reprendre',
    abandon: 'Abandonner la mission',
    difficulty: 'Difficulté',
    best: 'Meilleur score : {{score}} %',
    active: 'Mission en cours',
    openBriefing: 'Ouvrir le briefing',
    confirmRestart: 'Recommencer réinitialise cette mission. Cliquez à nouveau pour confirmer.',
  },
  noMission: 'Aucune mission en cours. Lancez-en une depuis le Centre de formation.',
  roles: { l1: 'Analyste SOC N1', l2: 'Analyste SOC N2 (d’astreinte)', engineer: 'Ingénieur SOC', manager: 'Responsable SOC', you: 'Vous (N1)' },
  presence: { online: 'en ligne', offline: 'hors ligne' },
  severity: { critical: 'Critique', high: 'Élevée', medium: 'Moyenne', low: 'Faible' },
  status: { new: 'Nouvelle', in_progress: 'En cours', closed: 'Fermée' },
  verdict: { true_positive: 'Vrai positif', false_positive: 'Faux positif' },
  soc: {
    queue: 'File d’alertes',
    filters: { all: 'Toutes', new: 'Nouvelles', mine: 'Assignées à moi', open: 'Ouvertes' },
    cols: { id: 'ID', title: 'Alerte', severity: 'Sévérité', status: 'Statut', assignee: 'Responsable', time: 'Heure (UTC)' },
    unassigned: 'Non assignée',
    you: 'Vous',
    select: 'Sélectionnez une alerte pour voir ses détails.',
    source: 'Source',
    verdict: 'Verdict',
    description: 'Description',
    assignToMe: 'M’assigner',
    startWork: 'Passer En cours',
    writeReport: 'Rédiger le rapport et fermer',
    notMine: 'Assignez-vous l’alerte pour la traiter.',
    team: 'Équipe d’astreinte',
    reportTitle: 'Rapport d’incident : {{id}}',
    submit: 'Envoyer le rapport et fermer l’alerte',
    cancel: 'Annuler',
    missingVerdict: 'Choisissez un verdict avant d’envoyer.',
    escalatedTo: 'Escaladée à {{name}}',
    closedBy: 'Fermée avec le verdict : {{verdict}}',
  },
  siem: {
    placeholder: 'Recherche, ex. src_ip=203.0.113.45 AND outcome=failure',
    search: 'Rechercher',
    from: 'De',
    to: 'À',
    results_one: '{{count}} événement',
    results_other: '{{count}} événements',
    fields: 'Valeurs principales',
    noResults: 'Aucun événement ne correspond à cette recherche.',
    error: 'Erreur de requête : {{msg}}',
    help: 'Guide des requêtes',
    clear: 'Effacer',
    pickField: 'Cliquez sur une valeur pour l’ajouter à la recherche.',
    examples: 'Saisissez une requête et cliquez sur Rechercher. Quelques exemples :',
  },
  intel: {
    placeholder: 'Adresse IP, domaine, URL ou hash',
    lookup: 'Vérifier',
    score: 'Score de risque',
    malicious: 'Malveillant',
    suspicious: 'Suspect',
    clean: 'Aucune activité malveillante connue',
    tags: 'Étiquettes',
    reports: 'Signalements de la communauté',
    asn: 'Réseau (ASN)',
    country: 'Pays',
    firstSeen: 'Vu pour la première fois',
    notFound: 'Aucune donnée de renseignement pour « {{q}} ».',
    intro: 'Vérifiez la réputation d’un indicateur avant d’agir.',
  },
  firewall: {
    title: 'Liste de blocage du périmètre (fw-core-01)',
    intro: 'Le trafic entrant et sortant de ces adresses est rejeté au périmètre.',
    placeholder: 'Adresse IPv4 à bloquer',
    block: 'Bloquer',
    unblock: 'Débloquer',
    invalid: 'Saisissez une adresse IPv4 valide.',
    internal: 'C’est une adresse interne (privée). La bloquer au périmètre n’a aucun effet et peut masquer le problème.',
    empty: 'Aucune adresse bloquée.',
    since: 'Ajoutée',
    preexisting: 'règle existante',
    now: 'à l’instant',
  },
  directory: {
    search: 'Rechercher des personnes',
    cols: { name: 'Nom', user: 'Identifiant', dept: 'Service', location: 'Site', device: 'Appareil', status: 'Compte' },
    lock: 'Verrouiller le compte',
    unlock: 'Déverrouiller',
    locked: 'Verrouillé',
    active: 'Actif',
    details: 'Détails',
    email: 'E-mail',
    title: 'Poste',
    lockNote: 'Le verrouillage déconnecte l’utilisateur de toutes ses sessions (VPN compris) et bloque toute nouvelle connexion jusqu’à la réinitialisation du mot de passe par l’IT.',
  },
  result: {
    title: 'Bilan de la permanence',
    score: 'Score : {{score}} / {{max}} ({{pct}} %)',
    great: 'Excellent travail. C’est le rapport qu’un N2 veut recevoir.',
    good: 'Bon travail. Revoyez les points ci-dessous pour le compléter.',
    low: 'Des étapes clés ont été oubliées. Relisez le runbook et réessayez.',
    back: 'Retour au Centre de formation',
    retry: 'Refaire la mission',
    done: 'Fait',
    missed: 'Manqué',
    newBadges: "Nouveaux badges débloqués",
    profile: "Voir le profil",
  },
  terminal: { output: 'Sortie du terminal', input: 'Ligne de commande' },
  community: {
    "mod": "modo",
    "modHint": "Modératrice du jeu",
    "edited": "modifié",
    "loading": "Chargement…",
    "loadError": "Impossible de joindre le serveur. Réessayez dans un instant.",
    "signInToPost": "Les invités peuvent lire. Connectez-vous pour publier.",
    "signIn": "Se connecter",
    "edit": "Modifier",
    "delete": "Supprimer",
    "confirmDelete": "Cliquez pour supprimer",
    "ban": "Bannir",
    "unban": "Débannir",
    "confirmBan": "Cliquez pour bannir",
    "confirmUnban": "Cliquez pour débannir",
    "save": "Enregistrer",
    "cancel": "Annuler",
    "editPlaceholder": "Modifiez votre texte",
    "charsLeft_one": "{{count}} caractère restant",
    "charsLeft_other": "{{count}} caractères restants",
    "errors": {
      "rate_limited": "Vous publiez trop vite. Patientez un instant et réessayez.",
      "banned": "Votre compte ne peut plus publier ici.",
      "thread_locked": "Ce sujet est verrouillé et n’accepte plus de réponses.",
      "invalid_text": "Ce texte contient des caractères invisibles ou qui inversent le sens, ou rien de visible. Réécris-le.",
      "not_moderator": "Seule la modération peut faire cela.",
      "failed": "Cela n’a pas marché. Vérifiez votre connexion et réessayez."
    }
  },
  chat: {
    "rooms": "Salons",
    "room": {
      "general": "général",
      "help": "aide",
      "offtopic": "hors-sujet"
    },
    "topic": {
      "general": "Discutez avec d’autres analystes",
      "help": "Bloqué sur une mission ? Demandez ici, sans tout dévoiler",
      "offtopic": "Tout le reste sur la sécurité et les carrières"
    },
    "empty": "Pas encore de message. Dites bonjour.",
    "placeholder": "Message dans #{{room}}",
    "send": "Envoyer"
  },
  forum: {
    "categories": "Catégories",
    "all": "Tous les sujets",
    "allDesc": "Questions, astuces et retours des joueurs",
    "cat": {
      "general": "Général",
      "help": "Aide",
      "missions": "Missions",
      "feedback": "Retours"
    },
    "catDesc": {
      "general": "Sécurité, outils et carrières",
      "help": "Questions sur le jeu et son utilisation",
      "missions": "Parlez d’une mission. Signalez les spoilers dans le titre",
      "feedback": "Idées et bugs du jeu"
    },
    "newThread": "Nouveau sujet",
    "newTitle": "Créer un sujet",
    "back": "Retour",
    "category": "Catégorie",
    "titleLabel": "Titre",
    "titlePlaceholder": "Résumez votre question en une ligne",
    "titleRule": "Le titre doit faire de {{min}} à {{max}} caractères.",
    "bodyPlaceholder": "Expliquez ce que vous avez essayé et où vous bloquez. Texte seul.",
    "guidelines": "Soyez bienveillant, restez sur le jeu et ne publiez jamais de vrais mots de passe, clés ou données personnelles.",
    "publish": "Publier",
    "empty": "Aucun sujet ici pour l’instant. Créez le premier.",
    "gone": "Ce sujet a été supprimé.",
    "pinned": "Épinglé",
    "locked": "Verrouillé",
    "pin": "Épingler",
    "unpin": "Désépingler",
    "lock": "Verrouiller",
    "unlock": "Déverrouiller",
    "replies_one": "{{count}} réponse",
    "replies_other": "{{count}} réponses",
    "reply": "Répondre",
    "replyPlaceholder": "Écrire une réponse"
  },
  notes: {
    placeholder: 'Notez les IP, identifiants, heures et tout ce que vous trouvez. Les notes sont enregistrées dans ce navigateur.',
    clear: 'Effacer',
    confirmClear: 'Cliquez à nouveau pour tout effacer.',
    saved: 'Enregistré',
    chars: '{{count}} caractères',
  },
  feedback: {
    title: "Notez SecOps Desktop",
    subtitle: "Dites-moi ce que vous pensez du jeu. Votre avis m'aide à l'améliorer.",
    starsLabel: "Votre note",
    pick: "Choisissez de 1 à 5 étoiles",
    commentLabel: "Commentaire",
    optional: "facultatif",
    commentPlaceholder: "Qu'avez-vous aimé ? Que changeriez-vous ou ajouteriez-vous ?",
    private: "Seule l'autrice peut lire les avis.",
    send: "Envoyer l'avis",
    update: "Mettre à jour l'avis",
    sending: "Envoi…",
    thanks: "Merci pour votre avis !",
    edit: "Modifier",
    delete: "Supprimer",
    confirmDelete: "Cliquez à nouveau pour supprimer votre avis",
    tooSoon: "Vous venez d'enregistrer votre avis. Attendez quelques secondes avant de le modifier.",
    saveError: "Impossible d'enregistrer votre avis. Réessayez plus tard.",
    signInText: "Connectez-vous pour noter le projet. Un avis par compte, modifiable à tout moment.",
    otherSignIn: "Autres moyens de connexion",
    repoTitle: "Ça vous plaît ? Mettez une étoile au dépôt",
    repoText: "Une étoile sur GitHub aide d'autres personnes à trouver le projet.",
    repoButton: "Étoile sur GitHub",
    tabRate: "Mon avis",
    tabReceived: "Reçus",
    noneYet: "Aucun avis pour l'instant.",
    loadError: "Impossible de charger les avis.",
    count_one: "{{count}} avis",
    count_other: "{{count}} avis",
    comments_one: "{{count}} commentaire",
    comments_other: "{{count}} commentaires",
    filter: "Afficher seulement les avis à {{n}} étoiles",
    noComment: "Sans commentaire",
    levels: { 1: "Pas pour moi", 2: "Peut mieux faire", 3: "Bien", 4: "Très bien", 5: "J'ai adoré" },
  },
  profile: {
    defaultName: "Analyste",
    nameLabel: "Nom d'affichage",
    level: "Niveau {{level}}",
    xpLabel: "Progression vers le niveau suivant",
    xpToNext: "{{xp}} / {{next}} XP",
    maxLevel: "{{xp}} XP · niveau maximum",
    locked: "Verrouillé",
    noHistory: "Aucune mission terminée pour l'instant. Vos tentatives apparaîtront ici.",
    stats: {
      xp: "XP",
      completed: "Missions",
      avg: "Score moyen",
      badges: "Badges",
    },
    tabs: {
      progress: "Progression",
      badges: "Badges",
      history: "Historique",
      ranking: "Classement",
    },
    cols: {
      date: "Date",
      mission: "Mission",
      score: "Score",
      time: "Durée",
    },
  },
  account: {
    loading: "Chargement…",
    joinTitle: "Rejoignez le classement mondial",
    joinText: "Créez un compte gratuit pour sauvegarder votre progression en ligne, comparer votre XP avec les autres et garder vos badges sur tous vos appareils.",
    github: "Se connecter avec GitHub",
    emailPlaceholder: "vous@exemple.fr",
    emailLink: "Recevoir un lien de connexion",
    emailSent: "Vérifiez votre boîte mail : nous vous avons envoyé un lien de connexion.",
    privacy: "Nous ne stockons qu'un nom d'utilisateur, vos résultats de mission et vos badges. Vous pouvez supprimer votre compte à tout moment.",
    username: "Nom d'utilisateur",
    usernameRule: "3 à 20 caractères : minuscules, chiffres et _",
    usernameTaken: "Ce nom d'utilisateur est déjà pris.",
    nameReserved: "Ce nom est réservé à l'équipe du jeu. Choisis-en un autre.",
    invalidName: "Ce nom contient des caractères invisibles. Choisis-en un autre.",
    authFailed: "La connexion n’a pas abouti. Réessaie.",
    profileBanned: "Ton compte ne peut plus modifier son profil.",
    usernameFree: 'Disponible',
    save: "Enregistrer",
    cancel: "Annuler",
    edit: "Modifier",
    syncing: "Synchronisation…",
    synced: "Progression enregistrée en ligne",
    signOut: "Se déconnecter",
    delete: "Supprimer le compte",
    confirmDelete: "Cliquez à nouveau pour supprimer votre compte et toutes vos données",
    photoChange: "Changer la photo",
    photoRemove: "Supprimer la photo",
    photoHint: "PNG, JPG ou WebP jusqu'à 5 Mo",
    photoUploading: "Envoi…",
    photoSignIn: "Connectez-vous pour ajouter une photo",
    avatarErr: {
      type: "Utilisez une image PNG, JPG, WebP ou GIF.",
      tooBig: "L'image est trop lourde. Choisissez-en une de moins de 5 Mo.",
      unreadable: "Impossible de lire cette image. Essayez un autre fichier.",
    },
  },
  ranking: {
    signIn: "Connectez-vous dans le profil ci-dessus pour apparaître au classement.",
    empty: "Personne n'a encore terminé de mission. Soyez le premier !",
    error: "Impossible de charger le classement. Réessayez plus tard.",
    player: "Joueur·se",
  },
  charts: {
    scoreTitle: "Scores dans le temps",
    scoreSummary_one: "{{count}} mission · moyenne {{avg}} %",
    scoreSummary_other: "{{count}} missions · moyenne {{avg}} %",
    noData: "Aucune mission sur cette période pour le moment.",
    range: "Période",
    scoreAria_one: "Graphique des scores : {{count}} mission, moyenne {{avg}} %. Utilisez les flèches pour lire chaque point.",
    scoreAria_other: "Graphique des scores : {{count}} missions, moyenne {{avg}} %. Utilisez les flèches pour lire chaque point.",
    ranges: {
      week: "1 semaine",
      month: "1 mois",
      year: "1 an",
      all: "Tout",
    },
    activityTitle: "Activité",
    activitySummary_one: "{{count}} jour actif sur les 6 derniers mois",
    activitySummary_other: "{{count}} jours actifs sur les 6 derniers mois",
    attempts_zero: "Aucune mission",
    attempts_one: "{{count}} mission",
    attempts_other: "{{count}} missions",
    less: "Moins",
    more: "Plus",
  },
  streak: {
    days_one: "{{count}} jour d’affilée",
    days_other: "{{count}} jours d’affilée",
    safe: "Vous avez déjà joué aujourd’hui. À demain !",
    atRisk: "Jouez une mission aujourd’hui pour garder votre série.",
    keepGoing_one: "🔥 {{count}} jour d’affilée : terminez une mission aujourd’hui pour continuer !",
    keepGoing_other: "🔥 {{count}} jours d’affilée : terminez une mission aujourd’hui pour continuer !",
    start: "Terminez une mission aujourd’hui pour lancer une série 🔥",
    best_one: "Meilleure série : {{count}} jour",
    best_other: "Meilleure série : {{count}} jours",
  },
  reward: {
    noXp: "Pas de nouvel XP : battez votre meilleur score pour en gagner.",
    levelUp: "Niveau supérieur ! Vous êtes maintenant Niveau {{level}} : {{title}}",
    streakUp_one: "{{count}} jour d’affilée !",
    streakUp_other: "{{count}} jours d’affilée ! Revenez demain pour continuer.",
    toNext: "Encore {{xp}} XP avant le Niveau {{level}}",
    nextBadge: "Prochain badge",
  },
  levels: {
    "0": "Stagiaire",
    "1": "Analyste junior",
    "2": "Analyste SOC I",
    "3": "Analyste SOC II",
    "4": "Analyste senior",
    "5": "Threat Hunter",
    "6": "Incident Responder",
    "7": "Detection Engineer",
    "8": "SOC Lead",
    "9": "Cyber Defender",
  },
  badges: {
    first_steps: {
      name: "Première garde",
      desc: "Terminez une mission avec au moins 60 %.",
    },
    perfect: {
      name: "Rapport parfait",
      desc: "Obtenez 100 % sur une mission.",
    },
    flawless: {
      name: "Sans faute",
      desc: "Obtenez 100 % dès votre premier essai sur une mission.",
    },
    speed: {
      name: "Réponse rapide",
      desc: "Obtenez 80 % ou plus en moins de 10 minutes.",
    },
    by_the_book: {
      name: "Dans les règles",
      desc: "Ouvrez le runbook avant toute action de confinement.",
    },
    contained: {
      name: "Confiné",
      desc: "Bloquez l’attaquant et le compte compromis dans la même mission.",
    },
    polyglot: {
      name: "Polyglotte",
      desc: "Terminez des missions dans deux langues différentes.",
    },
    cross_platform: {
      name: "Multiplateforme",
      desc: "Terminez des missions sous Windows, macOS et Linux.",
    },
    soc_track: {
      name: "Diplômé·e SOC",
      desc: "Obtenez 80 % ou plus sur chaque mission SOC.",
    },
    streak_3: {
      name: "Sur la lancée",
      desc: "Jouez des missions 3 jours d’affilée.",
    },
    streak_7: {
      name: "Semaine d’astreinte",
      desc: "Jouez des missions 7 jours d’affilée.",
    },
  },
  wikiNav: 'Pages',
}

export const wiki = {
  triage: {
    title: 'Manuel SOC : tri des alertes',
    body: `# Tri des alertes

Chaque alerte suit le même cycle : **choisir → comprendre → enquêter → décider → rapporter**.

## 1. Choisir la bonne alerte
1. Ne prenez que des alertes **Nouvelles** et non assignées. Ne travaillez jamais sur une alerte déjà prise par un collègue.
2. Triez par **sévérité** : critique, puis élevée, moyenne et faible.
3. À sévérité égale, prenez d’abord la **plus ancienne**. Une intrusion plus ancienne a eu plus de temps pour faire des dégâts.

## 2. Se l’approprier
Assignez-vous l’alerte et passez-la **En cours**, pour que l’équipe sache qu’elle est traitée.

## 3. Enquêter
Lisez la description puis confirmez les faits dans le **SIEM**. Vérifiez les indicateurs (IP, domaines, hashes) dans **Threat Intel**. Cherchez les personnes et les appareils dans l’**Annuaire**.

## 4. Décider
- **Vrai positif** : l’activité est malveillante ou viole une politique.
- **Faux positif** : l’activité est légitime. Expliquez *pourquoi*.

La sévérité fixe l’ordre de travail, pas le verdict.

## 5. Rapporter et fermer
Rédigez le rapport d’incident (voir *Rédiger un rapport d’incident*) et fermez l’alerte, ou escaladez-la.`,
  },
  siem: {
    title: 'Guide des requêtes SIEM',
    body: `# Guide des requêtes SIEM

Le SIEM collecte les logs de la passerelle VPN, du pare-feu, du proxy, du contrôleur de domaine, des serveurs de fichiers et de la passerelle mail.

## Syntaxe
| Exemple | Signification |
|---|---|
| \`src_ip=203.0.113.45\` | champ égal à la valeur |
| \`user=l.*\` | \`*\` est un joker |
| \`source=vpn outcome=failure\` | plusieurs termes = AND |
| \`user=admin OR user=root\` | l’un ou l’autre |
| \`NOT outcome=success\` | exclure |
| \`dst_port>1024\` | comparaison numérique (\`> < >= <=\`) |
| \`"payroll"\` | texte libre dans n’importe quel champ |

## Champs courants
- \`source\` : vpn, firewall, proxy, auth, fileserver, email
- \`user\`, \`src_ip\`, \`dst_ip\`, \`dst_port\`
- \`outcome\` (success / failure), \`action\` (allowed / denied)
- \`assigned_ip\` : IP interne attribuée par le VPN à une session

## Astuces
- Commencez large (une IP), puis affinez.
- Vérifiez toujours ce qui s’est passé **après** l’événement de l’alerte. Une connexion a-t-elle réussi ? Où est allée cette session ?
- Cliquez sur une valeur dans **Valeurs principales** pour l’ajouter à la recherche.`,
  },
  escalation: {
    title: 'Matrice d’escalade',
    body: `# Matrice d’escalade

Escaladez au **N2 d’astreinte** si l’un de ces points est vrai :
1. L’alerte indique une intrusion réelle qui nécessite une enquête approfondie.
2. Une remédiation est nécessaire au-delà du confinement N1 (réinitialisation de mot de passe, isolement d’un poste, suppression de malware).
3. Quelqu’un hors du SOC doit être prévenu (direction, clients, juridique).
4. Vous ne comprenez pas entièrement l’alerte. Demander vaut toujours mieux que deviner.

N’escaladez **pas** un vrai positif entièrement stoppé par un contrôle (par exemple une connexion bloquée par le pare-feu) et qui ne demande rien de plus. Documentez-le et fermez-le.

## Chaîne de contact
| Ordre | Qui | Quand |
|---|---|---|
| 1 | N2 d’astreinte | toujours en premier |
| 2 | N3 / Réponse à incident | N2 injoignable 30 min sur une alerte critique |
| 3 | Ingénieur SOC | problèmes d’outils : logs manquants, SIEM en panne |
| 4 | Responsable SOC | après les précédents, ou pour les questions d’équipe |

Pour escalader dans le Tableau de bord SOC, choisissez la personne dans le champ **Escalader à** du rapport d’incident.`,
  },
  reporting: {
    title: 'Rédiger un rapport d’incident',
    body: `# Rédiger un rapport d’incident

Les logs bruts sont supprimés au bout de quelques mois, mais les alertes sont conservées. **Le rapport est la trace permanente**, et c’est ce que le prochain analyste lit en premier.

Répondez aux cinq W :
- **Who (qui)** : utilisateurs et machines concernés.
- **What (quoi)** : ce qui s’est passé, étape par étape.
- **When (quand)** : heures de début et de fin (horodatages des logs, UTC).
- **Where (où)** : source et destination (IP, hôtes, URL).
- **Why (pourquoi)** : le raisonnement derrière votre verdict. La partie la plus importante.

Listez aussi les **indicateurs de compromission (IOC)** : IP, domaines, hashes, comptes, ainsi que les **actions déjà menées** (bloqué, compte verrouillé…).

Écrivez-le pour qu’une personne qui n’a pas vu l’alerte la comprenne en une minute.`,
  },
  terminal: {
    title: 'Aide-mémoire du terminal',
    body: `# Aide-mémoire du terminal

Les serveurs qui ne sont pas dans le SIEM s'analysent en **SSH**, avec des commandes Linux classiques. Voici celles que vous utiliserez le plus.

## Se connecter et se déplacer
| Commande | Ce qu'elle fait |
|---|---|
| \`ssh analyst@web-01.orbitae.example\` | ouvre une session sur un serveur |
| \`pwd\` | où suis-je ? |
| \`ls -lh\` | liste les fichiers avec taille, propriétaire et date |
| \`cd /var/log/nginx\` | entre dans un dossier (\`cd ..\` remonte, \`cd ~\` revient au dossier personnel) |
| \`exit\` | ferme la session |

## Lire des fichiers
| Commande | Ce qu'elle fait |
|---|---|
| \`cat fichier\` | affiche tout le fichier |
| \`head -n 20 fichier\` | les 20 premières lignes |
| \`tail -n 20 fichier\` | les 20 dernières lignes |
| \`wc -l fichier\` | compte les lignes |

## Chercher
| Commande | Ce qu'elle fait |
|---|---|
| \`grep 203.0.113.9 fichier\` | lignes qui contiennent le texte |
| \`grep -i union fichier\` | ignore majuscules et minuscules |
| \`grep -c motif fichier\` | compte seulement les lignes trouvées |
| \`grep -v healthz fichier\` | lignes qui ne correspondent **pas** |

\`grep -E 'UNION|SLEEP' fichier\` trouve l'un ou l'autre motif.

## Combiner avec des pipes
Le pipe \`|\` envoie la sortie d'une commande dans la suivante. Voici la ligne classique des « top talkers » : prendre le premier champ (l'IP), trier, compter les doublons, trier par nombre :

\`\`\`
awk '{print $1}' access.log | sort | uniq -c | sort -rn | head
\`\`\`

- \`awk '{print $1, $9}'\` affiche les champs 1 et 9 (séparés par des espaces).
- \`awk -F'"' '{print $6}'\` découpe sur les guillemets : dans un log web, le champ 6 est le User-Agent.
- \`awk '$9 == 500'\` ne garde que les lignes dont le 9e champ vaut 500.
- \`cut -d' ' -f1\` est une autre façon de prendre le premier champ.
- \`sort -u\` supprime les doublons, \`uniq -c\` les compte (après \`sort\`).

## État du système
| Commande | Ce qu'elle fait |
|---|---|
| \`ps aux\` | processus en cours |
| \`ss -tunap\` | connexions réseau et ports en écoute |
| \`last\` | qui s'est connecté, et d'où |
| \`crontab -l\` | tâches planifiées de l'utilisateur courant |
| \`sha256sum fichier\` | empreinte du fichier, à vérifier dans Threat Intel |

## Clavier
- **Tab** complète les commandes et les noms de fichiers.
- **Flèche haut / bas** parcourt les commandes précédentes.
- **Ctrl+L** efface l'écran, **Ctrl+C** annule la ligne.
- \`help\` liste toutes les commandes connues de ce terminal.

> Sur les serveurs de production, vous n'avez qu'un accès en lecture. Regardez, comptez, copiez les preuves dans le rapport : ne modifiez jamais rien.`,
  },
}
