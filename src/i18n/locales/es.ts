export const ui = {
  boot: {
    title: 'SecOps Desktop',
    subtitle: 'Un juego práctico de formación en ciberseguridad. Realiza tareas de seguridad reales en una estación de trabajo simulada, guiado por el mismo tipo de documentación que usan los equipos en su día a día.',
    chooseOs: 'Elige tu estación de trabajo',
    language: 'Idioma',
    footer: 'Proyecto de portafolio de Thuany Kamers',
    tag: "Simulador de entrenamiento SOC",
    status: "Sistemas en línea",
    feed: "Mapa de amenazas en vivo",
    boot: "Iniciar",
    stats: { missions: "Misiones", tracks: "Rutas profesionales", languages: "Idiomas" },
    os: { windows: 'Windows', macos: 'macOS', linux: 'Linux' },
  },
  seq: {
    title: "Iniciando estación {{os}}",
    granted: "Acceso concedido",
    skip: "Esc para saltar",
    secure: "Inicio de sesión seguro",
  },
  login: {
    user: 'Analista de Seguridad',
    signIn: 'Iniciar sesión',
    back: 'Cambiar de estación',
    or: "o",
    guest: "Continuar como invitado",
    guestHint: "El progreso como invitado se queda en este navegador y no aparece en el ranking.",
    switchAccount: "Usar otra cuenta",
  },
  apps: {
    missions: 'Centro de Formación',
    wiki: 'Wiki',
    soc: 'Panel del SOC',
    siem: 'SIEM',
    intel: 'Threat Intel',
    firewall: 'Firewall',
    directory: 'Directorio',
    profile: "Perfil",
    notes: 'Bloc de notas',
    terminal: 'Terminal',
    chat: "Chat",
    forum: "Foro",
    feedback: "Valoración",
  },
  window: { close: 'Cerrar', minimize: 'Minimizar', maximize: 'Maximizar' },
  mac: {
    about: "Acerca de este Mac",
    aboutApp: "Acerca de {{app}}",
    quit: "Salir de {{app}}",
    lock: "Bloquear pantalla",
    logOut: "Cerrar sesión…",
    file: "Archivo",
    edit: "Edición",
    view: "Visualización",
    window: "Ventana",
    help: "Ayuda",
    closeWindow: "Cerrar ventana",
    undo: "Deshacer",
    redo: "Rehacer",
    cut: "Cortar",
    copy: "Copiar",
    selectAll: "Seleccionar todo",
    enterFull: "Usar pantalla completa",
    exitFull: "Salir de pantalla completa",
    minimize: "Minimizar",
    zoom: "Zoom",
    helpWiki: "Ayuda de SecOps Desktop",
    aboutSub: "Estación de analista · Orbitae Logistics",
    aboutHost: "Equipo",
    aboutAgent: "Agente de seguridad",
    aboutAgentVal: "EDR activo",
    aboutNet: "Red",
    cc: { title: "Centro de control", wifi: "Wi-Fi", on: "Activado", off: "Desactivado", focus: "No molestar", display: "Pantalla", sound: "Sonido" },
  },
  linux: { launcher: "Lanzador de apps", search: "Buscar apps…", noMatch: "Ninguna app coincide", noWindows: "Sin ventanas" },
  taskbar: { start: 'Inicio', logout: 'Cerrar sesión', language: 'Idioma', switchOs: 'Cambiar sistema' },
  tracks: {
    soc: { name: 'Operaciones de Seguridad (SOC)', desc: 'Clasifica alertas, investiga en el SIEM, contén amenazas e informa.' },
    pentest: { name: 'Pruebas de Penetración', desc: 'Encuentra y explota debilidades antes que los atacantes.' },
    forensics: { name: 'Análisis Forense Digital', desc: 'Recupera evidencias de discos, memoria y logs.' },
    cloud: { name: 'Seguridad en la Nube', desc: 'Protege identidades, almacenamiento y cargas de trabajo en la nube.' },
    grc: { name: 'Gobierno, Riesgo y Cumplimiento', desc: 'Políticas, auditorías y evaluaciones de riesgo.' },
  },
  hub: {
    title: 'Centro de Formación',
    intro: 'Bienvenido/a a Orbitae Logistics. Elige una misión. Cada una llega como el trabajo real: un ticket, un runbook en la Wiki y las herramientas de tu escritorio.',
    comingSoon: 'Próximamente',
    start: 'Iniciar misión',
    restart: 'Reiniciar',
    resume: 'Continuar',
    abandon: 'Abandonar misión',
    difficulty: 'Dificultad',
    best: 'Mejor puntuación: {{score}}%',
    active: 'Misión activa',
    openBriefing: 'Abrir briefing',
    confirmRestart: 'Reiniciar borra el progreso de esta misión. Haz clic otra vez para confirmar.',
  },
  noMission: 'No hay ninguna misión activa. Empieza una en el Centro de Formación.',
  roles: { l1: 'Analista SOC N1', l2: 'Analista SOC N2 (de guardia)', engineer: 'Ingeniero SOC', manager: 'Responsable del SOC', you: 'Tú (N1)' },
  presence: { online: 'conectado', offline: 'desconectado' },
  severity: { critical: 'Crítica', high: 'Alta', medium: 'Media', low: 'Baja' },
  status: { new: 'Nueva', in_progress: 'En curso', closed: 'Cerrada' },
  verdict: { true_positive: 'Verdadero positivo', false_positive: 'Falso positivo' },
  soc: {
    queue: 'Cola de alertas',
    filters: { all: 'Todas', new: 'Nuevas', mine: 'Asignadas a mí', open: 'Abiertas' },
    cols: { id: 'ID', title: 'Alerta', severity: 'Severidad', status: 'Estado', assignee: 'Responsable', time: 'Hora (UTC)' },
    unassigned: 'Sin asignar',
    you: 'Tú',
    select: 'Selecciona una alerta para ver sus detalles.',
    source: 'Origen',
    verdict: 'Veredicto',
    description: 'Descripción',
    assignToMe: 'Asignármela',
    startWork: 'Marcar En curso',
    writeReport: 'Redactar informe y cerrar',
    notMine: 'Asígnate la alerta para trabajar en ella.',
    team: 'Equipo de guardia',
    reportTitle: 'Informe del caso: {{id}}',
    submit: 'Enviar informe y cerrar alerta',
    cancel: 'Cancelar',
    missingVerdict: 'Elige un veredicto antes de enviar.',
    escalatedTo: 'Escalada a {{name}}',
    closedBy: 'Cerrada con veredicto: {{verdict}}',
  },
  siem: {
    placeholder: 'Busca, p. ej. src_ip=203.0.113.45 AND outcome=failure',
    search: 'Buscar',
    from: 'Desde',
    to: 'Hasta',
    results_one: '{{count}} evento',
    results_other: '{{count}} eventos',
    fields: 'Valores más frecuentes',
    noResults: 'Ningún evento coincide con esta búsqueda.',
    error: 'Error en la consulta: {{msg}}',
    help: 'Guía de consultas',
    clear: 'Limpiar',
    pickField: 'Haz clic en un valor para añadirlo a la búsqueda.',
    examples: 'Escribe una consulta y pulsa Buscar. Algunos ejemplos:',
  },
  intel: {
    placeholder: 'Dirección IP, dominio, URL o hash',
    lookup: 'Consultar',
    score: 'Puntuación de riesgo',
    malicious: 'Malicioso',
    suspicious: 'Sospechoso',
    clean: 'Sin actividad maliciosa conocida',
    tags: 'Etiquetas',
    reports: 'Denuncias de la comunidad',
    asn: 'Red (ASN)',
    country: 'País',
    firstSeen: 'Visto por primera vez',
    notFound: 'No hay registros de inteligencia para "{{q}}".',
    intro: 'Comprueba la reputación de un indicador antes de actuar.',
  },
  firewall: {
    title: 'Lista de bloqueo del perímetro (fw-core-01)',
    intro: 'El tráfico entrante y saliente de estas direcciones se descarta en el perímetro.',
    placeholder: 'Dirección IPv4 a bloquear',
    block: 'Bloquear',
    unblock: 'Desbloquear',
    invalid: 'Introduce una dirección IPv4 válida.',
    internal: 'Es una dirección interna (privada). Bloquearla en el perímetro no sirve de nada y puede ocultar el problema.',
    empty: 'No hay direcciones bloqueadas.',
    since: 'Añadida',
    preexisting: 'regla existente',
    now: 'ahora mismo',
  },
  directory: {
    search: 'Buscar personas',
    cols: { name: 'Nombre', user: 'Usuario', dept: 'Departamento', location: 'Ubicación', device: 'Dispositivo', status: 'Cuenta' },
    lock: 'Bloquear cuenta',
    unlock: 'Desbloquear',
    locked: 'Bloqueada',
    active: 'Activa',
    details: 'Detalles',
    email: 'Correo',
    title: 'Puesto',
    lockNote: 'Bloquear cierra todas las sesiones del usuario (VPN incluida) e impide nuevos inicios de sesión hasta que TI restablezca la contraseña.',
  },
  result: {
    title: 'Revisión del turno',
    score: 'Puntuación: {{score}} / {{max}} ({{pct}}%)',
    great: 'Excelente trabajo. Este es el informe que un N2 quiere recibir.',
    good: 'Buen trabajo. Revisa los puntos de abajo para completarlo.',
    low: 'Faltaron algunos pasos clave. Vuelve a leer el runbook e inténtalo de nuevo.',
    back: 'Volver al Centro de Formación',
    retry: 'Repetir misión',
    done: 'Hecho',
    missed: 'Faltó',
    newBadges: "Nuevas insignias desbloqueadas",
    profile: "Ver perfil",
  },
  terminal: { output: 'Salida del terminal', input: 'Línea de comandos' },
  community: {
    "mod": "mod",
    "modHint": "Moderadora del juego",
    "edited": "editado",
    "loading": "Cargando…",
    "loadError": "No se pudo contactar con el servidor. Inténtalo de nuevo en un momento.",
    "signInToPost": "Los invitados pueden leer. Inicia sesión para publicar.",
    "signIn": "Iniciar sesión",
    "edit": "Editar",
    "delete": "Eliminar",
    "confirmDelete": "Clic para eliminar",
    "ban": "Bloquear",
    "unban": "Desbloquear",
    "confirmBan": "Clic para bloquear",
    "confirmUnban": "Clic para desbloquear",
    "save": "Guardar",
    "cancel": "Cancelar",
    "editPlaceholder": "Edita tu texto",
    "charsLeft_one": "Queda {{count}} carácter",
    "charsLeft_other": "Quedan {{count}} caracteres",
    "errors": {
      "rate_limited": "Estás publicando demasiado rápido. Espera un momento e inténtalo de nuevo.",
      "banned": "Tu cuenta ya no puede publicar aquí.",
      "thread_locked": "Este hilo está cerrado y no admite respuestas nuevas.",
      "invalid_text": "Ese texto tiene caracteres invisibles o que invierten la dirección, o nada visible. Escríbelo de nuevo.",
      "not_moderator": "Solo la moderación puede hacer eso.",
      "failed": "No funcionó. Revisa tu conexión e inténtalo de nuevo."
    }
  },
  chat: {
    "rooms": "Canales",
    "room": {
      "general": "general",
      "help": "ayuda",
      "offtopic": "off-topic"
    },
    "topic": {
      "general": "Habla con otros analistas",
      "help": "¿Atascado en una misión? Pregunta aquí, sin destripar la solución",
      "offtopic": "Otros temas de seguridad y carrera"
    },
    "empty": "Aún no hay mensajes. Saluda.",
    "placeholder": "Mensaje en #{{room}}",
    "send": "Enviar"
  },
  forum: {
    "categories": "Categorías",
    "all": "Todos los hilos",
    "allDesc": "Preguntas, consejos y sugerencias de los jugadores",
    "cat": {
      "general": "General",
      "help": "Ayuda",
      "missions": "Misiones",
      "feedback": "Sugerencias"
    },
    "catDesc": {
      "general": "Seguridad, herramientas y carrera",
      "help": "Preguntas sobre el juego y cómo usarlo",
      "missions": "Habla de una misión. Avisa en el título si hay spoilers",
      "feedback": "Ideas y errores del juego"
    },
    "newThread": "Nuevo hilo",
    "newTitle": "Crear un hilo",
    "back": "Volver",
    "category": "Categoría",
    "titleLabel": "Título",
    "titlePlaceholder": "Resume tu pregunta en una línea",
    "titleRule": "El título necesita de {{min}} a {{max}} caracteres.",
    "bodyPlaceholder": "Cuenta qué probaste y dónde te atascaste. Solo texto.",
    "guidelines": "Sé amable, habla del juego y nunca publiques contraseñas, claves ni datos personales reales.",
    "publish": "Publicar",
    "empty": "Aún no hay hilos aquí. Crea el primero.",
    "gone": "Este hilo fue eliminado.",
    "pinned": "Fijado",
    "locked": "Cerrado",
    "pin": "Fijar",
    "unpin": "Desfijar",
    "lock": "Cerrar",
    "unlock": "Reabrir",
    "replies_one": "{{count}} respuesta",
    "replies_other": "{{count}} respuestas",
    "reply": "Responder",
    "replyPlaceholder": "Escribe una respuesta"
  },
  notes: {
    placeholder: 'Apunta IPs, usuarios, horas y todo lo que encuentres. Las notas se guardan en este navegador.',
    clear: 'Borrar',
    confirmClear: 'Haz clic otra vez para borrarlo todo.',
    saved: 'Guardado',
    chars: '{{count}} caracteres',
  },
  feedback: {
    title: "Valora SecOps Desktop",
    subtitle: "Cuéntame qué te parece el juego. Tu valoración me ayuda a mejorarlo.",
    starsLabel: "Tu valoración",
    pick: "Elige de 1 a 5 estrellas",
    commentLabel: "Comentario",
    optional: "opcional",
    commentPlaceholder: "¿Qué te gustó? ¿Qué cambiarías o añadirías?",
    private: "Solo la autora puede leer las valoraciones.",
    send: "Enviar valoración",
    update: "Actualizar valoración",
    sending: "Enviando…",
    thanks: "¡Gracias por tu valoración!",
    edit: "Editar",
    delete: "Eliminar",
    confirmDelete: "Haz clic otra vez para eliminar tu valoración",
    tooSoon: "Acabas de guardar tu valoración. Espera unos segundos antes de cambiarla.",
    saveError: "No se pudo guardar tu valoración. Inténtalo más tarde.",
    signInText: "Inicia sesión para valorar el proyecto. Una valoración por cuenta, y puedes cambiarla cuando quieras.",
    otherSignIn: "Otras formas de entrar",
    repoTitle: "¿Te gusta? Dale una estrella al repositorio",
    repoText: "Una estrella en GitHub ayuda a que otras personas encuentren el proyecto.",
    repoButton: "Estrella en GitHub",
    tabRate: "Mi valoración",
    tabReceived: "Recibidas",
    noneYet: "Aún no hay valoraciones.",
    loadError: "No se pudieron cargar las valoraciones.",
    count_one: "{{count}} valoración",
    count_other: "{{count}} valoraciones",
    comments_one: "{{count}} comentario",
    comments_other: "{{count}} comentarios",
    filter: "Mostrar solo valoraciones de {{n}} estrellas",
    noComment: "Sin comentario",
    levels: { 1: "No es para mí", 2: "Podría mejorar", 3: "Bueno", 4: "Muy bueno", 5: "Me encantó" },
  },
  profile: {
    defaultName: "Analista",
    nameLabel: "Nombre visible",
    level: "Nivel {{level}}",
    xpLabel: "Progreso hasta el siguiente nivel",
    xpToNext: "{{xp}} / {{next}} XP",
    maxLevel: "{{xp}} XP · nivel máximo",
    locked: "Bloqueada",
    noHistory: "Aún no has terminado ninguna misión. Tus intentos aparecerán aquí.",
    stats: {
      xp: "XP",
      completed: "Misiones",
      avg: "Nota media",
      badges: "Insignias",
    },
    tabs: {
      progress: "Progreso",
      badges: "Insignias",
      history: "Historial",
      ranking: "Ranking",
    },
    cols: {
      date: "Fecha",
      mission: "Misión",
      score: "Nota",
      time: "Tiempo",
    },
  },
  account: {
    loading: "Cargando…",
    joinTitle: "Únete al ranking global",
    joinText: "Crea una cuenta gratuita para guardar tu progreso online, comparar tu XP con otros jugadores y conservar tus insignias en cualquier dispositivo.",
    github: "Entrar con GitHub",
    emailPlaceholder: "tu@ejemplo.com",
    emailLink: "Enviarme un enlace de acceso",
    emailSent: "Revisa tu correo: te enviamos un enlace de acceso.",
    privacy: "Solo guardamos un nombre de usuario, los resultados de tus misiones y tus insignias. Puedes eliminar tu cuenta cuando quieras.",
    username: "Nombre de usuario",
    usernameRule: "De 3 a 20 caracteres: minúsculas, números y _",
    usernameTaken: "Ese nombre de usuario ya está en uso.",
    nameReserved: "Ese nombre está reservado para el equipo del juego. Elige otro.",
    invalidName: "Ese nombre tiene caracteres invisibles. Elige otro.",
    authFailed: "El inicio de sesión no terminó. Inténtalo de nuevo.",
    profileBanned: "Tu cuenta ya no puede cambiar su perfil.",
    usernameFree: 'Disponible',
    save: "Guardar",
    cancel: "Cancelar",
    edit: "Editar",
    syncing: "Sincronizando…",
    synced: "Progreso guardado online",
    signOut: "Cerrar sesión",
    delete: "Eliminar cuenta",
    confirmDelete: "Haz clic de nuevo para eliminar tu cuenta y todos tus datos",
    photoChange: "Cambiar foto",
    photoRemove: "Quitar foto",
    photoHint: "PNG, JPG o WebP de hasta 5 MB",
    photoUploading: "Subiendo…",
    photoSignIn: "Inicia sesión para añadir una foto",
    avatarErr: {
      type: "Usa una imagen PNG, JPG, WebP o GIF.",
      tooBig: "La imagen es demasiado grande. Elige una de menos de 5 MB.",
      unreadable: "No se pudo leer esta imagen. Prueba con otro archivo.",
    },
  },
  ranking: {
    signIn: "Inicia sesión en el perfil de arriba para aparecer en el ranking.",
    empty: "Nadie ha terminado una misión todavía. ¡Sé el primero!",
    error: "No se pudo cargar el ranking. Inténtalo más tarde.",
    player: "Jugador/a",
  },
  charts: {
    scoreTitle: "Notas a lo largo del tiempo",
    scoreSummary_one: "{{count}} misión · media {{avg}}%",
    scoreSummary_other: "{{count}} misiones · media {{avg}}%",
    noData: "Aún no hay misiones en este periodo.",
    range: "Periodo",
    scoreAria_one: "Gráfico de notas: {{count}} misión, media {{avg}}%. Usa las flechas para leer cada punto.",
    scoreAria_other: "Gráfico de notas: {{count}} misiones, media {{avg}}%. Usa las flechas para leer cada punto.",
    ranges: {
      week: "1 semana",
      month: "1 mes",
      year: "1 año",
      all: "Todo",
    },
    activityTitle: "Actividad",
    activitySummary_one: "{{count}} día activo en los últimos 6 meses",
    activitySummary_other: "{{count}} días activos en los últimos 6 meses",
    attempts_zero: "Ninguna misión",
    attempts_one: "{{count}} misión",
    attempts_other: "{{count}} misiones",
    less: "Menos",
    more: "Más",
  },
  streak: {
    days_one: "Racha de {{count}} día",
    days_other: "Racha de {{count}} días",
    safe: "Ya jugaste hoy. ¡Hasta mañana!",
    atRisk: "Juega una misión hoy para mantener tu racha.",
    keepGoing_one: "🔥 Racha de {{count}} día: ¡termina una misión hoy para mantenerla!",
    keepGoing_other: "🔥 Racha de {{count}} días: ¡termina una misión hoy para mantenerla!",
    start: "Termina una misión hoy para empezar una racha 🔥",
    best_one: "Mejor racha: {{count}} día",
    best_other: "Mejor racha: {{count}} días",
  },
  reward: {
    noXp: "Sin XP nuevo: supera tu mejor nota para ganar más.",
    levelUp: "¡Subiste de nivel! Ahora eres Nivel {{level}}: {{title}}",
    streakUp_one: "¡Racha de {{count}} día!",
    streakUp_other: "¡Racha de {{count}} días! Vuelve mañana para seguir.",
    toNext: "Te faltan {{xp}} XP para el Nivel {{level}}",
    nextBadge: "Próxima insignia",
  },
  levels: {
    "0": "Becario/a",
    "1": "Analista Junior",
    "2": "Analista SOC I",
    "3": "Analista SOC II",
    "4": "Analista Sénior",
    "5": "Threat Hunter",
    "6": "Incident Responder",
    "7": "Detection Engineer",
    "8": "SOC Lead",
    "9": "Cyber Defender",
  },
  badges: {
    first_steps: {
      name: "Primer turno",
      desc: "Termina cualquier misión con al menos un 60%.",
    },
    perfect: {
      name: "Informe perfecto",
      desc: "Saca un 100% en una misión.",
    },
    flawless: {
      name: "Impecable",
      desc: "Saca un 100% en tu primer intento de una misión.",
    },
    speed: {
      name: "Respuesta rápida",
      desc: "Saca un 80% o más en menos de 10 minutos.",
    },
    by_the_book: {
      name: "Según el manual",
      desc: "Abre el runbook antes de cualquier acción de contención.",
    },
    contained: {
      name: "Contenido",
      desc: "Bloquea al atacante y la cuenta comprometida en la misma misión.",
    },
    polyglot: {
      name: "Políglota",
      desc: "Termina misiones en dos idiomas distintos.",
    },
    cross_platform: {
      name: "Multiplataforma",
      desc: "Termina misiones en Windows, macOS y Linux.",
    },
    soc_track: {
      name: "Graduado/a en SOC",
      desc: "Saca un 80% o más en todas las misiones de SOC.",
    },
    streak_3: {
      name: "En racha",
      desc: "Juega misiones 3 días seguidos.",
    },
    streak_7: {
      name: "Semana de guardia",
      desc: "Juega misiones 7 días seguidos.",
    },
  },
  wikiNav: 'Páginas',
}

export const wiki = {
  triage: {
    title: 'Manual del SOC: clasificación de alertas',
    body: `# Clasificación de alertas

Cada alerta sigue el mismo ciclo: **elegir → entender → investigar → decidir → informar**.

## 1. Elige la alerta correcta
1. Toma solo alertas **Nuevas** y sin asignar. Nunca trabajes en una alerta que ya tiene un compañero.
2. Ordena por **severidad**: crítica, luego alta, media y baja.
3. Con la misma severidad, toma primero la **más antigua**. Una intrusión más antigua ha tenido más tiempo para causar daño.

## 2. Hazte cargo
Asígnate la alerta y márcala **En curso**, para que el equipo sepa que alguien la está tratando.

## 3. Investiga
Lee la descripción y confirma los hechos en el **SIEM**. Comprueba los indicadores (IPs, dominios, hashes) en **Threat Intel**. Busca personas y dispositivos en el **Directorio**.

## 4. Decide
- **Verdadero positivo**: la actividad es maliciosa o viola una política.
- **Falso positivo**: la actividad es legítima. Explica *por qué*.

La severidad marca el orden de trabajo, no el veredicto.

## 5. Informa y cierra
Redacta el informe del caso (ver *Cómo redactar un informe*) y cierra la alerta, o escálala.`,
  },
  siem: {
    title: 'Guía de consultas del SIEM',
    body: `# Guía de consultas del SIEM

El SIEM recoge logs del gateway VPN, firewall, proxy, controlador de dominio, servidores de ficheros y pasarela de correo.

## Sintaxis
| Ejemplo | Significado |
|---|---|
| \`src_ip=203.0.113.45\` | campo igual a valor |
| \`user=l.*\` | \`*\` es comodín |
| \`source=vpn outcome=failure\` | varios términos = AND |
| \`user=admin OR user=root\` | uno u otro |
| \`NOT outcome=success\` | excluir |
| \`dst_port>1024\` | comparación numérica (\`> < >= <=\`) |
| \`"payroll"\` | texto libre en cualquier campo |

## Campos habituales
- \`source\`: vpn, firewall, proxy, auth, fileserver, email
- \`user\`, \`src_ip\`, \`dst_ip\`, \`dst_port\`
- \`outcome\` (success / failure), \`action\` (allowed / denied)
- \`assigned_ip\`: IP interna que la VPN asigna a una sesión

## Consejos
- Empieza amplio (una IP) y luego acota.
- Comprueba siempre qué pasó **después** del evento de la alerta. ¿Algún inicio de sesión tuvo éxito? ¿A dónde fue esa sesión?
- Haz clic en un valor de **Valores más frecuentes** para añadirlo a la búsqueda.`,
  },
  escalation: {
    title: 'Matriz de escalado',
    body: `# Matriz de escalado

Escala al **N2 de guardia** cuando se cumpla cualquiera de estos puntos:
1. La alerta indica una intrusión real que requiere una investigación más profunda.
2. Hace falta remediar más allá de la contención del N1 (cambio de contraseña, aislar un equipo, eliminar malware).
3. Hay que avisar a alguien fuera del SOC (dirección, clientes, legal).
4. No entiendes del todo la alerta. Preguntar siempre es mejor que adivinar.

**No** escales un verdadero positivo que un control detuvo por completo (por ejemplo, una conexión bloqueada por el firewall) y que no necesita nada más. Documéntalo y ciérralo.

## Cadena de contacto
| Orden | Quién | Cuándo |
|---|---|---|
| 1 | N2 de guardia | siempre primero |
| 2 | N3 / Respuesta a Incidentes | N2 sin responder 30 min en una alerta crítica |
| 3 | Ingeniero SOC | problemas de herramientas: faltan logs, SIEM caído |
| 4 | Responsable del SOC | después de los anteriores, o por temas de personal |

Para escalar en el Panel del SOC, elige a la persona en el campo **Escalar a** del informe del caso.`,
  },
  reporting: {
    title: 'Cómo redactar un informe',
    body: `# Cómo redactar un informe

Los logs en bruto se borran a los pocos meses, pero las alertas se conservan. **El informe es el registro permanente**, y es lo primero que lee el siguiente analista.

Responde a las cinco W:
- **Who (quién)**: usuarios y equipos implicados.
- **What (qué)**: qué ocurrió, paso a paso.
- **When (cuándo)**: hora de inicio y fin (usa las marcas de tiempo de los logs, UTC).
- **Where (dónde)**: origen y destino (IPs, hosts, URLs).
- **Why (por qué)**: el razonamiento detrás de tu veredicto. La parte más importante.

Incluye también los **indicadores de compromiso (IOCs)**: IPs, dominios, hashes, cuentas, y las **acciones ya tomadas** (bloqueado, cuenta bloqueada...).

Escríbelo para que alguien que no ha visto la alerta lo entienda en un minuto.`,
  },
  terminal: {
    title: 'Chuleta del terminal',
    body: `# Chuleta del terminal

Los servidores que no están en el SIEM se investigan por **SSH**, con comandos Linux de siempre. Estos son los que más vas a usar.

## Conectarse y moverse
| Comando | Qué hace |
|---|---|
| \`ssh analyst@web-01.orbitae.example\` | abre una sesión en un servidor |
| \`pwd\` | ¿dónde estoy? |
| \`ls -lh\` | lista archivos con tamaño, propietario y fecha |
| \`cd /var/log/nginx\` | entra en una carpeta (\`cd ..\` sube, \`cd ~\` vuelve a casa) |
| \`exit\` | cierra la sesión |

## Leer archivos
| Comando | Qué hace |
|---|---|
| \`cat archivo\` | muestra el archivo entero |
| \`head -n 20 archivo\` | primeras 20 líneas |
| \`tail -n 20 archivo\` | últimas 20 líneas |
| \`wc -l archivo\` | cuenta líneas |

## Buscar
| Comando | Qué hace |
|---|---|
| \`grep 203.0.113.9 archivo\` | líneas que contienen el texto |
| \`grep -i union archivo\` | ignora mayúsculas y minúsculas |
| \`grep -c patrón archivo\` | solo cuenta las líneas que coinciden |
| \`grep -v healthz archivo\` | líneas que **no** coinciden |

\`grep -E 'UNION|SLEEP' archivo\` encuentra cualquiera de los dos patrones.

## Combinar con tuberías
La tubería \`|\` pasa la salida de un comando al siguiente. Esta es la línea clásica de los "top talkers": toma el primer campo (la IP), ordena, cuenta repeticiones y ordena por la cuenta:

\`\`\`
awk '{print $1}' access.log | sort | uniq -c | sort -rn | head
\`\`\`

- \`awk '{print $1, $9}'\` muestra los campos 1 y 9 (separados por espacios).
- \`awk -F'"' '{print $6}'\` separa por comillas: en un log web, el campo 6 es el User-Agent.
- \`awk '$9 == 500'\` deja solo las líneas cuyo 9.º campo es 500.
- \`cut -d' ' -f1\` es otra forma de sacar el primer campo.
- \`sort -u\` quita duplicados, \`uniq -c\` los cuenta (después de \`sort\`).

## Estado del sistema
| Comando | Qué hace |
|---|---|
| \`ps aux\` | procesos en ejecución |
| \`ss -tunap\` | conexiones de red y puertos en escucha |
| \`last\` | quién inició sesión y desde dónde |
| \`crontab -l\` | tareas programadas del usuario actual |
| \`sha256sum archivo\` | hash del archivo, para buscarlo en Threat Intel |

## Teclado
- **Tab** completa comandos y nombres de archivo.
- **Flecha arriba / abajo** recorre los comandos anteriores.
- **Ctrl+L** limpia la pantalla, **Ctrl+C** cancela la línea.
- \`help\` lista todos los comandos que conoce este terminal.

> En los servidores de producción solo tienes acceso de lectura. Mira, cuenta y copia las evidencias al informe: nunca cambies nada.`,
  },
}
