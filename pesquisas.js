"use strict";

(() => {
  const view = get("pesquisas");
  const archive = get("pesquisas-arquivo");
  const selector = get("pesquisas-edicao");
  const status = get("pesquisas-status");
  const retry = get("pesquisas-tentar");
  const content = get("pesquisas-conteudo");
  const format = new Intl.DateTimeFormat("pt-BR", {
    day: "numeric", month: "long", year: "numeric", timeZone: "UTC"
  });

  let editions = [];
  let loading = false;
  let loaded = false;

  function dateLabel(date) {
    return format.format(new Date(date + "T12:00:00Z"));
  }

  function studyCard(study, index) {
    const card = element("article", "", "card research-card");
    const review = study.status === "peer-reviewed" ? "Revisado por pares" : "Pré-print";
    const date = element("time", dateLabel(study.date));
    date.dateTime = study.date;
    const metadata = element("p", review + " · " + study.topic + " · ", "meta");
    metadata.append(date);

    card.append(metadata, element("h3", study.title),
      element("p", study.authors + " · " + study.venue),
      element("h4", "O que mudou"), element("p", study.change),
      element("h4", "Por que importa"), element("p", study.importance),
      element("h4", "Limites da evidência"), element("p", study.limits),
      element("h4", "Leitura " + (index + 1)), element("p", study.reading));

    const url = safeURL(study.url);
    if (url) {
      const links = element("div", "", "links");
      links.append(link("Fonte original · " + study.identifier, url));
      card.append(links);
    }
    return card;
  }

  function renderEdition() {
    const edition = editions.find(item => item.date === selector.value);
    if (!edition) return;
    const articles = element("div", "", "research-articles");
    articles.append(...edition.studies.map(studyCard));
    content.replaceChildren(element("h2", edition.title), element("p", edition.period, "meta"),
      element("p", edition.summary), articles);
  }

  async function loadEditions() {
    if (loading || loaded) return;
    loading = true;
    retry.hidden = true;
    status.textContent = "Carregando edições…";

    try {
      const response = await fetch("pesquisas.json", { cache: "no-cache" });
      if (!response.ok) throw new Error("Acervo indisponível");
      const data = await response.json();
      editions = data.editions.sort((a, b) => b.date.localeCompare(a.date));
      selector.replaceChildren(...editions.map(item => new Option(dateLabel(item.date), item.date)));
      renderEdition();
      archive.hidden = editions.length === 0;
      status.textContent = editions.length ? "" : "O primeiro boletim aparecerá aqui quando for publicado.";
      loaded = true;
    } catch {
      status.textContent = "Não foi possível carregar o boletim.";
      retry.hidden = false;
    } finally {
      loading = false;
    }
  }

  selector.addEventListener("change", renderEdition);
  retry.addEventListener("click", loadEditions);
  window.addEventListener("study:view", event => {
    if (event.detail.id === view.id) loadEditions();
  });
  if (!view.hidden) loadEditions();
})();
