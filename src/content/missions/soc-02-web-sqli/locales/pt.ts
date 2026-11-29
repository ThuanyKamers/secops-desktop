export default {
  hub: {
    title: 'Missão 2: Aspas na caixa de rastreio',
    summary: 'O portal de rastreio de encomendas está dando erro. Os logs dele não estão no SIEM: conecte no servidor web, leia o access log no terminal e descubra quem está por trás.',
    skills: 'SSH · Terminal Linux · grep / awk / sort / uniq · Logs web · SQL injection · Exposição de dados',
  },
  alerts: {
    a2057: {
      title: 'Taxa de erros HTTP 5xx acima do limite em track.orbitae.example',
      desc: '21,4% das requisições ao portal de rastreio (web-01) retornaram HTTP 500 nos últimos 5 minutos (limite: 5%). Regra: APM-WEB-012. O log da aplicação menciona erros de SQL. Os logs do servidor web ainda não vão para o SIEM: investigue no próprio host seguindo o runbook RB-WEB-01.',
    },
    a2058: {
      title: 'Certificado TLS expira em 14 dias',
      desc: 'O certificado de vpn.orbitae.example expira em 2026-03-31. O chamado de renovação já está aberto com a TI.',
    },
    a2054: {
      title: 'Comando PowerShell codificado no LPT-OPS-011',
      desc: 'O EDR sinalizou powershell.exe -enc iniciado por uma tarefa agendada.',
    },
    a2050: {
      title: 'Envio em massa de domínio remetente novo',
      desc: '300 e-mails de um domínio nunca visto para customers@orbitae.example.',
    },
  },
  intel: {
    attacker: 'Endereço de VPS denunciado por varreduras automáticas de SQL injection (sqlmap) contra lojas e portais nos últimos 60 dias.',
    crawler: 'Crawler de buscador verificado. O DNS reverso confere com a empresa. Não é malicioso.',
    home: 'Endereço de banda larga residencial. Nenhuma denúncia.',
  },
  wiki: {
    briefing: {
      title: 'Briefing do turno: terça, 10:15 UTC',
      body: `# Briefing do turno

Bom dia! O monitoramento acabou de abrir um alerta **alto**: o portal de rastreio de clientes **track.orbitae.example** está respondendo com erros, e o log da aplicação fala de SQL.

Esse portal roda no **web-01**, e os logs dele **ainda não estão no SIEM** (chamado de integração INFRA-1182). Você vai investigar direto no servidor, como fazemos com todo sistema que ainda não foi integrado: por **SSH**, no **Terminal**.

- Runbook deste alerta: [RB-WEB-01: Ataque a aplicação web](#rb-web-01)
- Pouca experiência com linha de comando? [Guia rápido do terminal](#terminal-guide)
- Quem acionar: [Matriz de escalonamento](#escalation)
- O que vai no relatório: [Como escrever um relatório](#reporting)

Seu acesso: usuário **analyst** em **web-01.orbitae.example**, somente leitura. Sua chave SSH já está instalada.

Equipe hoje: **Lucas Sagás** (L2 de plantão), **Thuany Kamers** (SOC Engineer), **Davi Amorim** (L1, ocupado com um alerta do EDR).

Comece pelo **SOC Dashboard**.`,
    },
    runbook: {
      title: 'RB-WEB-01: Ataque a aplicação web',
      body: `# RB-WEB-01: Ataque a aplicação web

**Vale para:** alertas de WAF e APM em aplicações web públicas (erros, padrões de injeção, scanners).
**Objetivo:** descobrir quem está atacando, como, se **deu certo**, e conter.

## Passo 1: Pegue o alerta
No **SOC Dashboard**, atribua o alerta a você e mude para **Em andamento**.

## Passo 2: Conecte no servidor
Abra o **Terminal** e conecte por SSH:

\`\`\`
ssh analyst@web-01.orbitae.example
\`\`\`

Leia primeiro o \`~/README.txt\`: ele diz onde ficam os logs.

## Passo 3: Leia o log do servidor web
O nginx grava uma linha por requisição em \`/var/log/nginx/access.log\`:

\`\`\`
203.0.113.9 - - [17/Mar/2026:09:12:01 +0000] "GET /track?id=ORB-1234 HTTP/1.1" 200 1873 "-" "Mozilla/5.0 ..."
\`\`\`

| Campo (awk) | Significado |
|---|---|
| \`$1\` | IP do cliente |
| \`$4\` | data e hora (UTC) |
| \`$7\` | caminho pedido, com a query string |
| \`$9\` | status HTTP (200 OK, 404 não encontrado, 500 erro no servidor) |
| \`$10\` | tamanho da resposta em bytes |
| último campo entre aspas | User-Agent (navegador ou ferramenta) |

As URLs vêm codificadas: \`%27\` é uma aspa \`'\`, \`%20\` um espaço, \`%2C\` uma vírgula.

## Passo 4: Encontre o atacante
1. **Quem fala mais?** Conte as requisições por IP. Quem mais fala não é automaticamente o atacante: health checks e crawlers de buscadores também fazem barulho.
2. **Procure padrões de ataque** nas URLs: \`UNION\`, \`SELECT\`, \`%27\`, \`ORDER BY\`, \`SLEEP\`. Depois veja qual IP manda isso.
3. Um único \`%27\` de um cliente que colou errado o código de rastreio não é ataque. Dezenas de payloads do mesmo IP são.

\`\`\`
awk '{print $1}' access.log | sort | uniq -c | sort -rn | head
grep -i union access.log | awk '{print $1}' | sort | uniq -c
\`\`\`

## Passo 5: Dimensione
Para o IP atacante, anote:
- **quantas requisições** ele mandou hoje,
- **primeira e última requisição** (janela de tempo),
- a **ferramenta**, pelo User-Agent,
- a **página e o parâmetro** onde ele injeta.

## Passo 6: Funcionou?
A SQL injection deu certo se as consultas injetadas devolveram **dados**:
- Erros \`500\` significam que a consulta quebrou: o atacante ainda está tentando.
- Respostas \`200\` para payloads com \`UNION SELECT\`, principalmente bem **maiores** que uma página normal (cerca de 1,9 KB aqui), significam que o banco respondeu. Veja **qual tabela** as consultas leram.

O log da aplicação (\`/var/log/track/app.log\`) e o código em \`/srv/track/app/\` ajudam a confirmar.

## Passo 7: Contenha e escale
1. Consulte o IP no **Threat Intel** e **bloqueie** no **Firewall** de perímetro. Não bloqueie crawlers, clientes nem endereços internos.
2. **Não** mude nada no servidor: seu acesso é só de leitura, e corrigir o código é trabalho dos desenvolvedores.
3. Se houve exposição de dados, é um **possível vazamento**: escale para o **L2 de plantão**. Clientes e jurídico podem precisar ser avisados.

Preencha o relatório do caso. Veja [Como escrever um relatório](#reporting).`,
    },
  },
  report: {
    verdict: 'Veredito',
    choose: 'Escolha…',
    tp: 'Verdadeiro positivo',
    fp: 'Falso positivo',
    where: 'Onde: IP de origem do atacante',
    whereHint: 'ex.: 192.0.2.10',
    requests: 'Quantas requisições esse IP mandou hoje?',
    requestsHint: 'um número, contado no access.log',
    tool: 'Ferramenta do ataque (pelo User-Agent)',
    toolHint: 'ex.: curl, Nikto…',
    target: 'Página e parâmetro vulneráveis',
    targetHint: 'ex.: /search?q=',
    start: 'Quando: primeira requisição do atacante (UTC)',
    end: 'Quando: última requisição do atacante (UTC)',
    timeHint: 'HH:MM:SS',
    exposed: 'O atacante conseguiu dados?',
    exposedYes: 'Sim: as consultas injetadas devolveram dados',
    exposedNo: 'Não: todas as tentativas de injeção falharam',
    table: 'Qual tabela do banco o atacante leu?',
    tableHint: 'nome da tabela, ou "nenhuma"',
    summary: 'O que aconteceu e por quê (justificativa do veredito, IOCs, ações tomadas)',
    summaryHint: 'Explique de um jeito que o L2 entenda o caso em um minuto.',
    escalate: 'Escalar para',
    noEscalation: 'Sem escalonamento: fechar o alerta',
    toL2: 'Lucas Sagás (L2 de plantão)',
    toEngineer: 'Thuany Kamers (SOC Engineer)',
    toManager: 'Priya Nair (SOC Manager)',
  },
  grade: {
    assigned: { label: 'Você atribuiu o alerta a si antes de trabalhar nele.', tip: 'Sempre assuma o alerta primeiro, para ninguém duplicar o trabalho.' },
    ssh: { label: 'Você conectou no web-01 por SSH.', tip: 'No Terminal: ssh analyst@web-01.orbitae.example' },
    readLog: { label: 'Você leu o access log do nginx.', tip: 'A evidência está em /var/log/nginx/access.log.' },
    count: { label: 'Você contou as requisições no terminal.', tip: 'Conte em vez de rolar a tela: grep -c, wc -l ou sort | uniq -c.' },
    intel: { label: 'Você consultou o IP do atacante no Threat Intel.', tip: 'Confirme a reputação de um indicador antes de agir.' },
    block: { label: 'Você bloqueou 203.0.113.77 no firewall.', tip: 'O atacante ainda conseguia acessar o portal.' },
    noWrongBlock: { label: 'Você não bloqueou nenhum IP legítimo.', tip: 'O crawler (192.0.2.61) e o cliente que digitou errado (198.51.100.140) não são atacantes.' },
    verdict: { label: 'Veredito: verdadeiro positivo.', tip: 'Dezenas de payloads de SQL injection com User-Agent do sqlmap são um ataque real.' },
    escalate: { label: 'Você escalou para o L2 de plantão.', tip: 'Dados de clientes saíram do banco: é um possível vazamento, e o L2 precisa assumir.' },
    where: { label: 'Onde: o IP do atacante está no relatório.', tip: 'grep -i union access.log | awk \'{print $1}\' | sort | uniq -c aponta para 203.0.113.77.' },
    requests: { label: 'Você contou certo as requisições do atacante (91).', tip: 'grep -c 203.0.113.77 /var/log/nginx/access.log retorna 91.' },
    tool: { label: 'Você identificou a ferramenta: sqlmap.', tip: 'O User-Agent das requisições automáticas é sqlmap/1.8.3.' },
    target: { label: 'Você indicou a página vulnerável: /track, parâmetro id.', tip: 'Todos os payloads vão em /track?id=…' },
    when: { label: 'Quando: a janela de tempo está certa.', tip: 'Primeira requisição 10:02:11 (testes manuais no navegador), última 10:07:44 (sqlmap extraindo dados).' },
    exposed: { label: 'Você viu que dados foram devolvidos.', tip: 'As requisições UNION SELECT … FROM public.customers receberam HTTP 200 com 48 a 61 KB cada, enquanto uma página normal tem 1,9 KB.' },
    table: { label: 'Você identificou a tabela: customers.', tip: 'As últimas 24 requisições leram email, full_name, phone e address FROM public.customers.' },
    why: { label: 'O resumo explica o caso.', tip: 'Escreva pelo menos algumas frases: o que aconteceu, por que é malicioso e o que você já fez.' },
  },
}
