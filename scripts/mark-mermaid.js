'use strict';

// markdown-it-plus currently emits mermaid fences as plaintext highlight figures.
// Restore an explicit semantic class from the source fence before the theme renders.
hexo.extend.filter.register('after_post_render', (data) => {
  const raw = String(data.raw || '');
  const heads = [...raw.matchAll(/```mermaid[^\n]*\n([\s\S]*?)```/gi)]
    .map((match) => String(match[1]).trim().split(/\r?\n/, 1)[0])
    .filter(Boolean);
  if (!heads.length || !data.content) return data;
  data.content = data.content.replace(/<figure class="highlight ([^"]+)">([\s\S]*?)<\/figure>/g, (figure, klass, inner) => {
    const text = inner
      .replace(/<br\s*\/?\s*>/gi, '\n')
      .replace(/<[^>]+>/g, '')
      .replace(/&gt;/g, '>').replace(/&lt;/g, '<').replace(/&amp;/g, '&')
      .replace(/\s+/g, ' ')
      .trim();
    return heads.some((head) => text.includes(head.replace(/\s+/g, ' ')))
      ? figure.replace(`highlight ${klass}`, 'highlight mermaid')
      : figure;
  });
  return data;
});
