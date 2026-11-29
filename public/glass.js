'use strict';

(() => {
  const field = document.querySelector('.glass-playground');
  if (!field) return;

  const root = document.documentElement;
  const mount = field.querySelector('.glass-vector');
  const widget = field.querySelector('.glass-widget');
  const handle = widget.querySelector('.glass-handle');
  const themeButton = widget.querySelector('#glass-theme');
  const patternButton = widget.querySelector('#glass-pattern');
  const resetButton = widget.querySelector('#glass-reset');
  const refraction = document.querySelector('#glass-refraction');
  const blur = document.querySelector('#glass-blur');
  const tint = document.querySelector('#glass-tint');
  const status = document.querySelector('#demo-status');
  const clamp = (value, min, max) => Math.min(Math.max(value, min), Math.max(min, max));
  const setAttributes = (node, attributes) => {
    for (const [name, value] of Object.entries(attributes)) node.setAttribute(name, value);
  };
  const reduced = matchMedia('(prefers-reduced-transparency: reduce)');
  const forcedColors = matchMedia('(forced-colors: active)');
  const preview = document.querySelector('#glass-preview');
  let previewOptics = false;
  function updatePreference() {
    preview.hidden = !reduced.matches || forcedColors.matches;
    field.toggleAttribute('data-opt-in', previewOptics && !forcedColors.matches);
    preview.setAttribute('aria-pressed', String(previewOptics));
    preview.textContent = previewOptics ? '恢复低透明度' : '预览透明效果';
    paint();
  }
  const artwork = {
    light: { base: '#eeece5', detail: '#a4a094', text: '#bdbcb1', blue: '#274bff' },
    dark: { base: '#262822', detail: '#74776c', text: '#66695f', blue: '#526dce' }
  };
  const storageKey = 'lbl-glass-material';
  let storage;
  try { storage = JSON.parse(localStorage.getItem(storageKey)); } catch {}
  const tintByTheme = {
    light: clamp(Number(storage?.light ?? 1) || 0, 0, 1.5),
    dark: clamp(Number(storage?.dark ?? 1) || 0, 0, 1.5)
  };
  let darkInk = storage?.darkInk === true;
  let theme = root.dataset.theme === 'dark' ? 'dark' : 'light';
  let dots = false;
  let lunar = false;
  let x = 0;
  let y = 0;
  let geometry;
  let drag;
  let pendingFrame = 0;
  let sample;
  let sampleRevision = 0;
  let mapRevision = 0;
  let lensHeight = 0;
  let mapReady = false;
  const rimMaps = new Map();
  const sampleCanvas = document.createElement('canvas');
  sampleCanvas.width = 600;
  sampleCanvas.height = 300;
  const sampleContext = sampleCanvas.getContext('2d', { willReadFrequently: true });

  const lines = Array.from({ length: 44 }, (_, i) =>
    '<path d="M' + (-300 + i * 44) + ' -100L' + (50 + i * 44) + ' 800"/>'
  ).join('');

  function sceneMarkup() {
    const palette = artwork[theme];
    return `
      <defs>
        <pattern id="liquid-glass-dots" width="40" height="40" patternUnits="userSpaceOnUse">
          <circle cx="20" cy="20" r="1.6" fill="${palette.detail}" opacity=".45"/>
        </pattern>
      </defs>
      <rect width="1200" height="600" fill="${palette.base}"/>
      ${dots ? '<rect width="1200" height="600" fill="url(#liquid-glass-dots)"/>'
        : `<g stroke="${palette.detail}" stroke-opacity=".15" stroke-width="1">${lines}</g>`}
      <text x="600" y="360" text-anchor="middle" fill="${palette.text}"
        font-size="172" font-weight="600" letter-spacing="-10"
        font-family="Arial, sans-serif">Glass</text>
      <circle cx="808" cy="301" r="65" fill="${lunar ? (theme === 'dark' ? '#747970' : '#797b75') : palette.blue}"/>
      <path d="M774 301H842M808 267V335" stroke="#f2f1eb" stroke-width="1"/>
    `;
  }

  // In this experiment the artwork is local SVG. Filter a clipped copy of that exact
  // scene, so the rim also works without SVG support inside CSS backdrop-filter.
  const rgb = ['red', 'green', 'blue'].map((name, index) => `
    <feDisplacementMap data-bend in="toned" in2="rim" scale="0"
      xChannelSelector="R" yChannelSelector="G" result="${name}-bend"/>
    <feColorMatrix in="${name}-bend" result="${name}" type="matrix"
      values="${Array.from({ length: 15 }, (_, i) => +(i === index * 6)).join(' ')} 0 0 0 1 0"/>
  `).join('');

  mount.innerHTML = `<svg viewBox="0 0 1200 600" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <defs>
      <g id="liquid-glass-scene"></g>
      <clipPath id="liquid-glass-clip"><rect/></clipPath>
      <filter id="liquid-glass-rim" filterUnits="userSpaceOnUse"
        x="0" y="0" width="1200" height="600" color-interpolation-filters="sRGB">
        <feColorMatrix type="saturate" values="1.8"/>
        <feComponentTransfer>
          <feFuncR type="linear" slope="1"/><feFuncG type="linear" slope="1"/><feFuncB type="linear" slope="1"/>
        </feComponentTransfer>
        <feGaussianBlur stdDeviation="0" result="toned"/>
        <feFlood flood-color="#808080" result="neutral"/>
        <feImage data-rim-part="left" preserveAspectRatio="none" result="rim-left"/>
        <feImage data-rim-part="middle" preserveAspectRatio="none" result="rim-middle"/>
        <feImage data-rim-part="right" preserveAspectRatio="none" result="rim-right"/>
        <feMerge result="rim">
          <feMergeNode in="neutral"/><feMergeNode in="rim-left"/>
          <feMergeNode in="rim-middle"/><feMergeNode in="rim-right"/>
        </feMerge>
        ${rgb}
        <feBlend in="red" in2="green" mode="screen" result="red-green"/>
        <feBlend in="red-green" in2="blue" mode="screen"/>
      </filter>
    </defs>
    <use href="#liquid-glass-scene"/>
    <g class="glass-optics" clip-path="url(#liquid-glass-clip)">
      <use href="#liquid-glass-scene" filter="url(#liquid-glass-rim)"/>
    </g>
  </svg>`;
  const scene = mount.querySelector('#liquid-glass-scene');
  const clip = mount.querySelector('#liquid-glass-clip rect');
  const mapParts = [...mount.querySelectorAll('[data-rim-part]')];
  const displacements = [...mount.querySelectorAll('[data-bend]')];
  const saturation = mount.querySelector('feColorMatrix');
  const brightness = mount.querySelectorAll('feFuncR,feFuncG,feFuncB');
  const gaussian = mount.querySelector('feGaussianBlur');

  function persist() {
    try { localStorage.setItem(storageKey, JSON.stringify({ ...tintByTheme, darkInk })); } catch {}
  }

  // The two caps share the toolbar's radius. The straight strip stretches on resize.
  function makeRimMaps(height) {
    const radius = height / 2;
    const rim = clamp(height / 3.5, 4, 44);
    return Promise.all(['left', 'middle', 'right'].map(async part => {
      const canvas = document.createElement('canvas');
      const width = part === 'middle' ? 1 : radius;
      canvas.width = Math.round(2 * width);
      canvas.height = 2 * height;
      const context = canvas.getContext('2d');
      const image = context.createImageData(canvas.width, canvas.height);
      for (let row = 0; row < canvas.height; row++) {
        for (let col = 0; col < canvas.width; col++) {
          const dx = part === 'middle' ? 0 : (col + 0.5) / 2 - (part === 'left' ? radius : 0);
          const dy = (row + 0.5) / 2 - radius;
          const distance = Math.hypot(dx, dy);
          const inset = radius - distance;
          const bend = inset >= 0 && inset < rim ? (1 - inset / rim) ** 2.6 : 0;
          const offset = (row * canvas.width + col) * 4;
          image.data[offset] = 128 - (dx / (distance || 1)) * bend * 127;
          image.data[offset + 1] = 128 - (dy / (distance || 1)) * bend * 127;
          image.data[offset + 2] = 128;
          image.data[offset + 3] = 255;
        }
      }
      context.putImageData(image, 0, 0);
      const png = new Image();
      png.src = canvas.toDataURL();
      await png.decode();
      return png.src;
    }));
  }

  function prepareRim(height) {
    if (height === lensHeight) return;
    lensHeight = height;
    const revision = ++mapRevision;
    mapReady = false;
    if (height < 32 || typeof SVGFEDisplacementMapElement === 'undefined') return;
    if (!rimMaps.has(height)) rimMaps.set(height, makeRimMaps(height));
    rimMaps.get(height).then(maps => {
      if (revision !== mapRevision) return;
      mapParts.forEach((part, index) => part.setAttribute('href', maps[index]));
      mapReady = true;
      paint();
    }).catch(() => { if (revision === mapRevision) paint(); });
  }

  // Rasterize only the site's own background. A cached 5 × 3 sample follows the lens.
  async function refreshSample(markup) {
    const revision = ++sampleRevision;
    sample = null;
    if (!sampleContext) return;
    const image = new Image();
    image.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="300" viewBox="0 0 1200 600">${markup}</svg>`
    );
    try {
      await image.decode();
      if (revision !== sampleRevision) return;
      sampleContext.drawImage(image, 0, 0);
      sample = sampleContext.getImageData(0, 0, 600, 300).data;
    } catch {
      // Theme ink and a dense tint keep the controls legible if sampling is unavailable.
    }
    if (revision === sampleRevision) paint();
  }

  function updateMaterial(left, top, width, height) {
    const previousInk = darkInk;
    const pixels = [];
    if (sample) {
      for (let row = 0; row < 3; row++) {
        for (let col = 0; col < 5; col++) {
          const sx = clamp(Math.floor((left + width * (col + 0.5) / 5) / 2), 0, 599);
          const sy = clamp(Math.floor((top + height * (row + 0.5) / 3) / 2), 0, 299);
          const offset = (sy * 600 + sx) * 4;
          const r = sample[offset], g = sample[offset + 1], b = sample[offset + 2];
          pixels.push({
            light: (0.299 * r + 0.587 * g + 0.114 * b) / 255,
            chroma: (Math.max(r, g, b) - Math.min(r, g, b)) / 255
          });
        }
      }
    }
    let density = 1;
    let keptSaturation = 1;
    let light = theme === 'light' ? 1 : 0;
    if (pixels.length) {
      pixels.sort((a, b) => a.light - b.light);
      const trimmed = pixels.slice(2, -2);
      light = trimmed.reduce((sum, pixel) => sum + pixel.light, 0) / trimmed.length;
      const chroma = trimmed.reduce((sum, pixel) => sum + pixel.chroma, 0) / trimmed.length;
      const texture = pixels.at(-1).light - pixels[0].light;
      if (theme === 'light' && light < .45) darkInk = false;
      if (theme === 'light' && light > .55) darkInk = true;
      const proximity = theme === 'dark' || !darkInk ? light : 1 - light;
      density = clamp(.55 * proximity + .7 * texture + .3 * chroma, 0, 1);
      keptSaturation = Math.max(.45, 1 - .75 * chroma);
    }
    if (darkInk !== previousInk) persist();

    const mode = theme === 'dark' ? 'dark' : (sample ? darkInk : light > .5) ? 'light' : 'shadow';
    const strength = tintByTheme[theme];
    const [thin, dense, vivid, lift] = {
      light: [.06, .22, 1.8, 1.06],
      shadow: [.1, .30, 1.7, .85],
      dark: [.16, .38, 1.6, .8]
    }[mode];
    const tintAlpha = (thin + (dense - thin) * density) * strength;
    const tone = 1 + (lift - 1) * Math.min(1, strength);
    const saturationAmount = 1 + (vivid * keptSaturation - 1) * Math.min(1, strength);
    const haze = Number(blur.value);
    widget.dataset.material = mode;
    widget.style.setProperty('--glass-alpha', tintAlpha.toFixed(3));
    widget.style.setProperty('--glass-backdrop', `blur(${haze}px) saturate(${saturationAmount}) brightness(${tone})`);
    saturation.setAttribute('values', saturationAmount.toFixed(3));
    brightness.forEach(channel => channel.setAttribute('slope', tone.toFixed(3)));
    gaussian.setAttribute('stdDeviation', (haze / geometry.scale).toFixed(3));
  }

  function paint() {
    if (pendingFrame) cancelAnimationFrame(pendingFrame);
    pendingFrame = 0;
    if (!geometry) return;
    const { scale, minX, minY, width, height, widgetWidth, widgetHeight } = geometry;
    const margin = 12;
    x = clamp(x, margin, width - widgetWidth - margin);
    y = clamp(y, margin, height - widgetHeight - margin);
    const left = minX + x / scale;
    const top = minY + y / scale;
    const lensWidth = widgetWidth / scale;
    const lensHeight = widgetHeight / scale;
    const radius = lensHeight / 2;
    setAttributes(clip, { x: left, y: top, width: lensWidth, height: lensHeight, rx: radius });
    const strip = lensWidth - 2 * radius;
    const parts = [[left, radius], [left + radius, strip], [left + radius + strip, radius]];
    mapParts.forEach((part, i) => setAttributes(part, {
      x: parts[i][0], y: top, width: parts[i][1], height: lensHeight
    }));
    const offset = 1.1 * clamp(widgetHeight / 3.5, 4, 44) * (Number(refraction.value) / 24);
    displacements.forEach((node, i) => node.setAttribute('scale', (2 * offset * [1.15, 1, .85][i] / scale).toFixed(3)));
    widget.style.left = x + 'px';
    widget.style.top = y + 'px';
    field.dataset.lens = mapReady && !forcedColors.matches && (!reduced.matches || previewOptics) ? 'ready' : 'fallback';
    updateMaterial(left, top, lensWidth, lensHeight);
  }

  function center() {
    x = (geometry.width - geometry.widgetWidth) / 2;
    y = (geometry.height - geometry.widgetHeight) / 2;
  }

  function resize() {
    const { width, height } = field.getBoundingClientRect();
    if (width < 1 || height < 1) return;
    const scale = Math.max(width / 1200, height / 600);
    const initial = !geometry;
    const wasCentered = initial ||
      (Math.abs(x - (geometry.width - geometry.widgetWidth) / 2) < 1 &&
       Math.abs(y - (geometry.height - geometry.widgetHeight) / 2) < 1);
    geometry = {
      scale, width, height,
      minX: (1200 - width / scale) / 2,
      minY: (600 - height / scale) / 2,
      widgetWidth: widget.offsetWidth, widgetHeight: widget.offsetHeight
    };
    if (wasCentered) center();
    prepareRim(geometry.widgetHeight);
    paint();
  }

  function updateScene() {
    const markup = sceneMarkup();
    scene.innerHTML = markup;
    themeButton.setAttribute('aria-pressed', String(lunar));
    themeButton.setAttribute('aria-label', lunar ? '切换为钴蓝' : '切换为黑白');
    themeButton.textContent = lunar ? '黑白' : '钴蓝';
    patternButton.setAttribute('aria-pressed', String(dots));
    patternButton.setAttribute('aria-label', dots ? '恢复线条纹理' : '显示点阵纹理');
    patternButton.textContent = dots ? '点阵' : '纹理';
    field.dataset.theme = lunar ? 'lunar' : 'mineral';
    field.dataset.pattern = dots ? 'dots' : 'lines';
    refreshSample(markup);
    paint();
  }

  function updateOutputs() {
    for (const input of [refraction, blur, tint]) {
      document.querySelector('output[for="' + input.id + '"]').value = input.value;
    }
  }

  handle.addEventListener('pointerdown', event => {
    if (event.button !== 0 || drag) return;
    drag = { id: event.pointerId, startX: event.clientX, startY: event.clientY, x, y };
    handle.setPointerCapture(event.pointerId);
    handle.focus({ preventScroll: true });
    field.classList.add('is-dragging');
  });
  handle.addEventListener('pointermove', event => {
    if (drag?.id !== event.pointerId) return;
    x = drag.x + event.clientX - drag.startX;
    y = drag.y + event.clientY - drag.startY;
    if (!pendingFrame) pendingFrame = requestAnimationFrame(paint);
  });
  function release(event) {
    if (drag?.id !== event.pointerId) return;
    drag = null;
    field.classList.remove('is-dragging');
    paint();
    persist();
    status.textContent = '工具栏已移动。配色与纹理按钮可切换场景。';
  }
  for (const event of ['pointerup', 'pointercancel', 'lostpointercapture']) {
    handle.addEventListener(event, release);
  }
  handle.addEventListener('keydown', event => {
    const step = event.shiftKey ? 30 : 12;
    if (event.key === 'ArrowLeft') x -= step;
    else if (event.key === 'ArrowRight') x += step;
    else if (event.key === 'ArrowUp') y -= step;
    else if (event.key === 'ArrowDown') y += step;
    else if (event.key === 'Home') center();
    else return;
    event.preventDefault();
    paint();
    persist();
    status.textContent = '工具栏位置已调整。';
  });
  for (const input of [refraction, blur, tint]) {
    input.addEventListener('input', () => {
      tintByTheme[theme] = Number(tint.value);
      updateOutputs();
      paint();
    });
  }
  tint.addEventListener('change', persist);
  themeButton.addEventListener('click', () => {
    lunar = !lunar;
    updateScene();
    status.textContent = lunar ? '场景：黑白。' : '场景：钴蓝。';
  });
  patternButton.addEventListener('click', () => {
    dots = !dots;
    updateScene();
    status.textContent = dots ? '已显示点阵纹理。' : '已恢复线条纹理。';
  });
  resetButton.addEventListener('click', () => {
    lunar = dots = false;
    refraction.value = '24';
    blur.value = '1';
    tint.value = tintByTheme[theme] = 1;
    center();
    updateOutputs();
    updateScene();
    persist();
    status.textContent = '工具栏与场景已复位。';
  });
  new MutationObserver(() => {
    theme = root.dataset.theme === 'dark' ? 'dark' : 'light';
    tint.value = tintByTheme[theme];
    updateOutputs();
    updateScene();
  }).observe(root, { attributeFilter: ['data-theme'] });
  preview.addEventListener('click', () => {
    previewOptics = !previewOptics;
    updatePreference();
  });
  for (const preference of [reduced, forcedColors]) preference.addEventListener('change', () => {
    previewOptics = false;
    updatePreference();
  });
  updatePreference();
  new ResizeObserver(resize).observe(field);
  tint.value = tintByTheme[theme];
  updateOutputs();
  updateScene();
  resize();
})();
