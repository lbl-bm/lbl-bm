const editions = {
  'glass-at-the-edge': ['Glass at the Edge','Drag a toolbar across type and a blue circle to see refraction at its rim.','journal/optical-default.png'],
  'notebook-citations': ['Return to the Source','A citation opens the exact sentence without losing the answer.','films/notebook-workbench.png'],
  'markdown': ['Markdown Examples','An archived Fuwari sample of typography and Markdown.','journal/fuwari-banner.jpg'],
  'markdown-extended': ['Extended Markdown','An archived Fuwari sample of callouts and repository links.','journal/markdown-extended.png']
};
export function journalMeta(post) {
  const [title, summary, cover] = editions[post.id] || [post.data.title,post.data.description,post.data.image];
  const chars = (post.body || '').replace(/\s/g,'').length;
  return { title, summary, cover, minutes: Math.max(1, Math.ceil(chars/450)) };
}
