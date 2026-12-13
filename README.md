<div align="center">

# 🛠️ Makers Brasil

**Um catálogo colaborativo de recursos para a comunidade maker brasileira.**

Encontre lojas, conteúdos e comunidades em um só lugar.

![HTML](https://img.shields.io/badge/HTML-estrutura-E34F26?logo=html5&logoColor=white)
![CSS](https://img.shields.io/badge/CSS-estilo-1572B6?logo=css&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-interatividade-F7DF1E?logo=javascript&logoColor=black)

[Funcionalidades](#-funcionalidades) · [Contribua](#-contribua) · [Executar localmente](#-executar-localmente)

</div>

---

## 📸 Conheça o projeto

<!-- TODO -- IMAGES -->

<!-- ![Página inicial do Makers Brasil](imagens/pagina-inicial.png) -->
<!-- ![Catálogo em um dispositivo móvel](imagens/catalogo-mobile.png) -->
<!-- ![Formulário de indicação](imagens/indicar-recurso.png) -->

---

### Acesso ao site

Acesse o catálogo em **[https://alfredosavi.github.io/awesome-maker-br/](https://alfredosavi.github.io/awesome-maker-br/)**.

## ✨ Funcionalidades

| Recurso | O que você pode fazer |
| --- | --- |
| **Busca e filtros** | Encontrar recursos por nome, categoria ou assunto. |
| **Catálogo** | Explorar lojas, blogs, canais, grupos e fóruns. |
| **Ordenação** | Organizar os resultados por nome ou data de inclusão. |
| **Favoritos** | Salvar recursos no próprio navegador, sem criar conta. |
| **Detalhes** | Consultar as informações disponíveis sobre cada recurso. |

## 🤝 Contribua

Conhece uma referência que deveria aparecer no catálogo?

1. Clique em **Indicar para o catálogo** no site.
2. Escolha a categoria e preencha os dados que conhecer.
3. Revise e envie a indicação pelo GitHub.

As indicações passam por revisão antes de serem adicionadas. Para enviar uma issue, é necessário ter uma conta no GitHub.

Encontrou um problema? Use a **bandeira no card** para informar um link incorreto ou uma informação desatualizada. Melhorias no código também são bem-vindas por pull request.

## 🚀 Executar localmente

Com o Python 3 instalado, execute na pasta do projeto:

```bash
python3 -m http.server 8000
```

Abra **[localhost:8000](http://localhost:8000)** no navegador. O servidor local é necessário para carregar o catálogo.

## ⚙️ Automação e configuração

O GitHub Actions valida os dados e sinaliza possíveis duplicatas nas indicações. Após aprovação, prepara as alterações para revisão em um pull request; a inclusão na branch principal continua sendo uma decisão manual.

Para testar os links localmente, configure `githubRepository` em `config.js`. Para receber indicações, ative as Issues e permita que o Actions crie pull requests e escreva na branch `develop`. A [checklist de lançamento](CHECKLIST-LANCAMENTO.md) reúne os passos de teste.

Ao corrigir um recurso manualmente, atualize `verificado_em` em `catalogo.json` com a data da revisão (`AAAA-MM-DD`), mantendo `adicionado_em` inalterado.

## ⚠️ Antes de acessar ou comprar

Confira o endereço, a reputação do fornecedor e as condições de compra. A inclusão no catálogo não garante a segurança ou a qualidade de um recurso. A equipe do Makers Brasil não se responsabiliza por golpes, problemas com pagamentos ou entregas, nem por outros prejuízos decorrentes do uso dos recursos listados.
