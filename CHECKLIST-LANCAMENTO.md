# Checklist de lançamento

## Configuração

- [ ] Ativar Issues em **Settings → General → Features**.
- [ ] Configurar o GitHub Pages com origem **GitHub Actions** em **Settings → Pages** e incluir o endereço do site no README.
- [ ] Criar a etiqueta `aprovado`, permitir escrita e criação de pull requests para o GitHub Actions e conferir as regras da branch `develop`.
- [ ] Confirmar que o workflow de validação passou no GitHub Actions.

## Testes no site publicado

- [ ] Conferir o catálogo vazio e testar também com itens temporários em uma branch de teste, sem publicá-los no catálogo final.
- [ ] Testar busca, filtros, favoritos e persistência após recarregar.
- [ ] Testar detalhes, campos opcionais e links em cada categoria.
- [ ] Testar a interface no celular e no desktop, inclusive usando teclado.
- [ ] Enviar uma indicação de teste por issue e testar o botão de informar problema.
- [ ] Verificar as etiquetas e o comentário automático em indicações válidas, duplicadas na mesma categoria e inválidas; confirmar que o mesmo link em outra categoria é aceito.
- [ ] Conferir comportamento quando favicons ou imagens de canais não carregam.

## Revisão de cada indicação

- [ ] Conferir nome, link oficial, categoria e se o item já existe.
- [ ] Revisar descrição, assuntos e demais informações preenchidas, mantendo apenas o que foi confirmado.
- [ ] Corrigir o bloco JSON da issue, se necessário; a automação utiliza exatamente seus dados.
- [ ] Aplicar a etiqueta `aprovado` e conferir o processamento e a fila em Actions; testar também a execução manual e a reconciliação agendada.
- [ ] Testar a branch `develop` em ambiente privado, revisar o pull request e fazer o merge somente quando estiver pronto para publicar.
- [ ] Conferir o resultado nos workflows e no site; atualizar ou encerrar a issue conforme a decisão tomada.

O formulário cria uma issue para revisão; a etiqueta de aprovação inicia a inclusão automática. A data de criação da issue é registrada como data da indicação (UTC).
