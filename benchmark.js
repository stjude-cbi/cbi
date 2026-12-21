(function(){
const modelNames = Object.keys(DATA.models);
const sampleNames = Object.keys(DATA.bases);   // fixed row order: same in every column

// Layer list: original first, then that model's outputs.
// Swipe position is shared by every viewer of the same image, so columns stay in step.
const rowPos = {}, rowViewers = {};
sampleNames.forEach(s => { rowPos[s] = 0.5; rowViewers[s] = []; });
// Layer choice is also shared per image: picking a layer in one column picks the matching layer
// (same label, ignoring a trailing "(...)" note like "(failed)") in every other column, where one exists.
const rowSel = {}, rowSelSetters = {};
sampleNames.forEach(s => { rowSel[s] = null; rowSelSetters[s] = []; });
const normLabel = l => l.replace(/\s*\([^)]*\)\s*$/, '');
const layersFor = (model, sample) => [{label:'Original image', ...DATA.bases[sample]}, ...(DATA.models[model][sample] || [])];

function makeViewer(model, sample) {
  const root = document.createElement('section');
  root.className = 'viewer';
  root.dataset.group = DATA.bases[sample].group;
  root.innerHTML = `
    <div class="bar">
      <div class="vname"><span class="vbase">${DATA.bases[sample].group} · ${sample}</span><span class="vmodel"></span></div>
      <label>Left side <select class="selL"></select></label>
      <label>Right side <select class="selR"></select></label>
      <button class="swap" title="Swap left and right layers">⇄ Swap</button>
    </div>
    <div class="area">
      <div class="stage" tabindex="0" aria-label="Comparison slider. Left and right arrow keys move the divider.">
        <img class="imgL" alt=""><img class="imgR" alt="">
        <div class="divider"><div class="handle">↔</div></div>
        <div class="btag btagL"></div><div class="btag btagR"></div>
      </div>
    </div>`;
  const q = s => root.querySelector(s);
  const stage=q('.stage'), area=q('.area'), imgL=q('.imgL'), imgR=q('.imgR');
  const selL=q('.selL'), selR=q('.selR');
  const layers = layersFor(model, sample);
  const base = DATA.bases[sample], asp = base.w / base.h;
  let pos = rowPos[sample];

  [selL, selR].forEach(s => layers.forEach((x,i) => s.add(new Option(x.label, i))));
  // Placeholder: a blue card for a target this model was never run on (different from a "(failed)" result).
  // Created on demand, so a linked selection the model lacks shows the card instead of the original image.
  const placeholder = l => {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${base.w} ${base.h}"><rect width="100%" height="100%" fill="#1d4f8c"/>` +
      `<text x="50%" y="50%" fill="#cfe6ff" font-family="sans-serif" font-size="${base.w/16}" text-anchor="middle" dominant-baseline="middle">Model wasn't used</text>` +
      `<text x="50%" y="${base.h*0.5 + base.w/10}" fill="#8fb0d8" font-family="sans-serif" font-size="${base.w/24}" text-anchor="middle" dominant-baseline="middle">for this image / target</text></svg>`;
    const layer = {label: l + ' (not used)', src: 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg), w: base.w, h: base.h};
    layers.push(layer);
    [selL, selR].forEach(s => s.add(new Option(layer.label, layers.length - 1)));
    return layers.length - 1;
  };
  const idxOf = l => {
    const i = layers.findIndex(x => normLabel(x.label) === l);
    return (i >= 0 || l === 'Original image') ? i : placeholder(l);
  };
  const seg = layers.findIndex(x => x.label.startsWith('Segmentation'));   // default: first segmentation
  selL.value = 0; selR.value = seg < 0 ? placeholder('Not used') : seg;
  if (rowSel[sample]) {   // join the row's current selection if this model has those layers
    const a = idxOf(rowSel[sample].L), b = idxOf(rowSel[sample].R);
    if (a >= 0) selL.value = a;
    if (b >= 0) selR.value = b;
  }

  function size() {
    const maxW = area.clientWidth - 20, maxH = area.clientHeight - 20;
    if (maxW <= 0 || maxH <= 0) return;
    let w = maxW, h = w / asp;
    if (h > maxH) { h = maxH; w = h * asp; }
    stage.style.width = w + 'px'; stage.style.height = h + 'px';
  }
  function render() {
    imgL.src = layers[selL.value].src;  imgR.src = layers[selR.value].src;
    q('.btagL').textContent = layers[selL.value].label;
    q('.btagR').textContent = layers[selR.value].label;
    // Model name follows the selected layers: an override (e.g. extra high) replaces the column's model name.
    const alt = layers[selL.value].model || layers[selR.value].model;
    q('.vmodel').textContent = alt ? ' · ' + alt : '';
    size();
  }
  function setPos(p) {
    pos = Math.min(1, Math.max(0, p));
    imgR.style.clipPath = `inset(0 0 0 ${pos*100}%)`;
    q('.divider').style.left = pos*100 + '%';
  }
  rowViewers[sample].push(setPos);
  // User input moves this viewer and every other viewer of the same image.
  const setAll = p => { rowPos[sample] = Math.min(1, Math.max(0, p)); rowViewers[sample].forEach(f => f(rowPos[sample])); };
  const fromEvent = e => { const r = stage.getBoundingClientRect(); setAll((e.clientX - r.left) / r.width); };
  let dragging = false;
  stage.addEventListener('pointerdown', e => { dragging = true; stage.setPointerCapture(e.pointerId); stage.focus(); fromEvent(e); });
  stage.addEventListener('pointermove', e => { if (dragging) fromEvent(e); });
  stage.addEventListener('pointerup', () => dragging = false);
  stage.addEventListener('pointercancel', () => dragging = false);
  stage.addEventListener('keydown', e => {
    const step = e.shiftKey ? 0.1 : 0.02;
    if (e.key === 'ArrowLeft')  { setAll(pos - step); e.preventDefault(); }
    if (e.key === 'ArrowRight') { setAll(pos + step); e.preventDefault(); }
  });
  rowSelSetters[sample].push((L, R) => {   // called for the *other* viewers of this image
    const a = idxOf(L), b = idxOf(R);
    if (a >= 0) selL.value = a;
    if (b >= 0) selR.value = b;
    render();
  });
  const userChanged = () => {
    render();
    rowSel[sample] = {L: normLabel(layers[selL.value].label), R: normLabel(layers[selR.value].label)};
    rowSelSetters[sample].forEach(f => { if (f !== mySetter) f(rowSel[sample].L, rowSel[sample].R); });
  };
  const mySetter = rowSelSetters[sample][rowSelSetters[sample].length - 1];
  selL.onchange = selR.onchange = userChanged;
  q('.swap').onclick = () => { const t = selL.value; selL.value = selR.value; selR.value = t; userChanged(); };
  new ResizeObserver(size).observe(area);
  setPos(pos); render();
  return root;
}

// One column per displayed model. Columns are built lazily and cached, so a viewer keeps its
// left/right choice and slider position while a column is hidden and re-shown.
const colCache = {};
function getColumn(model) {
  if (!colCache[model]) {
    const col = document.createElement('div');
    col.className = 'col';
    col.innerHTML = `<div class="colhead"><h2></h2><details><summary>Model information</summary><div class="info"></div></details></div>`;
    col.querySelector('h2').textContent = model;
    col.querySelector('.info').innerHTML = INFO[model];
    sampleNames.forEach(s => col.appendChild(makeViewer(model, s)));
    colCache[model] = col;
  }
  return colCache[model];
}

const selected = new Set(['Nano Banana', 'GPT Astra 6.3 medium']);   // models shown as columns by default
let modality = 'All';                           // tab filter: All, or one image group
const groups = ['All', ...new Set(sampleNames.map(s => DATA.bases[s].group))];
const layout = document.getElementById('layout'), tabs = document.getElementById('tabs'), boxes = document.getElementById('cmpboxes');

function refresh() {
  [...tabs.children].forEach(t => t.classList.toggle('active', t.dataset.group === modality));
  boxes.innerHTML = '';
  modelNames.forEach(m => {
    const l = document.createElement('label');
    l.className = 'cmp' + (selected.has(m) ? ' on' : '');
    l.style.cssText = 'flex-direction:row;text-transform:none;letter-spacing:0;font-size:13px';
    const cb = document.createElement('input');
    cb.type = 'checkbox'; cb.checked = selected.has(m);
    cb.onchange = () => {
      if (cb.checked) selected.add(m); else if (selected.size > 1) selected.delete(m);   // keep at least one column
      refresh();
    };
    l.append(cb, m);
    boxes.appendChild(l);
  });
  const shown = modelNames.filter(m => selected.has(m));
  layout.replaceChildren(...shown.map(getColumn));
  // Hide rows outside the chosen modality, in every column alike so rows stay lined up.
  layout.querySelectorAll('.viewer').forEach(v => { v.style.display = (modality === 'All' || v.dataset.group === modality) ? '' : 'none'; });
  layout.style.gridAutoColumns = `minmax(${shown.length > 1 ? 380 : 0}px, 1fr)`;
  layout.dispatchEvent(new Event('refreshed'));
}
groups.forEach(g => {
  const b = document.createElement('button');
  b.className = 'btab'; b.textContent = g; b.dataset.group = g; b.setAttribute('role', 'tab');
  b.onclick = () => { modality = g; refresh(); };
  tabs.appendChild(b);
});
refresh();
})();
