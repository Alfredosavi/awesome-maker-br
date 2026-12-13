function chaveUrl(value) {
  const url = new URL(value);
  url.hash = '';
  for (const key of [...url.searchParams.keys()]) {
    if (/^utm_/i.test(key) || /^(fbclid|gclid)$/i.test(key)) url.searchParams.delete(key);
  }
  url.searchParams.sort();
  url.pathname = url.pathname.replace(/\/+$/, '') || '/';
  return url.href;
}

function chaveNome(value) {
  return value.trim().replace(/\s+/g, ' ').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('pt-BR');
}

function extrairIndicacao(body) {
  const matches = [...(body || '').matchAll(/<!-- catalogo:inicio -->\s*```json\s*\n([\s\S]*?)\n```\s*<!-- catalogo:fim -->/g)];
  if (matches.length !== 1) throw new Error('A issue deve conter exatamente um bloco de indicação válido.');
  const item = JSON.parse(matches[0][1]);
  if (!item || typeof item !== 'object' || Array.isArray(item)) throw new Error('A indicação deve ser um objeto JSON.');
  return item;
}

module.exports = { chaveUrl, chaveNome, extrairIndicacao };
