export default {
  hub: {
    title: 'Misión 2: Comillas en la casilla de seguimiento',
    summary: 'El portal de seguimiento de envíos está dando errores. Sus logs no están en el SIEM: conéctate al servidor web, lee el access log en el terminal y descubre quién está detrás.',
    skills: 'SSH · Terminal Linux · grep / awk / sort / uniq · Logs web · Inyección SQL · Exposición de datos',
  },
  alerts: {
    a2057: {
      title: 'Tasa de errores HTTP 5xx por encima del umbral en track.orbitae.example',
      desc: 'El 21,4 % de las peticiones al portal de seguimiento (web-01) devolvieron HTTP 500 en los últimos 5 minutos (umbral: 5 %). Regla: APM-WEB-012. El log de la aplicación menciona errores SQL. Los logs del servidor web aún no llegan al SIEM: investiga en el propio host siguiendo el runbook RB-WEB-01.',
    },
    a2058: {
      title: 'El certificado TLS caduca en 14 días',
      desc: 'El certificado de vpn.orbitae.example caduca el 2026-03-31. El ticket de renovación ya está abierto con TI.',
    },
    a2054: {
      title: 'Comando PowerShell codificado en LPT-OPS-011',
      desc: 'El EDR detectó powershell.exe -enc lanzado por una tarea programada.',
    },
    a2050: {
      title: 'Envío masivo desde un dominio remitente nuevo',
      desc: '300 correos de un dominio nunca visto a customers@orbitae.example.',
    },
  },
  intel: {
    attacker: 'Dirección de VPS denunciada por escaneos automáticos de inyección SQL (sqlmap) contra tiendas y portales en los últimos 60 días.',
    crawler: 'Rastreador de buscador verificado. El DNS inverso coincide con el operador. No es malicioso.',
    home: 'Dirección de banda ancha residencial. Sin denuncias.',
  },
  wiki: {
    briefing: {
      title: 'Briefing del turno: martes, 10:15 UTC',
      body: `# Briefing del turno

¡Buenos días! La monitorización acaba de abrir una alerta **alta**: el portal de seguimiento de clientes **track.orbitae.example** responde con errores y el log de la aplicación habla de SQL.

Ese portal corre en **web-01** y sus logs **todavía no están en el SIEM** (ticket de integración INFRA-1182). Vas a investigar directamente en el servidor, como hacemos con cualquier sistema sin integrar: por **SSH**, con el **Terminal**.

- Runbook de esta alerta: [RB-WEB-01: Ataque a aplicación web](#rb-web-01)
- ¿Poca experiencia con la línea de comandos? [Chuleta del terminal](#terminal-guide)
- A quién llamar: [Matriz de escalado](#escalation)
- Qué va en el informe: [Cómo redactar un informe](#reporting)

Tu acceso: usuario **analyst** en **web-01.orbitae.example**, solo lectura. Tu clave SSH ya está instalada.

Equipo hoy: **Lucas Sagás** (L2 de guardia), **Thuany Kamers** (SOC Engineer), **Davi Amorim** (L1, ocupado con una alerta del EDR).

Empieza por el **SOC Dashboard**.`,
    },
    runbook: {
      title: 'RB-WEB-01: Ataque a aplicación web',
      body: `# RB-WEB-01: Ataque a aplicación web

**Se aplica a:** alertas de WAF y APM en aplicaciones web públicas (errores, patrones de inyección, escáneres).
**Objetivo:** averiguar quién ataca, cómo, si **funcionó**, y contenerlo.

## Paso 1: Toma la alerta
En el **SOC Dashboard**, asígnate la alerta y ponla **En curso**.

## Paso 2: Conéctate al servidor
Abre el **Terminal** y conéctate por SSH:

\`\`\`
ssh analyst@web-01.orbitae.example
\`\`\`

Lee primero \`~/README.txt\`: indica dónde están los logs.

## Paso 3: Lee el log del servidor web
Nginx escribe una línea por petición en \`/var/log/nginx/access.log\`:

\`\`\`
203.0.113.9 - - [17/Mar/2026:09:12:01 +0000] "GET /track?id=ORB-1234 HTTP/1.1" 200 1873 "-" "Mozilla/5.0 ..."
\`\`\`

| Campo (awk) | Significado |
|---|---|
| \`$1\` | IP del cliente |
| \`$4\` | fecha y hora (UTC) |
| \`$7\` | ruta pedida, con la query string |
| \`$9\` | estado HTTP (200 OK, 404 no encontrado, 500 error del servidor) |
| \`$10\` | tamaño de la respuesta en bytes |
| último campo entre comillas | User-Agent (navegador o herramienta) |

Las URL van codificadas: \`%27\` es una comilla \`'\`, \`%20\` un espacio, \`%2C\` una coma.

## Paso 4: Encuentra al atacante
1. **¿Quién habla más?** Cuenta las peticiones por IP. El que más habla no es automáticamente el atacante: los health checks y los rastreadores de buscadores también hacen ruido.
2. **Busca patrones de ataque** en las URL: \`UNION\`, \`SELECT\`, \`%27\`, \`ORDER BY\`, \`SLEEP\`. Luego mira qué IP los envía.
3. Un único \`%27\` de un cliente que pegó mal su número de seguimiento no es un ataque. Decenas de payloads desde la misma IP sí.

\`\`\`
awk '{print $1}' access.log | sort | uniq -c | sort -rn | head
grep -i union access.log | awk '{print $1}' | sort | uniq -c
\`\`\`

## Paso 5: Delimita el alcance
Para la IP atacante, anota:
- **cuántas peticiones** envió hoy,
- **primera y última petición** (ventana de tiempo),
- la **herramienta**, según el User-Agent,
- la **página y el parámetro** donde inyecta.

## Paso 6: ¿Funcionó?
La inyección SQL tuvo éxito si las consultas inyectadas devolvieron **datos**:
- Los errores \`500\` indican que la consulta se rompió: el atacante sigue probando.
- Las respuestas \`200\` a payloads con \`UNION SELECT\`, sobre todo mucho **más grandes** que una página normal (unos 1,9 KB aquí), indican que la base de datos respondió. Mira **qué tabla** leyeron las consultas.

El log de la aplicación (\`/var/log/track/app.log\`) y el código en \`/srv/track/app/\` ayudan a confirmarlo.

## Paso 7: Contén y escala
1. Consulta la IP en **Threat Intel** y **bloquéala** en el **Firewall** perimetral. No bloquees rastreadores, clientes ni direcciones internas.
2. **No** cambies nada en el servidor: tu acceso es de solo lectura y corregir el código es tarea de los desarrolladores.
3. Si se expusieron datos, es una **posible brecha de datos**: escala al **L2 de guardia**. Puede que haya que avisar a clientes y al área legal.

Rellena el informe del caso. Consulta [Cómo redactar un informe](#reporting).`,
    },
  },
  report: {
    verdict: 'Veredicto',
    choose: 'Elige…',
    tp: 'Verdadero positivo',
    fp: 'Falso positivo',
    where: 'Dónde: IP de origen del atacante',
    whereHint: 'p. ej. 192.0.2.10',
    requests: '¿Cuántas peticiones envió esa IP hoy?',
    requestsHint: 'un número, contado en access.log',
    tool: 'Herramienta del ataque (según el User-Agent)',
    toolHint: 'p. ej. curl, Nikto…',
    target: 'Página y parámetro vulnerables',
    targetHint: 'p. ej. /search?q=',
    start: 'Cuándo: primera petición del atacante (UTC)',
    end: 'Cuándo: última petición del atacante (UTC)',
    timeHint: 'HH:MM:SS',
    exposed: '¿El atacante obtuvo datos?',
    exposedYes: 'Sí: las consultas inyectadas devolvieron datos',
    exposedNo: 'No: todos los intentos de inyección fallaron',
    table: '¿Qué tabla de la base de datos leyó el atacante?',
    tableHint: 'nombre de la tabla, o "ninguna"',
    summary: 'Qué pasó y por qué (razonamiento del veredicto, IOC, acciones realizadas)',
    summaryHint: 'Explícalo para que el L2 entienda el caso en un minuto.',
    escalate: 'Escalar a',
    noEscalation: 'Sin escalado: cerrar la alerta',
    toL2: 'Lucas Sagás (L2 de guardia)',
    toEngineer: 'Thuany Kamers (SOC Engineer)',
    toManager: 'Priya Nair (SOC Manager)',
  },
  grade: {
    assigned: { label: 'Te asignaste la alerta antes de trabajar en ella.', tip: 'Asume siempre la alerta primero, para que nadie duplique el trabajo.' },
    ssh: { label: 'Te conectaste a web-01 por SSH.', tip: 'En el Terminal: ssh analyst@web-01.orbitae.example' },
    readLog: { label: 'Leíste el access log de nginx.', tip: 'La evidencia está en /var/log/nginx/access.log.' },
    count: { label: 'Contaste las peticiones en el terminal.', tip: 'Cuenta en lugar de desplazarte: grep -c, wc -l o sort | uniq -c.' },
    intel: { label: 'Consultaste la IP del atacante en Threat Intel.', tip: 'Confirma la reputación de un indicador antes de actuar.' },
    block: { label: 'Bloqueaste 203.0.113.77 en el firewall.', tip: 'El atacante todavía podía llegar al portal.' },
    noWrongBlock: { label: 'No bloqueaste ninguna IP legítima.', tip: 'El rastreador (192.0.2.61) y el cliente que se equivocó (198.51.100.140) no son atacantes.' },
    verdict: { label: 'Veredicto: verdadero positivo.', tip: 'Decenas de payloads de inyección SQL con User-Agent de sqlmap son un ataque real.' },
    escalate: { label: 'Escalaste al L2 de guardia.', tip: 'Salieron datos de clientes de la base de datos: es una posible brecha y el L2 debe hacerse cargo.' },
    where: { label: 'Dónde: la IP del atacante está en el informe.', tip: 'grep -i union access.log | awk \'{print $1}\' | sort | uniq -c apunta a 203.0.113.77.' },
    requests: { label: 'Contaste bien las peticiones del atacante (91).', tip: 'grep -c 203.0.113.77 /var/log/nginx/access.log devuelve 91.' },
    tool: { label: 'Identificaste la herramienta: sqlmap.', tip: 'El User-Agent de las peticiones automáticas es sqlmap/1.8.3.' },
    target: { label: 'Indicaste la página vulnerable: /track, parámetro id.', tip: 'Todos los payloads van en /track?id=…' },
    when: { label: 'Cuándo: la ventana de tiempo es correcta.', tip: 'Primera petición 10:02:11 (pruebas manuales con navegador), última 10:07:44 (sqlmap extrayendo datos).' },
    exposed: { label: 'Viste que se devolvieron datos.', tip: 'Las peticiones UNION SELECT … FROM public.customers recibieron HTTP 200 con 48 a 61 KB cada una, mientras que una página normal ocupa 1,9 KB.' },
    table: { label: 'Identificaste la tabla: customers.', tip: 'Las últimas 24 peticiones leyeron email, full_name, phone y address FROM public.customers.' },
    why: { label: 'El resumen explica el caso.', tip: 'Escribe al menos unas frases: qué pasó, por qué es malicioso y qué hiciste ya.' },
  },
}
