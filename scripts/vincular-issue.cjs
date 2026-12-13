const { execFileSync } = require('node:child_process');

const markerStart = '<!-- indicacoes:inicio -->';
const markerEnd = '<!-- indicacoes:fim -->';

function atualizarCorpo(body, issueNumber) {
  if (!Number.isSafeInteger(issueNumber) || issueNumber < 1) throw new Error('Número de issue inválido.');
  const start = body.indexOf(markerStart);
  const end = body.indexOf(markerEnd);
  if ((start < 0) !== (end < 0) || (start >= 0 && end < start)) throw new Error('Marcadores do PR inválidos.');
  let numbers = [];
  if (start >= 0) {
    const section = body.slice(start + markerStart.length, end);
    numbers = [...section.matchAll(/^Closes #(\d+)$/gm)].map((match) => Number(match[1]));
    body = `${body.slice(0, start).trimEnd()}\n\n${body.slice(end + markerEnd.length).trimStart()}`.trim();
  }
  numbers = [...new Set([...numbers, issueNumber])].sort((a, b) => a - b);
  return `${body.trim()}\n\n${markerStart}\n### Indicações incluídas\n${numbers.map((number) => `Closes #${number}`).join('\n')}\n${markerEnd}`.trim();
}

if (require.main === module) {
  const repo = process.env.GH_REPO;
  const pr = Number(process.env.PR_NUMBER);
  const issue = Number(process.env.ISSUE_NUMBER);
  if (!repo || !Number.isSafeInteger(pr) || pr < 1) throw new Error('Repositório ou PR inválido.');
  const endpoint = `repos/${repo}/pulls/${pr}`;
  const data = JSON.parse(execFileSync('gh', ['api', endpoint], { encoding: 'utf8' }));
  const body = atualizarCorpo(data.body || '', issue);
  execFileSync('gh', ['api', '--method', 'PATCH', endpoint, '-f', `body=${body}`], { stdio: 'inherit' });
}

module.exports = { atualizarCorpo };
