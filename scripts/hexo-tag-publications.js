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

const renderActions = (item, lang) => {
  const links = item.links || {};
  const labels =
    lang === "en"
      ? { doi: "DOI", arxiv: "arXiv", code: "Code", url: "Link", bibtex: "BibTeX" }
      : { doi: "DOI", arxiv: "arXiv", code: "代码", url: "链接", bibtex: "复制 BibTeX" };

  const candidates = [
    { key: "doi", value: links.doi },
    { key: "arxiv", value: links.arxiv },
    { key: "code", value: links.code },
    { key: "url", value: links.url }
  ].filter((entry) => entry.value);

  const linkPills = candidates.map((entry) => {
    const icon = entry.key === "code" ? "⌘ " : "";
    return `<a class="pub-pill" href="${escapeHTML(entry.value)}" target="_blank" rel="noopener">${icon}${labels[entry.key]} <span aria-hidden="true">↗</span></a>`;
  });

  if (item.bibtex) {
    const copiedLabel = lang === "en" ? "Copied BibTeX" : "已复制 BibTeX";
    const defaultLabel = labels.bibtex;
    linkPills.push(
      `<button class="pub-pill pub-bib-btn" type="button" data-bibtex="${escapeHTML(item.bibtex)}" data-label="${escapeHTML(defaultLabel)}" data-copied="${escapeHTML(copiedLabel)}">${escapeHTML(defaultLabel)}</button>`
    );
  }

  if (!linkPills.length) return "";
  return `<div class="pub-actions">${linkPills.join("")}</div>`;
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

  const counterText =
    lang === "en"
      ? `${publications.length} PUBLICATIONS · GROUPED BY YEAR`
      : `共 ${publications.length} 篇条目 · 按年份分组`;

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

  const groupsHtml = sortedYears
    .map((year) => {
      const list = groupsMap.get(year);
      const countText = lang === "en" ? `${list.length} ${list.length === 1 ? "entry" : "entries"}` : `${list.length} 篇`;
      const itemsHtml = list
        .map((item) => {
          const title = escapeHTML(item.title || "Untitled");
          const authors = formatAuthors(item.authors, lang);
          const venue = item.venue ? escapeHTML(item.venue) : "";
          const badge = item.type === "paper-conference" ? "Conference" : /arxiv/i.test(item.venue || "") ? "Preprint" : "Journal";
          const metaHtml = venue
            ? `<div class="pub-meta"><span class="pub-venue">${venue}</span><span class="pub-type-badge">${badge}</span></div>`
            : "";
          const actionsHtml = renderActions(item, lang);

          return `
<li class="pub-item">
  <div class="pub-title">${title}</div>
  <div class="pub-authors">${authors}</div>
  ${metaHtml}
  ${actionsHtml}
</li>`.trim();
        })
        .join("\n");

      return `
<section class="pub-year-group" aria-label="${escapeHTML(year)}">
  <div class="pub-year-header">
    <h2 class="pub-year">${escapeHTML(year)}</h2>
    <span class="pub-year-count">${escapeHTML(countText)}</span>
  </div>
  <ol class="pub-list">
${itemsHtml}
  </ol>
</section>`.trim();
    })
    .join("\n");

  return `
<div class="pub-container">
  <p class="pub-counter">${escapeHTML(counterText)}</p>
  ${groupsHtml}
</div>
  `.trim();
});
