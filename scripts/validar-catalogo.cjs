const fs = require('node:fs');
const vm = require('node:vm');
const { chaveUrl, chaveNome } = require('./catalogo-util.cjs');

const templates = vm.runInNewContext(`${fs.readFileSync('modelos.js', 'utf8')}\ntemplates;`);
let items;
try {
  items = JSON.parse(fs.readFileSync(process.env.CATALOGO_PATH || 'catalogo.json', 'utf8'));
} catch (error) {
  console.error(`Não foi possível ler catalogo.json: ${error.message}`);
  process.exit(1);
}
if (!Array.isArray(items)) {
  console.error('O catálogo deve ser uma lista JSON.');
  process.exit(1);
}

const errors = [];
const urls = new Set();
const nomes = new Set();
items.forEach((item, index) => {
  const prefix = `Item ${index + 1}`;
  const fail = (message) => errors.push(`${prefix}: ${message}`);
  if (!item || typeof item !== 'object' || Array.isArray(item)) {
    fail('deve ser um objeto.');
    return;
  }
  const requiredFields = ['nome', 'url', 'categoria'];
  if (item.categoria === 'Grupos') requiredFields.push('plataforma');
  if (process.env.INDICACAO_PENDENTE !== 'true') requiredFields.push('adicionado_em');
  for (const key of requiredFields) {
    if (typeof item[key] !== 'string' || !item[key].trim()) fail(`${key} é obrigatório e deve ser texto.`);
  }
  const fields = Object.hasOwn(templates, item.categoria) ? templates[item.categoria] : null;
  if (!fields) fail('categoria desconhecida.');
  if (item.categoria === 'Grupos' && typeof item.plataforma === 'string' && item.plataforma.trim() && !['Facebook', 'Telegram', 'Discord', 'WhatsApp', 'Outra'].includes(item.plataforma)) fail('plataforma deve ser Facebook, Telegram, Discord, WhatsApp ou Outra.');
  if (item.categoria === 'Grupos' && item.plataforma_outra && item.plataforma !== 'Outra') fail('outra plataforma só pode ser informada quando a plataforma for Outra.');
  if (typeof item.nome === 'string' && item.nome.trim()) {
    const key = `${item.categoria}\n${chaveNome(item.nome)}`;
    if (nomes.has(key)) fail('Nome duplicado na mesma categoria.');
    nomes.add(key);
  }
  if (typeof item.url === 'string' && item.url.trim()) {
    try {
      const url = new URL(item.url);
      if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password) throw new Error('URL inválida');
      const canonical = `${item.categoria}\n${chaveUrl(item.url)}`;
      if (urls.has(canonical)) fail('URL duplicada na mesma categoria.');
      urls.add(canonical);
    } catch { fail('URL inválida; utilize HTTP ou HTTPS.'); }
  }
  const allowed = new Set(['nome', 'url', 'categoria', 'adicionado_em', ...Object.keys(fields || {})]);
  for (const [key, value] of Object.entries(item)) {
    if (!allowed.has(key) && fields) fail(`campo desconhecido: ${key}.`);
    if (value === null || value === '') continue;
    const texts = Array.isArray(value) ? value : [value];
    if (texts.some((text) => typeof text === 'string' && (/<\s*\/?\s*[a-z!][^>]*>/i.test(text) || /[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/.test(text)))) fail(`${key} contém marcação HTML ou caracteres de controle não permitidos.`);
    if (key === 'assuntos') {
      if (!(typeof value === 'string' || (Array.isArray(value) && value.every((entry) => typeof entry === 'string' && entry.trim())))) fail('assuntos deve ser uma lista de textos ou texto separado por vírgulas.');
    } else if (typeof value !== 'string') fail(`${key} deve ser texto.`);
  }
  if (item.verificado_em) {
    const date = item.verificado_em;
    const parsed = typeof date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(date) ? new Date(`${date}T00:00:00Z`) : null;
    if (!parsed || Number.isNaN(parsed.valueOf()) || parsed.toISOString().slice(0, 10) !== date || date.startsWith('0000')) fail('verificado_em deve ser uma data válida em AAAA-MM-DD.');
  }
  if (item.adicionado_em) {
    const value = item.adicionado_em;
    const date = typeof value === 'string' && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(value) ? new Date(value) : null;
    if (!date || Number.isNaN(date.valueOf()) || date.toISOString() !== value) fail('adicionado_em deve ser uma data e hora UTC válida em formato ISO.');
  }
});

if (errors.length) {
  console.error(errors.join('\n'));
  process.exit(1);
}
console.log(`Catálogo válido: ${items.length} recurso(s).`);
