const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { chaveUrl, chaveNome, extrairIndicacao } = require('./catalogo-util.cjs');

const event = JSON.parse(fs.readFileSync(process.env.INDICACAO_EVENT_PATH || process.env.GITHUB_EVENT_PATH, 'utf8'));
const result = { status: 'dados-invalidos', mensagem: '' };
try {
  const item = extrairIndicacao(event.issue.body);
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'maker-check-'));
  try {
    const file = path.join(dir, 'catalogo.json');
    fs.writeFileSync(file, JSON.stringify([item]));
    const validation = spawnSync(process.execPath, ['scripts/validar-catalogo.cjs'], {
      encoding: 'utf8', env: { ...process.env, CATALOGO_PATH: file, INDICACAO_PENDENTE: 'true' }
    });
    if (validation.status !== 0) throw new Error((validation.stderr || 'Falha ao validar os dados.').trim());
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }

  const branches = [event.repository.default_branch, 'develop'];
  const found = [];
  for (const branch of [...new Set(branches)]) {
    const exists = spawnSync('git', ['show-ref', '--verify', '--quiet', `refs/remotes/origin/${branch}`]);
    if (exists.status !== 0) {
      if (branch === event.repository.default_branch) throw new Error('Não foi possível consultar a branch padrão.');
      continue;
    }
    const show = spawnSync('git', ['show', `refs/remotes/origin/${branch}:catalogo.json`], { encoding: 'utf8' });
    if (show.status !== 0) throw new Error(`Não foi possível ler o catálogo da branch ${branch}.`);
    const catalog = JSON.parse(show.stdout);
    if (!Array.isArray(catalog)) throw new Error(`Catálogo inválido na branch ${branch}.`);
    for (const entry of catalog) {
      if (entry.categoria !== item.categoria) continue;
      const reasons = [];
      if (chaveUrl(entry.url) === chaveUrl(item.url)) reasons.push('URL');
      if (chaveNome(entry.nome) === chaveNome(item.nome)) reasons.push('nome');
      if (reasons.length) found.push(`${branch}: ${entry.nome} (${entry.url}) — coincidência de ${reasons.join(' e ')}`);
    }
  }
  result.status = found.length ? 'possivel-duplicata' : 'aguardando-revisao';
  result.mensagem = found.length ? `Possível duplicata na mesma categoria:\n${found.join('\n')}` : 'Os dados passaram na validação e nenhum nome ou URL duplicado foi encontrado na mesma categoria. Aguarda revisão manual.';
} catch (error) { result.mensagem = error.message; }
fs.writeFileSync(process.env.RESULT_PATH || 'resultado-indicacao.json', JSON.stringify(result));
console.log(`${result.status}: ${result.mensagem}`);
if (process.env.BLOCK_ON_ERROR === 'true' && result.status !== 'aguardando-revisao') process.exitCode = 1;
