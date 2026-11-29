const root = document.documentElement;
function read(key) { try { return localStorage.getItem(key); } catch { return null; } }
function write(key,value) { try { localStorage.setItem(key,value); } catch {} }
const appearance = matchMedia('(prefers-color-scheme: dark)');
function theme(value) {
  root.dataset.theme = value;
  document.querySelectorAll('[data-theme-choice]').forEach(b => b.setAttribute('aria-pressed',String(b.dataset.themeChoice === value)));
}
theme(read('byron-theme') || (appearance.matches ? 'dark' : 'light'));
appearance.addEventListener('change',e => { if (!read('byron-theme')) theme(e.matches ? 'dark' : 'light'); });
document.querySelectorAll('[data-theme-choice]').forEach(b => b.addEventListener('click',() => {
  write('byron-theme',b.dataset.themeChoice); theme(b.dataset.themeChoice);
}));
function language(value) {
  root.lang = value;
  document.querySelectorAll('[data-en]').forEach(el => {
    el.dataset.zh ??= el.textContent;
    el.textContent = value === 'en' ? el.dataset.en : el.dataset.zh;
  });
  document.querySelectorAll('[data-language]').forEach(b => b.setAttribute('aria-pressed',String(b.dataset.language === value)));
}
language(read('byron-lang') === 'en' ? 'en' : 'zh-CN');
document.querySelectorAll('[data-language]').forEach(b => b.addEventListener('click',() => {
  write('byron-lang',b.dataset.language); language(b.dataset.language);
}));
const nav = document.querySelector('#site-links');
const trigger = document.querySelector('.menu-trigger');
const narrow = matchMedia('(max-width: 799px)');
if ('showPopover' in nav) {
  function configure() {
    if (narrow.matches) nav.setAttribute('popover','auto');
    else nav.removeAttribute('popover');
    trigger.setAttribute('popovertarget','site-links');
    trigger.setAttribute('aria-expanded','false');
    root.dataset.nav = 'enhanced';
  }
  nav.addEventListener('toggle',e => {
    const open = e.newState === 'open';
    trigger.setAttribute('aria-expanded',String(open));
    document.querySelector('.station').style.marginBottom = open ? nav.offsetHeight+'px' : '';
  });
  configure(); narrow.addEventListener('change',configure);
}
const clocks = document.querySelectorAll('[data-clock]');
const fmt = new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Shanghai',hour:'2-digit',minute:'2-digit',hour12:false});
function tick() { clocks.forEach(clock => clock.textContent=fmt.format(Date.now())); }
tick(); setInterval(tick,30000);
