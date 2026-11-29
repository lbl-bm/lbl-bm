// Render the directives used in the imported Fuwari examples as static, readable HTML.
export function blogMarkup() {
  const callouts = new Set(['note', 'tip', 'important', 'warning', 'caution']);
  function visit(node) {
    if (node.type === 'heading') node.depth = Math.max(2, node.depth);
    if (node.type === 'blockquote') {
      const first = node.children[0]?.children?.[0];
      const marker = first?.type === 'text' && first.value.match(/^\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\](?:\r?\n|$)/);
      if (marker) {
        first.value = first.value.slice(marker[0].length);
        node.type = 'containerDirective';
        node.name = marker[1].toLowerCase();
      }
    }
    if (node.type === 'leafDirective' && node.name === 'github') {
      const repo = node.attributes?.repo || '';
      if (/^[\w.-]+\/[\w.-]+$/.test(repo)) {
        node.data = { hName: 'a', hProperties: { href: 'https://github.com/' + repo } };
        node.children = [{ type: 'text', value: repo }];
      }
    }
    if (node.type === 'containerDirective' && callouts.has(node.name)) {
      node.data = { hName: 'aside', hProperties: { className: ['callout'] } };
      if (!node.children[0]?.data?.directiveLabel) {
        node.children.unshift({ type: 'paragraph', children: [
          { type: 'strong', children: [{ type: 'text', value: node.name.toUpperCase() }] }
        ] });
      }
    }
    node.children?.forEach(visit);
  }
  return visit;
}
