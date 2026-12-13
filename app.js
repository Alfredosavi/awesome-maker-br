const search = document.querySelector("#search");
const category = document.querySelector("#category");
const results = document.querySelector("#results");
const status = document.querySelector("#status");
const subject = document.querySelector("#subject");
const sort = document.querySelector("#sort");
const favoritesOnly = document.querySelector("#favorites-only");
const detailsDialog = document.querySelector("#details-dialog");
const suggestDialog = document.querySelector("#suggest-dialog");
const suggestCategory = document.querySelector("#suggest-category");
const suggestFields = document.querySelector("#suggest-fields");
const repository = window.MAKERS_CONFIG?.githubRepository || "";
const repositoryUrl =
  /^[A-Za-z0-9](?:[A-Za-z0-9-]{0,38})\/[A-Za-z0-9_.-]+$/.test(repository)
    ? `https://github.com/${repository}`
    : "";

if (repositoryUrl) {
  const contribute = document.querySelector("#contribute-link");
  contribute.href = `${repositoryUrl}#-contribua`;
  contribute.hidden = false;
  const repoLink = document.querySelector("#repository-link");
  repoLink.href = repositoryUrl;
  repoLink.hidden = false;
  document.querySelector("#suggest").disabled = false;
} else {
  document.querySelector("#suggest").title =
    "Repositório para indicações não configurado";
}


let items = [];
let favorites;
try {
  favorites = new Set(
    JSON.parse(localStorage.getItem("maker-favorites") || "[]"),
  );
} catch {
  favorites = new Set();
}

function subjects(item) {
  return Array.isArray(item.assuntos)
    ? item.assuntos
    : (item.assuntos || "")
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
}

function showDetails(item) {
  document.querySelector("#details-title").textContent = item.nome;
  const content = document.querySelector("#details-content");
  content.replaceChildren();
  const list = document.createElement("dl");
  const fields = {
    categoria: "Categoria",
    url: "Link",
    adicionado_em: "Adicionado em",
    ...(templates[item.categoria] || {}),
  };

  for (const [key, label] of Object.entries(fields)) {
    const value = item[key];
    if (!value || value === "-" || (Array.isArray(value) && !value.length))
      continue;
    const term = document.createElement("dt");
    term.textContent = label.replace(" (separados por vírgula)", "");
    const description = document.createElement("dd");
    description.textContent =
      key === "adicionado_em"
        ? formatAdded(value)
        : key === "verificado_em" && /^\d{4}-\d{2}-\d{2}$/.test(value)
          ? value.split("-").reverse().join("-")
          : Array.isArray(value)
            ? value.join(", ")
            : value;
    const row = document.createElement("div");
    row.className = "detail-field";
    if (key === "descricao" || key === "assuntos")
      row.classList.add("detail-field-wide");
    row.append(term, description);
    list.append(row);
  }

  content.append(list);
  detailsDialog.showModal();
}

function normalize(value) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

function formatAdded(value) {
  const date = new Date(value);
  return Number.isNaN(date.valueOf())
    ? ""
    : new Intl.DateTimeFormat("pt-BR", {
        timeZone: "America/Sao_Paulo",
      }).format(date);
}

function render() {
  const query = normalize(search.value.trim());
  const filtered = items.filter(
    (item) =>
      (!category.value || item.categoria === category.value) &&
      (!subject.value || subjects(item).includes(subject.value)) &&
      (!favoritesOnly.checked || favorites.has(item.url)) &&
      normalize(Object.values(item).join(" ")).includes(query),
  );
  filtered.sort((a, b) => {
    const byName = a.nome.localeCompare(b.nome, "pt-BR", {
      sensitivity: "base",
    });
    if (sort.value.startsWith("nome"))
      return sort.value === "nome-desc" ? -byName : byName;
    const aDate = Date.parse(a.adicionado_em);
    const bDate = Date.parse(b.adicionado_em);
    return (
      (sort.value === "data-desc" ? bDate - aDate : aDate - bDate) || byName
    );
  });
  results.replaceChildren();
  status.textContent = filtered.length
    ? `${filtered.length} ${filtered.length === 1 ? "recurso encontrado" : "recursos encontrados"}`
    : items.length
      ? "Nenhum recurso encontrado. Experimente outra busca ou categoria."
      : "O catálogo ainda está vazio. Que tal indicar o primeiro recurso?";

  filtered.forEach((item) => {
    const card = document.createElement("article");
    card.className = "card";
    const favorite = document.createElement("button");
    favorite.type = "button";
    favorite.className = "favorite";
    const updateFavorite = () => {
      const active = favorites.has(item.url);
      favorite.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.5s-8.5-5.1-8.5-11a4.5 4.5 0 0 1 8.5-2.1 4.5 4.5 0 0 1 8.5 2.1c0 5.9-8.5 11-8.5 11Z"/></svg>`;
      favorite.setAttribute("aria-pressed", String(active));
      favorite.setAttribute(
        "aria-label",
        `${active ? "Remover dos" : "Adicionar aos"} favoritos: ${item.nome}`,
      );
    };

    updateFavorite();
    favorite.addEventListener("click", () => {
      if (favorites.has(item.url)) favorites.delete(item.url);
      else favorites.add(item.url);
      try {
        localStorage.setItem("maker-favorites", JSON.stringify([...favorites]));
      } catch {
        status.textContent =
          "Não foi possível salvar favoritos neste navegador.";
      }
      updateFavorite();
      if (favoritesOnly.checked) render();
    });

    const identity = document.createElement("div");
    identity.className = "identity";
    const icon = document.createElement("span");
    icon.className = "site-icon";
    icon.setAttribute("aria-hidden", "true");
    icon.textContent = item.nome.trim().charAt(0).toLocaleUpperCase("pt-BR");
    const favicon = document.createElement("img");
    favicon.alt = "";
    favicon.loading = "lazy";
    favicon.referrerPolicy = "no-referrer";
    favicon.src = new URL("/favicon.ico", item.url).href;
    favicon.addEventListener("error", () => favicon.remove());
    icon.append(favicon);
    if (item.categoria === "Canais no YouTube") {
      const parts = new URL(item.url).pathname.split("/").filter(Boolean);
      const channelId =
        parts[0] === "channel" || parts[0] === "user" ? parts[1] : parts[0];
      if (channelId) {
        const avatar = document.createElement("img");
        avatar.className = "channel-avatar";
        avatar.alt = "";
        avatar.loading = "lazy";
        avatar.referrerPolicy = "no-referrer";
        avatar.addEventListener("error", () => avatar.remove());
        avatar.src = `https://unavatar.io/youtube/${encodeURIComponent(channelId)}?fallback=false`;
        icon.append(avatar);
      }
    }
    const title = document.createElement("h3");
    const details = document.createElement("p");
    details.className = "details";
    details.textContent = [
      item.descricao,
      item.plataforma,
      item.regiao,
      item.local && item.local !== "-" ? item.local : null,
    ]
      .filter(Boolean)
      .join(" · ");
    const link = document.createElement("a");
    link.href = item.url;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.textContent = item.nome;
    link.setAttribute("aria-label", `Acessar ${item.nome} (abre em nova aba)`);
    const tag = document.createElement("span");
    tag.className = "category-tag";
    const labels = {
      "Canais no YouTube": "YouTube",
      "Sites e blogs": "Site / Blog",
      "Lojas nacionais": "Loja nacional",
      "Lojas internacionais": "Loja internacional",
      Grupos: "Grupo",
      Fóruns: "Fórum",
    };
    tag.textContent = labels[item.categoria] || item.categoria;
    tag.dataset.category = item.categoria;
    const report = document.createElement("a");
    report.className = "report";
    const issue = repositoryUrl ? new URL(`${repositoryUrl}/issues/new`) : null;
    if (issue) {
      issue.searchParams.set("title", `Problema com recurso: ${item.nome}`);
      issue.searchParams.set(
        "body",
        `Recurso: ${item.nome}\nLink listado: ${item.url}\n\nDescreva o problema:`,
      );
      report.href = issue.toString();
      report.target = "_blank";
      report.rel = "noopener noreferrer";
      report.textContent = "⚑";
      report.title = "Informar problema";
      report.setAttribute(
        "aria-label",
        `Informar problema com ${item.nome} (abre em nova aba)`,
      );
    }

    title.append(link);
    identity.append(icon, title);
    card.append(identity);
    if (details.textContent) card.append(details);
    const more = document.createElement("button");
    more.type = "button";
    more.className = "more";
    more.textContent = "Detalhes";
    more.setAttribute("aria-label", `Detalhes de ${item.nome}`);
    more.addEventListener("click", () => showDetails(item));
    const tags = document.createElement("div");
    tags.className = "tags";
    tags.append(tag);

    subjects(item).forEach((name) => {
      const topic = document.createElement("span");
      topic.className = "topic-tag";
      topic.textContent = name;
      let hash = 0;
      for (const char of normalize(name))
        hash = (hash * 31 + char.codePointAt(0)) >>> 0;
      topic.style.setProperty("--tag-hue", hash % 360);
      tags.append(topic);
    });

    card.append(tags, more);
    const added = document.createElement("p");
    added.className = "added-date";
    added.textContent = `Adicionado em: ${formatAdded(item.adicionado_em)}`;
    card.append(added);
    card.append(favorite);
    if (issue) card.append(report);
    results.append(card);
  });
}

fetch("catalogo.json")
  .then((response) => {
    if (!response.ok) throw new Error("Não foi possível carregar os dados");
    return response.json();
  })
  .then((data) => {
    items = data;
    Object.keys(templates)
      .sort((a, b) => a.localeCompare(b, "pt-BR"))
      .forEach((name) => {
        const option = document.createElement("option");
        option.value = name;
        option.textContent = name;
        category.append(option);
        suggestCategory.append(option.cloneNode(true));
      });
    updateSubjects();
    updateSuggestFields();
    render();
  })
  .catch(() => {
    status.textContent =
      "Não foi possível carregar o catálogo. Tente novamente mais tarde.";
  });

search.addEventListener("input", render);
category.addEventListener("change", render);
subject.addEventListener("change", render);
sort.addEventListener("change", render);
favoritesOnly.addEventListener("change", render);
function updateSubjects() {
  subject.replaceChildren(new Option("Todos os assuntos", ""));
  [...new Set(items.flatMap(subjects))]
    .sort((a, b) => a.localeCompare(b, "pt-BR"))
    .forEach((name) => subject.append(new Option(name, name)));
  subject.disabled = subject.options.length === 1;
}

function updateSuggestFields() {
  const selected = Boolean(suggestCategory.value);
  document.querySelector("#suggest-basic").hidden = !selected;
  document.querySelector("#suggest-rest").hidden = !selected;
  const previous = Object.fromEntries(
    [...suggestFields.querySelectorAll("input, textarea, select")].map(
      (field) => [field.name, field.value],
    ),
  );
  suggestFields.replaceChildren();

    const options = {
        regiao: ['Norte', 'Nordeste', 'Centro-Oeste', 'Sudeste', 'Sul', 'Não se aplica', 'Outros'],
        local: ['AC', 'AL', 'AP', 'AM', 'BA', 'CE', 'DF', 'ES', 'GO', 'MA', 'MT', 'MS', 'MG', 'PA', 'PB', 'PR', 'PE', 'PI', 'RJ', 'RN', 'RS', 'RO', 'RR', 'SC', 'SP', 'SE', 'TO'],
        nivel: ['Iniciante', 'Intermediário', 'Avançado', 'Todos os níveis'],
        modalidade: suggestCategory.value.startsWith('Lojas') ? ['Online', 'Física', 'Online e física'] : null,
        plataforma: suggestCategory.value === 'Grupos' ? ['Facebook', 'Telegram', 'Discord', 'WhatsApp', 'Outra'] : null
    };

  const hints = {
    descricao: ['Explique brevemente o que o recurso oferece.', 'Ex.: Canal com tutoriais de eletrônica para iniciantes.'],
    assuntos: ['Separe os temas por vírgula; eles aparecerão como tags.', 'Ex.: Eletrônica, Arduino, Robótica'],
    idioma: ['Idioma principal do conteúdo ou atendimento.', 'Ex.: Português'],
    regiao: ['Região onde o recurso está localizado. Use “Não se aplica” quando não houver uma região específica.'],
    local: ['Selecione a unidade federativa.'],
    cidade: ['Cidade onde o recurso está localizado.', 'Ex.: Campinas'],
    endereco: ['Informe o endereço público do local, se disponível.', 'Ex.: Rua das Oficinas, 123'],
    pais: ['País de origem ou localização da loja.', 'Ex.: Estados Unidos'],
    modalidade: ['Informe como as pessoas podem acessar o recurso.', 'Ex.: Visitas mediante agendamento'],
    nivel: ['Nível de experiência para o qual o conteúdo é indicado.'],
    plataforma: ['Escolha onde o grupo está disponível.'],
    plataforma_outra: ['Informe o nome da plataforma, se desejar.', 'Ex.: Matrix'],
    regras: ['Como participar ou onde consultar as regras.', 'Ex.: Entrada sujeita à aprovação']
  };

  let locationRow;
  for (const [key, label] of Object.entries(
    templates[suggestCategory.value] || {},
  )) {
    if (key === "verificado_em") continue;
    const fieldLabel = document.createElement("label");
    fieldLabel.htmlFor = `field-${key}`;
    fieldLabel.textContent = key === "plataforma" ? `${label} *` : label;
    const choices = options[key];
    const input = document.createElement(
      choices ? "select" : key === "descricao" ? "textarea" : "input",
    );
    input.id = `field-${key}`;
    input.name = key;
    if (choices) {
      const placeholder = new Option(key === "plataforma" ? "Selecione uma plataforma" : "Não informado", "");
      if (key === "plataforma") {
        placeholder.disabled = true;
        input.required = true;
      }
      input.append(placeholder);
      choices.forEach((choice) => input.append(new Option(choice, choice)));
      if (key === "plataforma") input.value = "";
    }
    const hint = hints[key];
    if (hint && hint[1] && !choices) input.placeholder = hint[1];
    if (previous[key]) input.value = previous[key];
    const wrapper = document.createElement("div");
    wrapper.className = "suggest-field";
    wrapper.append(fieldLabel, input);
    if (hint) {
      const help = document.createElement("small");
      help.id = `help-${key}`;
      help.textContent = hint[0];
      input.setAttribute("aria-describedby", help.id);
      wrapper.append(help);
    }
    if (key === "local") {
      locationRow = document.createElement("div");
      locationRow.className = "location-row";
      suggestFields.append(locationRow);
    }
    if ((key === "local" || key === "cidade") && locationRow) {
      locationRow.append(wrapper);
    } else {
      suggestFields.append(wrapper);
    }
    if (key === "plataforma_outra") {
      const platform = suggestFields.querySelector('[name="plataforma"]');
      const updateOtherPlatform = () => {
        const show = platform.value === "Outra";
        wrapper.hidden = !show;
        input.disabled = !show;
      };
      platform.addEventListener("change", updateOtherPlatform);
      updateOtherPlatform();
    }
  }
}

suggestCategory.addEventListener("change", updateSuggestFields);
document.querySelector("#suggest").addEventListener("click", () => {
  document.querySelector("#suggest-form").reset();
  suggestFields.replaceChildren();
  document.querySelector("#suggest-url").setCustomValidity("");
  updateSuggestFields();
  suggestDialog.showModal();
});

document
  .querySelectorAll(".close-dialog")
  .forEach((button) =>
    button.addEventListener("click", () => button.closest("dialog").close()),
  );

document.querySelector("#suggest-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const urlInput = document.querySelector("#suggest-url");
  const rawUrl = urlInput.value.trim();
  let url;
  try {
    url = new URL(/^www\./i.test(rawUrl) ? `https://${rawUrl}` : rawUrl);
    if (
      !["http:", "https:"].includes(url.protocol) ||
      url.username ||
      url.password ||
      !url.hostname.includes(".")
    )
      throw new Error("URL inválida");
  } catch {
    urlInput.setCustomValidity(
      "Informe um endereço válido começando com https://, http:// ou www.",
    );
    urlInput.reportValidity();
    return;
  }

  const name = document.querySelector("#suggest-name").value.trim();
  const item = { nome: name, url: url.href, categoria: suggestCategory.value };
  suggestFields.querySelectorAll("input, textarea, select").forEach((input) => {
    if (input.disabled) return;
    const value = input.value.trim();
    if (value)
      item[input.name] =
        input.name === "assuntos"
          ? value
              .split(",")
              .map((s) => s.trim())
              .filter(Boolean)
          : value;
  });

  const lines = [
    "## Indicação para o catálogo",
    "Revise os dados abaixo. Para corrigir a indicação, edite o JSON antes da aprovação.",
    "",
    "<!-- catalogo:inicio -->",
    "```json",
    JSON.stringify(item, null, 2),
    "```",
    "<!-- catalogo:fim -->",
  ];

  if (!repositoryUrl) return;
  const issue = new URL(`${repositoryUrl}/issues/new`);
  issue.searchParams.set("title", `Sugestão: ${name}`);
  issue.searchParams.set("body", lines.join("\n"));
  window.open(issue.href, "_blank", "noopener,noreferrer");
});

document
  .querySelector("#suggest-url")
  .addEventListener("input", (event) => event.target.setCustomValidity(""));
suggestFields.addEventListener("input", (event) =>
  event.target.setCustomValidity(""),
);
