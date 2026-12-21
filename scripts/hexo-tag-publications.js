"use strict";

const { escapeHTML } = require("hexo-util");

const parseOptions = (args = []) => {
  const options = { lang: "zh" };
  args.forEach((arg) => {
    const [rawKey, ...rest] = String(arg).split(":");
    const key = String(rawKey || "").trim();
    const value = rest.join(":").trim();
    if (!key || !value) return;
    options[key] = value;
  });
  return options;
};

const formatAuthors = (authors, lang) => {
  if (!Array.isArray(authors) || !authors.length) {
    return lang === "en" ? "Unknown Authors" : "未知作者";
  }
  return authors
    .map((name) => {
      const escaped = escapeHTML(name);
      if (/^Bowen\s+Zhang$/i.test(String(name).trim())) {
        return `<strong class="pub-author-self">${escaped}</strong>`;
      }
      return escaped;
    })
    .join(", ");
};

const classifyType = (item) => {
  if (item.type === "paper-conference") return "conference";
  if (/arxiv/i.test(item.venue || "")) return "preprint";
  return "journal";
};

const typeLabelOf = (kind, lang) => {
  const map = {
    en: { all: "All", journal: "Journal", preprint: "Preprint", conference: "Conference" },
    zh: { all: "全部", journal: "期刊论文", preprint: "预印本", conference: "会议论文" }
  };
  return (map[lang] || map.zh)[kind] || kind;
};

const parseSlidesLink = (bibtex = "") => {
  const match = String(bibtex).match(/slides\s*:\s*(https?:\/\/[^\s;,}]+)/i);
  return match ? match[1].trim() : "";
};

const renderActions = (item, lang, idx) => {
  const links = item.links || {};
  const slides = links.slides || parseSlidesLink(item.bibtex);
  const labels =
    lang === "en"
      ? { doi: "DOI", arxiv: "arXiv", code: "Code", slides: "Slides", url: "Link", bibtex: "Copy BibTeX", toggle: "BibTeX" }
      : { doi: "DOI", arxiv: "arXiv", code: "代码", slides: "幻灯片", url: "链接", bibtex: "复制 BibTeX", toggle: "BibTeX" };

  const normalizeUrl = (u) => String(u || "").trim().replace(/\/+$/, "").toLowerCase();
  const seenUrls = new Set();
  const candidates = [];

  const pushLink = (key, value) => {
    const clean = String(value || "").trim();
    if (!clean) return;
    const norm = normalizeUrl(clean);
    if (seenUrls.has(norm)) return;
    seenUrls.add(norm);
    candidates.push({ key, value: clean });
  };

  pushLink("doi", links.doi);
  pushLink("arxiv", links.arxiv);
  pushLink("code", links.code);
  pushLink("slides", slides);
  pushLink("url", links.url);

  const controls = candidates.map((entry) => {
    return `<a class="pub-pill" href="${escapeHTML(entry.value)}" target="_blank" rel="noopener">${labels[entry.key]} <span aria-hidden="true">↗</span></a>`;
  });

  let drawerHtml = "";
  if (item.bibtex) {
    const copiedLabel = lang === "en" ? "Copied BibTeX" : "已复制 BibTeX";
    const drawerId = `bib-drawer-${idx}`;
    controls.push(
      `<button class="pub-pill pub-bib-btn" type="button" data-bibtex="${escapeHTML(item.bibtex)}" data-label="${escapeHTML(labels.bibtex)}" data-copied="${escapeHTML(copiedLabel)}">${escapeHTML(labels.bibtex)}</button>`
    );
    controls.push(
      `<button class="pub-pill pub-bib-toggle" type="button" aria-expanded="false" aria-controls="${drawerId}">${escapeHTML(labels.toggle)} <span class="bib-caret" aria-hidden="true">▾</span></button>`
    );
    drawerHtml = `<div class="pub-bib-drawer" id="${drawerId}" hidden><pre><code>${escapeHTML(item.bibtex)}</code></pre></div>`;
  }

  if (!controls.length) return "";
  return `<div class="pub-actions">${controls.join("")}</div>${drawerHtml}`;
};

hexo.extend.tag.register("publications", function publicationsTag(args) {
  const { lang } = parseOptions(args);
  const dataStore = hexo.locals.get("data") || {};
  const publications = Array.isArray(dataStore.publications) ? dataStore.publications : [];
  if (!publications.length) {
    const emptyText =
      lang === "en"
        ? "No publication entries found. Please update data/publications.bib."
        : "尚未发现论文条目，请先维护 data/publications.bib。";
    return `<p>${escapeHTML(emptyText)}</p>`;
  }

  const counts = { all: publications.length, journal: 0, preprint: 0, conference: 0 };
  publications.forEach((item) => {
    counts[classifyType(item)]++;
  });

  const counterText =
    lang === "en"
      ? `${String(publications.length).padStart(2, "0")} PUBLICATIONS · BIBTEX INDEX`
      : `共 ${String(publications.length).padStart(2, "0")} 条发表 · BIBTEX 索引`;

  const filterKinds = ["all", "journal", "preprint", "conference"].filter(
    (kind) => kind === "all" || counts[kind] > 0
  );
  const filtersHtml = filterKinds
    .map(
      (kind, idx) =>
        `<button class="pub-filter-btn${idx === 0 ? " is-active" : ""}" type="button" data-filter="${kind}" aria-pressed="${idx === 0 ? "true" : "false"}">${escapeHTML(typeLabelOf(kind, lang))} <span class="filter-count">${counts[kind]}</span></button>`
    )
    .join("");

  const otherLabel = lang === "en" ? "Other" : "其他";
  const groupsMap = new Map();
  publications.forEach((item) => {
    const key = item.year ? String(item.year) : otherLabel;
    if (!groupsMap.has(key)) groupsMap.set(key, []);
    groupsMap.get(key).push(item);
  });

  const sortedYears = [...groupsMap.keys()].sort((a, b) => {
    if (a === otherLabel) return 1;
    if (b === otherLabel) return -1;
    return Number(b) - Number(a);
  });

  let runningIndex = 0;
  const groupsHtml = sortedYears
    .map((year) => {
      const list = groupsMap.get(year);
      const countText =
        lang === "en"
          ? `${list.length} ${list.length === 1 ? "entry" : "entries"}`
          : `${list.length} 篇`;
      const itemsHtml = list
        .map((item) => {
          runningIndex++;
          const indexLabel = String(runningIndex).padStart(2, "0");
          const kind = classifyType(item);
          const badgeLabel = typeLabelOf(kind, lang);
          const title = escapeHTML(item.title || "Untitled");
          const authors = formatAuthors(item.authors, lang);
          const venue = item.venue ? escapeHTML(item.venue) : "";
          const metaHtml = venue
            ? `<div class="pub-meta"><span class="pub-venue">${venue}</span><span class="pub-type-badge is-${kind}">${escapeHTML(badgeLabel)}</span></div>`
            : `<div class="pub-meta"><span class="pub-type-badge is-${kind}">${escapeHTML(badgeLabel)}</span></div>`;
          const actionsHtml = renderActions(item, lang, runningIndex);

          return `
<li class="pub-item" data-pub-type="${kind}">
  <div class="pub-item-index">[${indexLabel}]</div>
  <div class="pub-item-body">
    <div class="pub-title">${title}</div>
    <div class="pub-authors">${authors}</div>
    ${metaHtml}
    ${actionsHtml}
  </div>
</li>`.trim();
        })
        .join("\n");

      return `
<section class="pub-year-group" aria-label="${escapeHTML(year)}">
  <div class="pub-year-header">
    <h2 class="pub-year">${escapeHTML(year)}</h2>
    <span class="pub-year-count" data-total="${list.length}">${escapeHTML(countText)}</span>
  </div>
  <ol class="pub-list">
${itemsHtml}
  </ol>
</section>`.trim();
    })
    .join("\n");

  return `
<div class="pub-container" data-pub-lang="${escapeHTML(lang)}">
  <div class="pub-toolbar">
    <p class="pub-counter">${escapeHTML(counterText)}</p>
    <div class="pub-filters" role="group" aria-label="${lang === "en" ? "Filter publications" : "筛选论文类型"}">${filtersHtml}</div>
  </div>
  ${groupsHtml}
</div>
  `.trim();
});
