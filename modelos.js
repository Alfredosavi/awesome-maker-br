// Campos opcionais são omitidos da interface quando não preenchidos.
const commonFields = {
  descricao: "Descrição",
  assuntos: "Assuntos (separados por vírgula)",
  idioma: "Idioma",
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
    ...locationFields,
    modalidade: "Modalidade (online ou física)",
    especialidades: "Especialidades",
    entrega: "Informações de entrega",
  },
  "Lojas internacionais": {
    ...commonFields,
    pais: "País",
    modalidade: "Modalidade",
    especialidades: "Especialidades",
    entrega: "Informações de entrega",
  },
  "Sites e blogs": { ...commonFields, nivel: "Nível de experiência" },
  "Canais no YouTube": { ...commonFields, nivel: "Nível de experiência" },
  Grupos: {
    ...commonFields,
    plataforma: "Plataforma",
    regras: "Informações de participação",
  },
  Fóruns: { ...commonFields, plataforma: "Plataforma" },
  "Espaços maker": {
    ...commonFields,
    ...locationFields,
    servicos: "Serviços oferecidos",
    modalidade: "Horários e acesso",
  },
};
