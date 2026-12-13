const fs = require('node:fs');
const { extrairIndicacao } = require('./catalogo-util.cjs');

const event = JSON.parse(fs.readFileSync(process.env.INDICACAO_EVENT_PATH || process.env.GITHUB_EVENT_PATH, 'utf8'));
const issue = event.issue;
if (!issue || issue.pull_request || !issue.created_at) throw new Error('Evento não contém uma issue válida.');
const item = extrairIndicacao(issue.body);
// A data vem do GitHub, não de dados fornecidos por quem abriu a issue.
item.verificado_em = issue.created_at.slice(0, 10);
item.adicionado_em = new Date().toISOString();
const catalog = JSON.parse(fs.readFileSync('catalogo.json', 'utf8'));
if (!Array.isArray(catalog)) throw new Error('Catálogo inválido.');
catalog.push(item);
fs.writeFileSync('catalogo.json', `${JSON.stringify(catalog, null, 2)}\n`);
console.log(`Indicação #${issue.number} preparada para validação.`);
