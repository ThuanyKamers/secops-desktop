export default {
  hub: {
    title: 'Mission 2 : Des guillemets dans le suivi de colis',
    summary: 'Le portail de suivi des colis renvoie des erreurs. Ses logs ne sont pas dans le SIEM : connectez-vous au serveur web, lisez l’access log dans le terminal et trouvez qui est derrière.',
    skills: 'SSH · Terminal Linux · grep / awk / sort / uniq · Logs web · Injection SQL · Fuite de données',
  },
  alerts: {
    a2057: {
      title: 'Taux d’erreurs HTTP 5xx au-dessus du seuil sur track.orbitae.example',
      desc: '21,4 % des requêtes vers le portail de suivi (web-01) ont renvoyé HTTP 500 sur les 5 dernières minutes (seuil : 5 %). Règle : APM-WEB-012. Le log de l’application mentionne des erreurs SQL. Les logs du serveur web ne sont pas encore envoyés au SIEM : enquêtez sur l’hôte en suivant le runbook RB-WEB-01.',
    },
    a2058: {
      title: 'Le certificat TLS expire dans 14 jours',
      desc: 'Le certificat de vpn.orbitae.example expire le 2026-03-31. Le ticket de renouvellement est déjà ouvert auprès de l’IT.',
    },
    a2054: {
      title: 'Commande PowerShell encodée sur LPT-OPS-011',
      desc: 'L’EDR a signalé powershell.exe -enc lancé par une tâche planifiée.',
    },
    a2050: {
      title: 'Envoi massif depuis un nouveau domaine expéditeur',
      desc: '300 e-mails d’un domaine jamais vu vers customers@orbitae.example.',
    },
  },
  intel: {
    attacker: 'Adresse de VPS signalée pour des scans automatisés d’injection SQL (sqlmap) contre des boutiques et portails ces 60 derniers jours.',
    crawler: 'Robot d’indexation vérifié. Le DNS inverse correspond à l’opérateur. Pas malveillant.',
    home: 'Adresse d’accès internet résidentiel. Aucun signalement.',
  },
  wiki: {
    briefing: {
      title: 'Briefing de permanence : mardi 10:15 UTC',
      body: `# Briefing de permanence

Bonjour ! La supervision vient de lever une alerte **élevée** : le portail de suivi client **track.orbitae.example** répond avec des erreurs, et le log de l’application parle de SQL.

Ce portail tourne sur **web-01**, et ses logs **ne sont pas encore dans le SIEM** (ticket d’intégration INFRA-1182). Vous allez enquêter directement sur le serveur, comme pour tout système pas encore intégré : en **SSH**, avec le **Terminal**.

- Runbook de cette alerte : [RB-WEB-01 : Attaque d’application web](#rb-web-01)
- Peu à l’aise avec la ligne de commande ? [Aide-mémoire du terminal](#terminal-guide)
- Qui appeler : [Matrice d’escalade](#escalation)
- Que mettre dans le rapport : [Rédiger un rapport d’incident](#reporting)

Votre accès : utilisateur **analyst** sur **web-01.orbitae.example**, en lecture seule. Votre clé SSH est déjà installée.

Équipe du jour : **Lucas Sagás** (L2 de permanence), **Thuany Kamers** (SOC Engineer), **Davi Amorim** (L1, occupé par une alerte EDR).

Commencez par le **SOC Dashboard**.`,
    },
    runbook: {
      title: 'RB-WEB-01 : Attaque d’application web',
      body: `# RB-WEB-01 : Attaque d’application web

**S’applique à :** alertes WAF et APM sur les applications web publiques (erreurs, motifs d’injection, scanners).
**Objectif :** savoir qui attaque, comment, si cela a **réussi**, et contenir.

## Étape 1 : Prendre l’alerte
Dans le **SOC Dashboard**, assignez-vous l’alerte et passez-la **En cours**.

## Étape 2 : Se connecter au serveur
Ouvrez le **Terminal** et connectez-vous en SSH :

\`\`\`
ssh analyst@web-01.orbitae.example
\`\`\`

Lisez d’abord \`~/README.txt\` : il indique où sont les logs.

## Étape 3 : Lire le log du serveur web
Nginx écrit une ligne par requête dans \`/var/log/nginx/access.log\` :

\`\`\`
203.0.113.9 - - [17/Mar/2026:09:12:01 +0000] "GET /track?id=ORB-1234 HTTP/1.1" 200 1873 "-" "Mozilla/5.0 ..."
\`\`\`

| Champ (awk) | Signification |
|---|---|
| \`$1\` | IP du client |
| \`$4\` | date et heure (UTC) |
| \`$7\` | chemin demandé, avec la query string |
| \`$9\` | statut HTTP (200 OK, 404 introuvable, 500 erreur serveur) |
| \`$10\` | taille de la réponse en octets |
| dernier champ entre guillemets | User-Agent (navigateur ou outil) |

Les URL sont encodées : \`%27\` est une apostrophe \`'\`, \`%20\` un espace, \`%2C\` une virgule.

## Étape 4 : Trouver l’attaquant
1. **Qui parle le plus ?** Comptez les requêtes par IP. Le plus bavard n’est pas forcément l’attaquant : les health checks et les robots d’indexation font aussi du bruit.
2. **Cherchez des motifs d’attaque** dans les URL : \`UNION\`, \`SELECT\`, \`%27\`, \`ORDER BY\`, \`SLEEP\`. Puis voyez quelle IP les envoie.
3. Un seul \`%27\` d’un client qui a mal collé son numéro de suivi n’est pas une attaque. Des dizaines de payloads depuis une même IP, si.

\`\`\`
awk '{print $1}' access.log | sort | uniq -c | sort -rn | head
grep -i union access.log | awk '{print $1}' | sort | uniq -c
\`\`\`

## Étape 5 : Mesurer l’ampleur
Pour l’IP de l’attaquant, notez :
- **combien de requêtes** elle a envoyées aujourd’hui,
- la **première et la dernière requête** (fenêtre de temps),
- l’**outil**, d’après le User-Agent,
- la **page et le paramètre** visés par l’injection.

## Étape 6 : Est-ce que ça a marché ?
L’injection SQL a réussi si les requêtes injectées ont renvoyé des **données** :
- Des erreurs \`500\` signifient que la requête a cassé : l’attaquant tâtonne encore.
- Des réponses \`200\` à des payloads \`UNION SELECT\`, surtout bien plus **grosses** qu’une page normale (environ 1,9 Ko ici), signifient que la base a répondu. Regardez **quelle table** a été lue.

Le log de l’application (\`/var/log/track/app.log\`) et le code dans \`/srv/track/app/\` aident à le confirmer.

## Étape 7 : Contenir et escalader
1. Vérifiez l’IP dans **Threat Intel**, puis **bloquez-la** sur le **Firewall** périmétrique. Ne bloquez ni robots, ni clients, ni adresses internes.
2. Ne modifiez **rien** sur le serveur : votre accès est en lecture seule, et corriger le code est le travail des développeurs.
3. Si des données ont été exposées, c’est une **possible fuite de données** : escaladez au **L2 de permanence**. Il faudra peut-être prévenir les clients et le juridique.

Remplissez le rapport d’incident. Voir [Rédiger un rapport d’incident](#reporting).`,
    },
  },
  report: {
    verdict: 'Verdict',
    choose: 'Choisir…',
    tp: 'Vrai positif',
    fp: 'Faux positif',
    where: 'Où : IP source de l’attaquant',
    whereHint: 'ex. 192.0.2.10',
    requests: 'Combien de requêtes cette IP a-t-elle envoyées aujourd’hui ?',
    requestsHint: 'un nombre, compté dans access.log',
    tool: 'Outil d’attaque (d’après le User-Agent)',
    toolHint: 'ex. curl, Nikto…',
    target: 'Page et paramètre vulnérables',
    targetHint: 'ex. /search?q=',
    start: 'Quand : première requête de l’attaquant (UTC)',
    end: 'Quand : dernière requête de l’attaquant (UTC)',
    timeHint: 'HH:MM:SS',
    exposed: 'L’attaquant a-t-il obtenu des données ?',
    exposedYes: 'Oui : les requêtes injectées ont renvoyé des données',
    exposedNo: 'Non : toutes les tentatives d’injection ont échoué',
    table: 'Quelle table de la base l’attaquant a-t-il lue ?',
    tableHint: 'nom de la table, ou « aucune »',
    summary: 'Ce qui s’est passé et pourquoi (justification du verdict, IOC, actions menées)',
    summaryHint: 'Expliquez-le pour que le L2 comprenne le dossier en une minute.',
    escalate: 'Escalader à',
    noEscalation: 'Pas d’escalade : fermer l’alerte',
    toL2: 'Lucas Sagás (L2 de permanence)',
    toEngineer: 'Thuany Kamers (SOC Engineer)',
    toManager: 'Priya Nair (SOC Manager)',
  },
  grade: {
    assigned: { label: 'Vous vous êtes assigné l’alerte avant de la traiter.', tip: 'Prenez toujours l’alerte en charge d’abord, pour que personne ne fasse le travail en double.' },
    ssh: { label: 'Vous vous êtes connecté à web-01 en SSH.', tip: 'Dans le Terminal : ssh analyst@web-01.orbitae.example' },
    readLog: { label: 'Vous avez lu l’access log de nginx.', tip: 'Les preuves sont dans /var/log/nginx/access.log.' },
    count: { label: 'Vous avez compté les requêtes dans le terminal.', tip: 'Comptez au lieu de faire défiler : grep -c, wc -l ou sort | uniq -c.' },
    intel: { label: 'Vous avez vérifié l’IP de l’attaquant dans Threat Intel.', tip: 'Confirmez la réputation d’un indicateur avant d’agir.' },
    block: { label: 'Vous avez bloqué 203.0.113.77 sur le firewall.', tip: 'L’attaquant pouvait encore atteindre le portail.' },
    noWrongBlock: { label: 'Vous n’avez bloqué aucune IP légitime.', tip: 'Le robot (192.0.2.61) et le client qui s’est trompé (198.51.100.140) ne sont pas des attaquants.' },
    verdict: { label: 'Verdict : vrai positif.', tip: 'Des dizaines de payloads d’injection SQL avec un User-Agent sqlmap sont une vraie attaque.' },
    escalate: { label: 'Vous avez escaladé au L2 de permanence.', tip: 'Des données clients sont sorties de la base : c’est une possible fuite, que le L2 doit reprendre.' },
    where: { label: 'Où : l’IP de l’attaquant est dans le rapport.', tip: 'grep -i union access.log | awk \'{print $1}\' | sort | uniq -c désigne 203.0.113.77.' },
    requests: { label: 'Vous avez bien compté les requêtes de l’attaquant (91).', tip: 'grep -c 203.0.113.77 /var/log/nginx/access.log renvoie 91.' },
    tool: { label: 'Vous avez identifié l’outil : sqlmap.', tip: 'Le User-Agent des requêtes automatiques est sqlmap/1.8.3.' },
    target: { label: 'Vous avez nommé la page vulnérable : /track, paramètre id.', tip: 'Tous les payloads passent par /track?id=…' },
    when: { label: 'Quand : la fenêtre de temps est correcte.', tip: 'Première requête 10:02:11 (tests manuels au navigateur), dernière 10:07:44 (sqlmap qui extrait les données).' },
    exposed: { label: 'Vous avez vu que des données ont été renvoyées.', tip: 'Les requêtes UNION SELECT … FROM public.customers ont reçu HTTP 200 avec 48 à 61 Ko chacune, alors qu’une page normale fait 1,9 Ko.' },
    table: { label: 'Vous avez identifié la table : customers.', tip: 'Les 24 dernières requêtes ont lu email, full_name, phone et address FROM public.customers.' },
    why: { label: 'Le résumé explique le dossier.', tip: 'Écrivez au moins quelques phrases : ce qui s’est passé, pourquoi c’est malveillant, ce que vous avez déjà fait.' },
  },
}
