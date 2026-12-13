// Campos opcionais são omitidos da interface quando não preenchidos.
const commonFields = {
  descricao: "Descrição",
  assuntos: "Principais assuntos (separados por vírgula)",
  verificado_em: "Última revisão",
};

const locationFields = {
  regiao: "Região",
  local: "Estado",
  cidade: "Cidade",
  endereco: "Endereço",
};

const templates = {
  "Lojas nacionais": {
    ...commonFields,
    modalidade: "Modalidade (online ou física)",
    ...locationFields,
  },
  "Lojas internacionais": {
    ...commonFields,
    idioma: "Idioma",
    pais: "País",
    modalidade: "Modalidade",
  },
  "Sites e blogs": { ...commonFields, idioma: "Idioma", nivel: "Nível de experiência" },
  "Canais no YouTube": { ...commonFields, idioma: "Idioma", nivel: "Nível de experiência" },
  Grupos: {
    ...commonFields,
    idioma: "Idioma",
    plataforma: "Plataforma",
    plataforma_outra: "Outra plataforma",
    regras: "Informações de participação",
  },
  Fóruns: { ...commonFields, idioma: "Idioma" },
};
