import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
const root = path.resolve('dist');
const host = 'https://lbl-bm.github.io';
const base = '/lbl-bm/';
const projectDemos = new Set(['https://lbl-bm.github.io/social-weapp/', 'https://lbl-bm.github.io/liquid-style/']);
function files(dir) {
  return readdirSync(dir, {withFileTypes:true}).flatMap(item => {
    const name = path.join(dir, item.name);
    return item.isDirectory() ? files(name) : [name];
  });
}
let references = 0;
const pages = files(root).filter(file => file.endsWith('.html'));
for (const file of pages) {
  const html = readFileSync(file,'utf8');
  const location = new URL(base + path.relative(root,file).replaceAll(path.sep,'/').replace(/index\.html$/, ''),host);
  assert.equal((html.match(/<h1(?:\s|>)/g) || []).length,1,'Heading: ' + file);
  for (const [,attribute,quote,value] of html.matchAll(/\s(href|src|poster)=(["'])(.*?)\2/gs)) {
    if (!value || value.startsWith('#') || /^(?:mailto:|tel:|data:)/i.test(value)) continue;
    const target = new URL(value.replaceAll('&amp;','&'),location);
    if (target.origin !== host) continue;
    if (attribute === 'href' && projectDemos.has(value.split('#')[0])) continue;
    assert.ok(target.pathname.startsWith(base), 'Missing Pages prefix: ' + target.href);
    let disk = path.join(root,decodeURIComponent(target.pathname.slice(base.length)));
    if (existsSync(disk) && statSync(disk).isDirectory()) disk = path.join(disk,'index.html');
    assert.ok(existsSync(disk), attribute + ' points to ' + target.href + ' on ' + location.href);
    references++;
  }
}
for (const item of ['index.html','info/index.html','about/index.html','portfolio/index.html','projects/glass/index.html','blog/index.html','rss.xml','sitemap-index.xml','projects/notebook/index.html','projects/social/index.html','projects/spotify/index.html']) assert.ok(existsSync(path.join(root,item)),item);
const feed = readFileSync(path.join(root,'rss.xml'),'utf8');
for (const file of files(path.resolve('src/content/posts')).filter(file=>file.endsWith('.md'))) {
  const id = path.relative('src/content/posts',file).replaceAll(path.sep,'/').replace(/\.md$/,'');
  const header = readFileSync(file,'utf8').split(/^---\s*$/m)[1] || '';
  const published = /^draft:\s*false\s*$/m.test(header);
  assert.equal(existsSync(path.join(root,'posts',id,'index.html')),published,id);
  assert.equal(feed.includes('/posts/'+id+'/'),published,'RSS: '+id);
}
console.log('Verified ' + pages.length + ' HTML pages, ' + references + ' links and assets, and draft exclusions.');
