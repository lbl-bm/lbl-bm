const canvas = document.querySelector('.ink-field');
const ctx = canvas.getContext('2d');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
let width, height, frame = 0, visible = true, drift = 0, last = 0;
const pointer = { x:.5 };
const photo = new Image();
const sample = document.createElement('canvas');
sample.width = sample.height = 160;
let pixels;
photo.onload = () => {
  const brush = sample.getContext('2d');
  brush.drawImage(photo,0,0,160,160);
  pixels = brush.getImageData(0,0,160,160).data;
  redraw();
};
photo.src = canvas.dataset.portrait;
function render(time=0) {
  frame = 0;
  if (!width || !ctx) return;
  const animated = !reduced.matches && visible && !document.hidden;
  if (!animated || time-last >= 110) {
    if (animated && last) drift += Math.min(150,time-last)*.000065;
    last=time;
    ctx.clearRect(0,0,width,height);
    ctx.fillStyle = getComputedStyle(canvas).color;
    const step = 5;
    for (let y=0; y<height; y+=step) {
      for (let x=0; x<width; x+=step) {
        const u=x/width, v=y/height;
        const phase = Math.sin(v*7.2 + drift)*.13 + Math.sin(v*14-u*7+drift)*.045;
        const arch = Math.cos((u+phase)*10.3 + v*4 + drift);
        const folds = Math.sin(21*(u+phase)+v*10-drift);
        const edge = .5 + Math.pow(Math.abs(2*u-1),1.2)*.5;
        const grain = Math.sin(x*12.9898+y*78.233)*43758.5453;
        const g = grain-Math.floor(grain);
        const sx = Math.min(159, Math.max(0, Math.floor((u*.91+.045)*159)));
        const sy = Math.min(159, Math.floor(v*159));
        const k = (sy*160+sx)*4;
        const shade = pixels ? 1-(pixels[k]*.299+pixels[k+1]*.587+pixels[k+2]*.114)/255 : 0;
        const bank = Math.max(0,Math.cos(u*5.4-v*3.6+drift*.3));
        const print = Math.max(0,shade-.38)*(u>.57 ? .94 : .48)*(.25+.75*bank);
        const weight = Math.min(1, print + Math.max(0,arch*.62+folds*.3+Math.cos(v*11-drift)*.21+(pointer.x-.5)*.12)*edge);
        if (weight < .045 || g > weight+.12) continue;
        ctx.globalAlpha = Math.min(.53,weight*.48+.06);
        const side = step*Math.min(.96,.22+weight*.75+g*.12);
        ctx.fillRect(x,y,side,side);
      }
    }
    ctx.globalAlpha = 1;
  }
  if (animated) frame=requestAnimationFrame(render);
}
function redraw() { cancelAnimationFrame(frame); last=0; render(); }
new ResizeObserver(([entry])=>{width=canvas.width=Math.round(entry.contentRect.width);height=canvas.height=Math.round(entry.contentRect.height);redraw();}).observe(canvas);
new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;redraw();}).observe(canvas);
new MutationObserver(redraw).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
reduced.addEventListener('change',redraw);
document.addEventListener('visibilitychange',redraw);
canvas.parentElement.addEventListener('pointermove',e=>{pointer.x=e.clientX/innerWidth;},{passive:true});
const rows=[...document.querySelectorAll('[data-work]')];
const previews=[...document.querySelectorAll('[data-preview]')];
function select(row) { rows.forEach(r=>r.classList.toggle('selected',r===row)); previews.forEach(img=>img.classList.toggle('current',img.dataset.preview===(row||rows[0]).dataset.work)); }
for(const row of rows) {
  row.addEventListener('pointermove',e=>{if(e.pointerType!=='touch' && !row.classList.contains('selected')) select(row);});
  row.addEventListener('focus',()=>select(row));
}
const table=document.querySelector('.work-rows');
table.addEventListener('pointerleave',()=>select(table.contains(document.activeElement)?document.activeElement.closest('[data-work]'):null));
table.addEventListener('focusout',e=>{if(!table.contains(e.relatedTarget)) select(null);});
function oldLink() {if(location.hash==='#lab') location.replace(document.querySelector('.legacy-lab').href);}
oldLink(); window.addEventListener('hashchange',oldLink);
