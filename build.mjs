import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SRC = path.join(__dirname, 'source', 'pto-prototype-2.html');
const OUT = path.join(__dirname, 'index.html');

let html = fs.readFileSync(SRC, 'utf8');

function replaceExact(str, target, replacement, label) {
  const idx = str.indexOf(target);
  if (idx === -1) throw new Error(`Target not found for: ${label}`);
  if (str.indexOf(target, idx + 1) !== -1) throw new Error(`Target not unique for: ${label}`);
  return str.slice(0, idx) + replacement + str.slice(idx + target.length);
}

// 1. Language, noindex, and CSP connect-src 'self'
html = replaceExact(
  html,
  '<html lang="en" data-visualize-standalone>',
  '<html lang="ru" data-visualize-standalone>',
  'html lang'
);
html = replaceExact(
  html,
  '<meta name="referrer" content="no-referrer">',
  `<meta name="referrer" content="no-referrer">
<meta name="robots" content="noindex, nofollow">
<meta name="theme-color" content="#0f172a">
<link rel="icon" type="image/svg+xml" href="/favicon.svg">
<link rel="icon" type="image/png" sizes="32x32" href="/favicon-32.png">
<link rel="icon" href="/favicon.ico" sizes="any">
<link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png">`,
  'robots & favicon meta'
);
html = replaceExact(
  html,
  '<title>ПТО · Редактор карты процесса</title>',
  '<title>ПРАНА · Рабочее место ПТО</title>',
  'page title'
);
html = replaceExact(
  html,
  "img-src blob: data:",
  "img-src 'self' blob: data:",
  'CSP img-src'
);
html = replaceExact(
  html,
  "connect-src blob: data:;",
  "connect-src 'self' blob: data:;",
  'CSP connect-src'
);

// 2. Fix standalone anchor link handling so <a href="/api/files/..."> opens/downloads normally
html = replaceExact(
  html,
  `    event.preventDefault();
    openExternal({ href });`,
  `    if (hostPort != null) {
      event.preventDefault();
      openExternal({ href });
    }`,
  'standalone link handler'
);

// 2b. Update shell branding and inject authentic ООО «ПРАНА» (18/9/1) screens
const pranaBrandSvg = `<span class="pto-monogram pto-logo-mark" aria-hidden="true"><svg viewBox="0 0 64 64" width="38" height="38" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="pbg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#ffffff"/><stop offset="100%" stop-color="#edf3ff"/></linearGradient><linearGradient id="prd" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#ef3038"/><stop offset="100%" stop-color="#c41920"/></linearGradient><linearGradient id="pbl" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#3b82f6"/><stop offset="100%" stop-color="#1d4ed8"/></linearGradient><linearGradient id="pbr" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#0ea5e9"/><stop offset="100%" stop-color="#1e40af"/></linearGradient></defs><rect x="2" y="2" width="60" height="60" rx="14" fill="url(#pbg)" stroke="#cbd7ec" stroke-width="2.5"/><polygon points="12,26 23,21 23,49 12,49" fill="url(#prd)"/><polygon points="26,13 39,17 39,49 26,49" fill="url(#pbl)"/><polygon points="42,23 52,27 52,49 42,49" fill="url(#pbr)"/><rect x="11" y="51" width="42" height="3.2" rx="1.6" fill="#1e3a8a"/></svg></span>`;
html = replaceExact(
  html,
  `<div class="pto-brand"><span class="pto-monogram">ИД</span><span>Контроль<span class="pto-brand-sub">Рабочее место ПТО</span></span></div>`,
  `<div class="pto-brand">${pranaBrandSvg}<span>ПРАНА<span class="pto-brand-sub">Рабочее место ПТО</span></span></div>`,
  'brand title'
);
html = replaceExact(
  html,
  `<span class="pto-demo">Прототип · условные данные</span>`,
  `<span class="pto-demo">Эталон 18/9/1 · ООО «ПРАНА»</span>`,
  'topbar badge'
);
html = replaceExact(
  html,
  `        <button type="button" class="pto-nav cursor-interaction" data-page="logic"><i data-lucide="workflow" aria-hidden="true"></i>Карта процесса</button>
        <button type="button" class="pto-nav cursor-interaction" data-page="projects"><i data-lucide="building-2" aria-hidden="true"></i>Объекты<span class="pto-nav-count">3</span></button>
        <button type="button" class="pto-nav cursor-interaction is-active" data-page="task"><i data-lucide="clipboard-list" aria-hidden="true"></i>Задача ПТО</button>
        <button type="button" class="pto-nav cursor-interaction" data-page="archive"><i data-lucide="folder-open" aria-hidden="true"></i>Архив документов</button>`,
  `        <button type="button" class="pto-nav cursor-interaction is-active" data-page="logic"><i data-lucide="workflow" aria-hidden="true"></i>Карта процесса</button>
        <button type="button" class="pto-nav cursor-interaction" data-page="dashboard"><i data-lucide="layout-dashboard" aria-hidden="true"></i>Дашборд</button>
        <button type="button" class="pto-nav cursor-interaction" data-page="projects"><i data-lucide="building-2" aria-hidden="true"></i>Объекты<span class="pto-nav-count">3</span></button>
        <button type="button" class="pto-nav cursor-interaction" data-page="cad"><i data-lucide="compass" aria-hidden="true"></i>Проектирование</button>
        <button type="button" class="pto-nav cursor-interaction" data-page="smr"><i data-lucide="hard-hat" aria-hidden="true"></i>Факт СМР</button>
        <button type="button" class="pto-nav cursor-interaction" data-page="smeta"><i data-lucide="calculator" aria-hidden="true"></i>ГРАНД-Смета</button>
        <button type="button" class="pto-nav cursor-interaction" data-page="task"><i data-lucide="clipboard-list" aria-hidden="true"></i>Задача ПТО</button>
        <button type="button" class="pto-nav cursor-interaction" data-page="accounting"><i data-lucide="receipt" aria-hidden="true"></i>Бухгалтерия</button>
        <button type="button" class="pto-nav cursor-interaction" data-page="archive"><i data-lucide="folder-open" aria-hidden="true"></i>Архив документов</button>`,
  'add dashboard and stage 1-3 nav items'
);
const partnersSectionHtml = `<section class="pto-partners" aria-labelledby="pto-partners-title">
        <div class="pto-partners-head">
          <div class="pto-eyebrow">ЭКОСИСТЕМА И СМЕЖНЫЕ НАПРАВЛЕНИЯ</div>
          <h2 id="pto-partners-title">Наши партнёры</h2>
        </div>
        <div class="pto-partners-grid">
          <article class="pto-partner-card">
            <h3><a href="https://svetville.ru/" target="_blank" rel="noopener">Светвилл</a></h3>
            <p>Архитектурное и уличное освещение загородных домов под ключ, которое гармонично дополняет инженерное оснащение газифицированных участков.</p>
          </article>
          <article class="pto-partner-card">
            <h3><a href="https://createminde.org/" target="_blank" rel="noopener">CreateMinde</a></h3>
            <p>Внедрение ИИ и автоматизация бизнес-процессов: сокращение рутины в документообороте, согласованиях и управлении инженерными проектами.</p>
          </article>
          <article class="pto-partner-card">
            <h3><a href="https://promprotection.pro/" target="_blank" rel="noopener">PromProtection</a></h3>
            <p>Промышленная защита объектов и инженерных конструкций: решения для долговечности, антикоррозийной стойкости и безопасности инфраструктуры.</p>
          </article>
          <article class="pto-partner-card">
            <h3><a href="https://dom-vybor.ru/" target="_blank" rel="noopener">Дом-Выбор</a></h3>
            <p>Подбор и сравнение загородных домов и жилых объектов — удобный старт перед проектированием коммуникаций, догазификацией и вводом в строй.</p>
          </article>
          <article class="pto-partner-card">
            <h3><a href="https://dzen-light.ru/" target="_blank" rel="noopener">DZEN LIGHT</a></h3>
            <p>Готовые комплекты и оборудование для уличного освещения дома и участка с доставкой или монтажом под ключ после завершения инженерных работ.</p>
          </article>
        </div>
      </section>`;
html = replaceExact(
  html,
  `<footer class="pto-footer"><span>Битрикс24, сетевые папки и Excel не подключены</span><span>Версия интерфейса 0.3</span></footer>`,
  `${partnersSectionHtml}
      <footer class="pto-footer"><span>ООО «ПРАНА» · Полный цикл (Очереди 0–5: AutoCAD DXF, Факт СМР, ГРАНД-Смета, ИТД 125 вкл., On-Premise)</span><span>Версия 1.1</span></footer>`,
  'partners section & footer text'
);

const ptoScriptStart = html.indexOf("<script>\n(()=>{\nconst root=document.getElementById('pto-prototype');");
if (ptoScriptStart === -1) throw new Error('Target not found for: pto-screens script start');
const ptoScriptEnd = html.indexOf('</script>', ptoScriptStart);
if (ptoScriptEnd === -1) throw new Error('Target not found for: pto-screens script end');
const ptoScreensCode = fs.readFileSync(path.join(__dirname, 'pto-screens.js'), 'utf8');
html = html.slice(0, ptoScriptStart) + '<script>\n' + ptoScreensCode + html.slice(ptoScriptEnd);

// 3. Preserve docs & notes in loadDb
html = replaceExact(
  html,
  ` if(x.nodes.length+x.edges.length+x.groups.length+x.comments.length>600)throw Error('Слишком большой набор замечаний.');`,
  ` if(x.nodes.length+x.edges.length+x.groups.length+x.comments.length+(Array.isArray(x.notes)?x.notes.length:0)>800)throw Error('Слишком большой набор замечаний.');`,
  'loadDb size cap'
);
html = replaceExact(
  html,
  ` return x;\n}`,
  ` if(!Array.isArray(x.notes))x.notes=[];
 if(!Array.isArray(x.zones))x.zones=[];
 for(const n of [...x.nodes,...x.groups]){if(!Array.isArray(n.docs))n.docs=[];if(!Array.isArray(n.subprocesses))n.subprocesses=[];if(!Array.isArray(n.people))n.people=[]}
 return x;
}`,
  'loadDb normalize docs/notes/subprocesses/people/zones'
);

// 4. Add initial notes array on db
html = replaceExact(
  html,
  `let db={schema:2,revision:'0.3',nodes:copy(baseNodes),edges:copy(baseEdges),groups:[],comments:[]};`,
  `let db={schema:2,revision:'0.5',nodes:copy(baseNodes).map(n=>({...n,docs:[],subprocesses:[],people:[]})),edges:copy(baseEdges),groups:[],comments:[],notes:[]};`,
  'init db notes/docs/subprocesses/people'
);

// 5. Guard existing click capture / hover / pointer handlers from intercepting the new dock, stickies, or new tools
html = replaceExact(
  html,
  `if(t.closest('.rv-toolbar,.rv-modal,.rv-pin-layer,#pto-modal,.pto-notice,.rv-canvas-controls,.rv-inspector'))return;`,
  `if(t.closest('.rv-toolbar,.rv-modal,.rv-pin-layer,#pto-modal,.pto-notice,.rv-canvas-controls,.rv-inspector,.rv-dock,.rv-sticky,.rv-focus-interactive'))return;
 if(['pan','add-node','sticky','attach','erase'].includes(mode))return;`,
  'capture click guard'
);
html = replaceExact(
  html,
  `if(t.closest('.rv-toolbar,.rv-modal,.rv-pin-layer,#pto-modal'))return;`,
  `if(t.closest('.rv-toolbar,.rv-modal,.rv-pin-layer,#pto-modal,.rv-dock'))return;`,
  'hover guard'
);
html = replaceExact(
  html,
  `const canvas=studio(),t=e.target;if(!canvas?.contains(t)||t.closest('.rv-canvas-controls,.rv-edge-label'))return;`,
  `const canvas=studio(),t=e.target;if(!canvas?.contains(t)||t.closest('.rv-canvas-controls,.rv-edge-label,.rv-dock,.rv-card-doc-badge,.rv-edge-handle,.rv-sub-check,.rv-sub-more,.rv-focus-interactive'))return;
 if(t.closest('.rv-sticky')&&mode!=='pan'&&mode!=='erase')return;
 if(['add-node','sticky','attach','erase'].includes(mode))return;
 if(mode==='pan'){gesture={kind:'pan',startX:e.clientX,startY:e.clientY,camera:{...camera},moved:false};canvas.classList.add('rv-panning');app.setPointerCapture(e.pointerId);return}`,
  'pointerdown dock/pan/modes guard'
);
html = replaceExact(
  html,
  `if(!e.target.closest('#rv-map')||e.target.closest('.rv-inspector')||!modalLayer.hidden)return;`,
  `if(!e.target.closest('#rv-map')||e.target.closest('.rv-inspector,.rv-focus-body')||!modalLayer.hidden)return;`,
  'wheel focus body scroll guard'
);
html = replaceExact(
  html,
  `if(g.kind==='pan'){db.viewport={...camera};persist();return}`,
  `if(g.kind==='pan'){if(!g.moved&&typeof clearFocusCard==='function'&&focusedNodeId){clearFocusCard();return}db.viewport={...camera};persist();return}`,
  'empty canvas click clears focus card'
);
html = replaceExact(
  html,
  `if(t.dataset.rvNode){nodeDetails(t.dataset.rvNode);return}`,
  `if(t.dataset.rvNode&&mode==='work'){nodeDetails(t.dataset.rvNode);return}`,
  'rvNode click guard'
);
html = replaceExact(
  html,
  `if(g.kind==='link'){drawMap();const target=mapSelectionTarget(e),to=target?.dataset.rvNode;
  if(to&&to!==g.from){selection=[{id:g.from,title:label(g.from)},{id:to,title:label(to)}];const port=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-rv-port]');const toSide=port?.dataset.side||edgePoints({from:g.from,to})?.toSide||'left';draftPorts={fromPort:g.side,toPort:toSide};relationModal('link');return}`,
  `if(g.kind==='link'){drawMap();const snap=typeof findSnapPort==='function'?findSnapPort(e.clientX,e.clientY,g.from):null;const target=snap?.nodeEl||mapSelectionTarget(e),to=snap?.nodeId||target?.dataset.rvNode;
  if(to&&to!==g.from){selection=[{id:g.from,title:label(g.from)},{id:to,title:label(to)}];const toSide=snap?.side||edgePoints({from:g.from,to})?.toSide||'left';draftPorts={fromPort:g.side,toPort:toSide,pinPorts:true};relationModal('link');return}`,
  'link drop magnetic snap'
);

// 6. Inject v0.4 CSS right before </style> of the review stylesheet
const studioCss = `
/* === v0.4 Studio: Photoshop Tool Rail, Sticky Notes, Card Documents & Server Sync === */
#pto-prototype .pto-monogram.pto-logo-mark{background:transparent;padding:0;min-width:38px;width:38px;height:38px;border-radius:10px;box-shadow:0 3px 10px #0004;overflow:hidden;flex-shrink:0}
#pto-prototype .pto-monogram.pto-logo-mark svg{display:block;width:38px;height:38px}
#pto-prototype .rv-sync-badge{display:inline-flex;align-items:center;gap:6px;font-size:11px;color:var(--pto-muted);padding:4px 9px;border-radius:999px;border:1px solid var(--pto-line);background:var(--pto-bg);white-space:nowrap}
#pto-prototype .rv-sync-dot{width:7px;height:7px;border-radius:50%;background:var(--pto-green);flex-shrink:0}
#pto-prototype .rv-sync-badge[data-sync=saving] .rv-sync-dot{background:var(--pto-amber)}
#pto-prototype .rv-sync-badge[data-sync=offline] .rv-sync-dot{background:var(--pto-red)}
#pto-prototype .rv-sync-badge[data-sync=loading] .rv-sync-dot{background:var(--pto-blue)}

#pto-prototype .rv-dock{position:absolute;top:14px;left:14px;z-index:8;display:flex;flex-direction:column;align-items:center;gap:3px;padding:6px;border:1px solid var(--pto-line);border-radius:12px;background:color-mix(in srgb,var(--pto-surface) 94%,transparent);backdrop-filter:blur(8px);box-shadow:0 8px 26px #101d3318;user-select:none}
#pto-prototype .rv-dock-group{display:flex;flex-direction:column;align-items:center;gap:3px}
#pto-prototype .rv-dock-sep{width:24px;height:0;border:0;border-top:1px solid var(--pto-line);margin:3px 0}
#pto-prototype .rv-dock-btn{position:relative;display:grid;place-items:center;min-inline-size:36px;min-block-size:36px;padding:0;border:1px solid transparent;border-radius:8px;background:transparent;color:var(--pto-ink);cursor:pointer}
@media(prefers-reduced-motion:no-preference){#pto-prototype .rv-dock-btn{transition:background-color 140ms,border-color 140ms,color 140ms}}
@media(hover:hover){#pto-prototype .rv-dock-btn:not([aria-disabled=true]):hover{background:var(--pto-bg);border-color:var(--pto-line)}}
#pto-prototype .rv-dock-btn[aria-pressed=true]{background:var(--pto-blue-fill);color:var(--pto-blue);border-color:var(--pto-blue);box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--pto-blue) 28%,transparent)}
#pto-prototype .rv-dock-btn[data-dock-tool=erase][aria-pressed=true]{background:var(--pto-red-fill);color:var(--pto-red);border-color:var(--pto-red);box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--pto-red) 28%,transparent)}
#pto-prototype .rv-dock-btn[aria-disabled=true]{opacity:.35;cursor:not-allowed}
#pto-prototype .rv-dock-btn:focus-visible{outline:2px solid var(--pto-blue);outline-offset:2px}
#pto-prototype .rv-dock-btn svg{width:17px;height:17px;stroke-width:1.75}
#pto-prototype .rv-dock-key{position:absolute;right:2px;bottom:1px;font-size:8px;line-height:1;font-weight:600;opacity:.55;pointer-events:none;font-family:var(--font-mono)}
#pto-prototype .rv-dock-btn[aria-pressed=true] .rv-dock-key{opacity:.85}
@media(forced-colors:active){#pto-prototype .rv-dock-btn[aria-pressed=true]{outline:2px solid Highlight;color:HighlightText;background:Highlight}}

#pto-prototype .rv-canvas-controls{left:72px}
#pto-prototype .rv-canvas[data-tool=pan]{cursor:grab}
#pto-prototype .rv-canvas[data-tool=pan].rv-panning{cursor:grabbing}
#pto-prototype .rv-canvas[data-tool=pan] .rv-map-node,#pto-prototype .rv-canvas[data-tool=pan] .rv-card-body,#pto-prototype .rv-canvas[data-tool=pan] .rv-sticky{cursor:grab}
#pto-prototype .rv-canvas[data-tool=add-node],#pto-prototype .rv-canvas[data-tool=sticky],#pto-prototype .rv-canvas[data-tool=comment]{cursor:crosshair}
#pto-prototype .rv-canvas[data-tool=attach] .rv-map-node,#pto-prototype .rv-canvas[data-tool=attach] .rv-card-body{cursor:copy}
#pto-prototype .rv-canvas[data-tool=erase] .rv-map-node,#pto-prototype .rv-canvas[data-tool=erase] .rv-sticky,#pto-prototype .rv-canvas[data-tool=erase] .rv-edge-label{cursor:pointer}
@media(hover:hover){
  #pto-prototype .rv-canvas[data-tool=attach] .rv-map-node:hover{outline:2px dashed var(--pto-blue);outline-offset:3px}
  #pto-prototype .rv-canvas[data-tool=erase] .rv-map-node:hover,#pto-prototype .rv-canvas[data-tool=erase] .rv-sticky:hover,#pto-prototype .rv-canvas[data-tool=erase] .rv-edge-label:hover{outline:2px solid var(--pto-red);outline-offset:3px}
}
#pto-prototype .rv-map-node.rv-drop-active{outline:3px dashed var(--pto-blue)!important;outline-offset:4px;background:var(--pto-blue-fill)!important}
#pto-prototype .rv-map-node .rv-port{transition:transform 120ms,background-color 120ms,opacity 120ms}
#pto-prototype .rv-map-node .rv-port.rv-port-snap{background:var(--pto-blue);transform:scale(1.25)}
#pto-prototype .rv-edge-label.rv-edge-label-compact{font-size:10px;padding:2px 5px}
#pto-prototype .rv-map-links .rv-edge.rv-edge-ghost{opacity:.22;stroke-dasharray:4 4}
#pto-prototype .rv-edge-handles{position:absolute;inset:0;pointer-events:none;z-index:6;overflow:hidden}
#pto-prototype .rv-edge-handle{position:absolute;width:20px;height:20px;min-height:20px;padding:0;border-radius:50%;border:2.5px solid var(--pto-blue);background:var(--pto-surface);box-shadow:0 0 0 4px color-mix(in srgb,var(--pto-blue) 22%,transparent),0 2px 8px #101d3330;transform:translate(-50%,-50%);pointer-events:auto;cursor:grab;touch-action:none;display:grid;place-items:center}
#pto-prototype .rv-edge-handle::after{content:'';width:6px;height:6px;border-radius:50%;background:var(--pto-blue)}
#pto-prototype .rv-edge-handle:active{cursor:grabbing;transform:translate(-50%,-50%) scale(1.15)}
@media(hover:hover){#pto-prototype .rv-edge-handle:hover{transform:translate(-50%,-50%) scale(1.18);box-shadow:0 0 0 6px color-mix(in srgb,var(--pto-blue) 28%,transparent)}}
@media(pointer:coarse){#pto-prototype .rv-edge-handle{width:30px;height:30px;min-height:30px}}

/* Card top right actions & mini document badge */
#pto-prototype .rv-card-top-right{display:flex;align-items:center;gap:6px;flex-shrink:0}
#pto-prototype .rv-card-doc-badge{display:inline-flex;align-items:center;gap:3px;padding:2px 6px;border-radius:6px;border:1px solid color-mix(in srgb,var(--pto-blue) 35%,var(--pto-line));background:var(--pto-blue-fill);color:var(--pto-blue);font-size:11px;font-weight:600;line-height:1.2;cursor:pointer;min-height:22px}
#pto-prototype .rv-card-doc-badge svg{width:12px;height:12px;stroke-width:2}
@media(hover:hover){#pto-prototype .rv-card-doc-badge:hover{border-color:var(--pto-blue);filter:brightness(.97)}}

/* Inspector documents section */
#pto-prototype .rv-docs-section{margin:14px 0 6px;padding-top:12px;border-top:1px solid var(--pto-line)}
#pto-prototype .rv-docs-head{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:8px}
#pto-prototype .rv-docs-head strong{font-size:12px;font-weight:600}
#pto-prototype .rv-doc-dropzone{width:100%;border:1.5px dashed var(--pto-line);border-radius:8px;padding:10px 12px;text-align:center;background:var(--pto-bg);cursor:pointer;font-size:11px;color:var(--pto-muted);display:flex;flex-direction:column;align-items:center;gap:4px}
#pto-prototype .rv-doc-dropzone.rv-drop-active{border-color:var(--pto-blue);background:var(--pto-blue-fill);color:var(--pto-blue)}
#pto-prototype .rv-doc-dropzone strong{color:var(--pto-blue);font-weight:500;font-size:12px}
#pto-prototype .rv-doc-list{display:flex;flex-direction:column;gap:6px;margin-top:8px}
#pto-prototype .rv-doc-item{display:flex;align-items:center;gap:8px;padding:7px 8px;border:1px solid var(--pto-line);border-radius:7px;background:var(--pto-surface);min-width:0}
#pto-prototype .rv-doc-ext{flex-shrink:0;min-width:34px;height:26px;padding:0 4px;border-radius:5px;background:var(--pto-blue-fill);color:var(--pto-blue);font-size:9px;font-weight:700;display:grid;place-items:center;letter-spacing:.3px}
#pto-prototype .rv-doc-info{min-width:0;flex:1}
#pto-prototype .rv-doc-name{display:block;font-size:12px;font-weight:500;color:var(--pto-ink);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;text-decoration:none}
#pto-prototype .rv-doc-name:hover{color:var(--pto-blue);text-decoration:underline}
#pto-prototype .rv-doc-meta{display:block;font-size:10px;color:var(--pto-muted)}
#pto-prototype .rv-doc-actions{display:flex;align-items:center;gap:2px;flex-shrink:0}
#pto-prototype .rv-doc-icon-btn{display:grid;place-items:center;width:26px;height:26px;border:0;border-radius:5px;background:transparent;color:var(--pto-muted);cursor:pointer;text-decoration:none}
@media(hover:hover){#pto-prototype .rv-doc-icon-btn:hover{background:var(--pto-bg);color:var(--pto-ink)}}
#pto-prototype .rv-doc-icon-btn.rv-delete:hover{background:var(--pto-red-fill);color:var(--pto-red)}
#pto-prototype .rv-doc-icon-btn svg{width:14px;height:14px}

/* Sticky notes on canvas */
#pto-prototype .rv-sticky{position:absolute;width:206px;min-height:132px;border-radius:10px;border:1px solid var(--st-border,#e5cf75);background:var(--st-bg,light-dark(#fff9d6,#3b341c));color:var(--pto-ink);box-shadow:0 6px 18px #101d3314;display:flex;flex-direction:column;z-index:2;touch-action:none}
#pto-prototype .rv-sticky[data-color=blue]{--st-bg:light-dark(#e9f3ff,#1c2e45);--st-border:light-dark(#b7d4ff,#3a5980)}
#pto-prototype .rv-sticky[data-color=green]{--st-bg:light-dark(#e7f8ef,#1c382c);--st-border:light-dark(#a8dfc3,#346652)}
#pto-prototype .rv-sticky[data-color=pink]{--st-bg:light-dark(#fdecf2,#402230);--st-border:light-dark(#f3bfd1,#6e3a52)}
#pto-prototype .rv-sticky-head{display:flex;align-items:center;justify-content:space-between;gap:6px;padding:6px 8px 5px;border-bottom:1px solid color-mix(in srgb,var(--st-border,#e5cf75) 55%,transparent);cursor:grab;user-select:none}
#pto-prototype .rv-sticky-colors{display:flex;align-items:center;gap:5px}
#pto-prototype .rv-sticky-swatch{width:13px;height:13px;min-height:13px;border-radius:50%;padding:0;border:1.5px solid #0002;cursor:pointer}
#pto-prototype .rv-sticky-swatch[data-swatch=yellow]{background:#f7d865}
#pto-prototype .rv-sticky-swatch[data-swatch=blue]{background:#7bb4ff}
#pto-prototype .rv-sticky-swatch[data-swatch=green]{background:#6ed2a1}
#pto-prototype .rv-sticky-swatch[data-swatch=pink]{background:#f195b6}
#pto-prototype .rv-sticky-swatch[aria-pressed=true]{outline:2px solid var(--pto-ink);outline-offset:1px}
#pto-prototype .rv-sticky-del{border:0;background:transparent;color:var(--pto-muted);width:22px;height:22px;min-height:22px;padding:0;border-radius:5px;display:grid;place-items:center;cursor:pointer;font-size:14px;line-height:1}
@media(hover:hover){#pto-prototype .rv-sticky-del:hover{background:#0001;color:var(--pto-red)}}
#pto-prototype .rv-sticky-text{width:100%;flex:1;min-height:94px;border:0;background:transparent;color:var(--pto-ink);padding:8px 10px;resize:none;font:inherit;font-size:12px;line-height:1.45;outline:none}
#pto-prototype .rv-sticky-text::placeholder{color:color-mix(in srgb,var(--pto-ink) 45%,transparent)}

@media(max-width:750px){
  #pto-prototype .rv-dock{top:10px;left:10px;right:10px;flex-direction:row;overflow-x:auto;scrollbar-width:none;justify-content:flex-start;padding:5px 6px}
  #pto-prototype .rv-dock-group{flex-direction:row}
  #pto-prototype .rv-dock-sep{width:0;height:22px;border-top:0;border-left:1px solid var(--pto-line);margin:0 3px}
  #pto-prototype .rv-canvas-controls{left:10px;bottom:10px}
}
@media(pointer:coarse){
  #pto-prototype .rv-dock-btn{min-inline-size:44px;min-block-size:44px}
  #pto-prototype .rv-card-doc-badge{min-height:28px;padding:3px 8px}
}

/* === v0.5 Subprocess list inside cards & Multi-map copy/switcher bar === */
#pto-prototype .rv-map-bar{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin-bottom:14px;padding:10px 12px;border:1px solid var(--pto-line);border-radius:10px;background:var(--pto-surface)}
#pto-prototype .rv-map-bar-label{font-size:11px;font-weight:600;color:var(--pto-muted);white-space:nowrap}
#pto-prototype .rv-map-select{font:inherit;font-size:12px;font-weight:500;color:var(--pto-ink);background:var(--pto-bg);border:1px solid var(--pto-line);border-radius:7px;padding:6px 10px;min-width:190px;max-width:280px;cursor:pointer}
#pto-prototype .rv-map-bar-actions{display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin-left:auto}
#pto-prototype .rv-map-bar .pto-button{padding:6px 10px;font-size:12px}
#pto-prototype .rv-map-bar .pto-button.rv-delete{color:var(--pto-red)}

#pto-prototype .rv-card-sublist{margin:0 11px 9px;padding:7px 8px;border-radius:7px;border:1px solid var(--pto-line);background:color-mix(in srgb,var(--pto-bg) 75%,var(--pto-surface));font-size:11px}
#pto-prototype .rv-card-subhead{display:flex;align-items:center;justify-content:space-between;gap:6px;font-size:10px;font-weight:600;letter-spacing:.2px;color:var(--pto-muted);margin-bottom:5px}
#pto-prototype .rv-card-subitems{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:4px}
#pto-prototype .rv-card-subitem{display:flex;align-items:center;gap:6px;min-width:0}
#pto-prototype .rv-sub-check{flex-shrink:0;width:14px;height:14px;min-height:14px;padding:0;border-radius:4px;border:1.5px solid var(--pto-muted);background:var(--pto-surface);display:grid;place-items:center;cursor:pointer;color:#fff;font-size:9px;line-height:1}
#pto-prototype .rv-sub-check[aria-pressed=true]{background:var(--pto-green);border-color:var(--pto-green)}
#pto-prototype .rv-card-subitem-text{min-width:0;flex:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:var(--pto-ink);line-height:1.3}
#pto-prototype .rv-card-subitem[data-done=true] .rv-card-subitem-text{text-decoration:line-through;color:var(--pto-muted)}
#pto-prototype .rv-sub-more{margin-top:5px;border:0;background:transparent;padding:0;color:var(--pto-blue);font-size:10px;font-weight:500;cursor:pointer;min-height:16px}

#pto-prototype .rv-subs-section{margin:14px 0 6px;padding-top:12px;border-top:1px solid var(--pto-line)}
#pto-prototype .rv-subs-head{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:8px}
#pto-prototype .rv-subs-head strong{font-size:12px;font-weight:600}
#pto-prototype .rv-sub-add-row{display:flex;gap:6px;align-items:center}
#pto-prototype .rv-sub-add-row input{flex:1;min-width:0;padding:7px 9px;font-size:12px}
#pto-prototype .rv-sub-editor-list{display:flex;flex-direction:column;gap:6px;margin-top:8px}
#pto-prototype .rv-sub-editor-row{display:flex;align-items:center;gap:5px;min-width:0}
#pto-prototype .rv-sub-editor-row input[type=text]{flex:1;min-width:0;padding:6px 8px;font-size:12px}
#pto-prototype .rv-sub-editor-row[data-done=true] input[type=text]{color:var(--pto-muted);text-decoration:line-through}
#pto-prototype .rv-sub-mini-btn{flex-shrink:0;width:24px;height:24px;min-height:24px;padding:0;border:1px solid var(--pto-line);border-radius:5px;background:var(--pto-surface);color:var(--pto-muted);display:grid;place-items:center;cursor:pointer;font-size:11px}
@media(hover:hover){#pto-prototype .rv-sub-mini-btn:hover{border-color:var(--pto-blue);color:var(--pto-ink)}#pto-prototype .rv-sub-mini-btn.rv-delete:hover{border-color:var(--pto-red);color:var(--pto-red);background:var(--pto-red-fill)}}
@media(max-width:650px){#pto-prototype .rv-map-bar-actions{margin-left:0}#pto-prototype .rv-map-select{max-width:100%;width:100%}}

/* === v0.6 Swimlane Zones, Queue Badges, Real 18/9/1 Screens & Questionnaire === */
#pto-prototype .rv-zone{position:absolute;border-radius:14px;border:1.5px dashed var(--zn-border,color-mix(in srgb,var(--pto-blue) 35%,var(--pto-line)));background:var(--zn-bg,color-mix(in srgb,var(--pto-blue-fill) 42%,transparent));pointer-events:none;z-index:0;padding:12px 16px}
#pto-prototype .rv-zone[data-color=green]{--zn-bg:color-mix(in srgb,var(--pto-green-fill) 52%,transparent);--zn-border:color-mix(in srgb,var(--pto-green) 38%,var(--pto-line));--zn-ink:var(--pto-green)}
#pto-prototype .rv-zone[data-color=amber]{--zn-bg:color-mix(in srgb,var(--pto-amber-fill) 55%,transparent);--zn-border:color-mix(in srgb,var(--pto-amber) 38%,var(--pto-line));--zn-ink:var(--pto-amber)}
#pto-prototype .rv-zone[data-color=slate]{--zn-bg:color-mix(in srgb,var(--pto-line) 28%,transparent);--zn-border:var(--pto-line);--zn-ink:var(--pto-muted)}
#pto-prototype .rv-zone-title{font-size:11px;font-weight:700;letter-spacing:.7px;text-transform:uppercase;color:var(--zn-ink,var(--pto-blue))}
#pto-prototype .rv-zone-sub{font-size:11px;color:var(--pto-muted);margin-top:2px}
#pto-prototype .rv-queue-row{padding:0 13px 6px;display:flex;flex-wrap:wrap;gap:4px}
#pto-prototype .rv-queue-pill{display:inline-flex;align-items:center;padding:2px 7px;border-radius:999px;font-size:10px;font-weight:600;letter-spacing:.15px;background:var(--pto-bg);color:var(--pto-muted);border:1px solid var(--pto-line)}
#pto-prototype .rv-queue-pill[data-q=q1]{background:var(--pto-green-fill);color:var(--pto-green);border-color:color-mix(in srgb,var(--pto-green) 32%,transparent)}
#pto-prototype .rv-queue-pill[data-q=q2]{background:var(--pto-blue-fill);color:var(--pto-blue);border-color:color-mix(in srgb,var(--pto-blue) 30%,transparent)}
#pto-prototype .rv-queue-pill[data-q=q3],#pto-prototype .rv-queue-pill[data-q=q4],#pto-prototype .rv-queue-pill[data-q=q5]{background:var(--pto-amber-fill);color:var(--pto-amber);border-color:color-mix(in srgb,var(--pto-amber) 30%,transparent)}
#pto-prototype .rv-queue-pill[data-q=manual]{background:var(--pto-bg);color:var(--pto-muted)}
#pto-prototype .pto-pair-box{border:1px solid var(--pto-line);border-radius:8px;padding:10px 12px;margin-top:10px;background:var(--pto-bg)}
#pto-prototype .pto-pair-label{font-size:10px;font-weight:700;letter-spacing:.5px;text-transform:uppercase;color:var(--pto-muted);margin-bottom:5px}
#pto-prototype .pto-filter-bar{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:14px}
#pto-prototype .pto-q-section{margin-top:20px}
#pto-prototype .pto-q-card{padding:14px 16px;border-bottom:1px solid var(--pto-line);display:flex;flex-direction:column;gap:7px}
#pto-prototype .pto-q-card:last-child{border-bottom:0}
#pto-prototype .pto-q-card label{font-size:12px;font-weight:500;color:var(--pto-ink)}
#pto-prototype .pto-q-card textarea{width:100%;min-height:54px;resize:vertical;padding:8px 10px;border:1px solid var(--pto-line);border-radius:6px;background:var(--pto-bg);color:var(--pto-ink);font:inherit;font-size:12px}
#pto-prototype .pto-q-card textarea:focus{outline:2px solid var(--pto-blue);background:var(--pto-surface)}
#pto-prototype .pto-contours{display:flex;flex-wrap:wrap;gap:6px;margin-top:10px}
#pto-prototype .pto-textarea{width:100%;min-height:68px;resize:vertical;padding:8px 10px;border:1px solid var(--pto-line);border-radius:6px;background:var(--pto-surface);color:var(--pto-ink);font:inherit;font-size:12px}
#pto-prototype .pto-vor-table-wrap{margin-top:12px;border:1px solid var(--pto-line);border-radius:8px;overflow:auto;max-height:260px}
#pto-prototype .pto-vor-table{width:100%;border-collapse:collapse;font-size:11px}
#pto-prototype .pto-vor-table th,#pto-prototype .pto-vor-table td{padding:7px 10px;border-bottom:1px solid var(--pto-line);text-align:left;vertical-align:top}
#pto-prototype .pto-vor-table th{background:var(--pto-bg);color:var(--pto-muted);font-weight:600;position:sticky;top:0}
#pto-prototype .pto-archive-controls{display:flex;flex-direction:column;gap:10px;margin-bottom:14px}
#pto-prototype .pto-arch-search{width:100%;padding:9px 12px;border:1px solid var(--pto-line);border-radius:8px;background:var(--pto-surface);color:var(--pto-ink);font:inherit;font-size:13px}
#pto-prototype .pto-tab-ctor{display:grid;grid-template-columns:repeat(auto-fit,minmax(175px,1fr));gap:8px;margin-top:10px}
#pto-prototype .pto-tab-toggle{display:flex;align-items:center;gap:8px;padding:9px 11px;border:1px solid var(--pto-line);border-radius:8px;background:var(--pto-bg);font-size:12px;cursor:pointer}
#pto-prototype .pto-tab-toggle input{accent-color:var(--pto-blue)}
#pto-prototype .pto-gnb-row{display:flex;align-items:center;gap:12px;flex-wrap:wrap;margin-top:12px;padding:10px 12px;border:1px solid var(--pto-line);border-radius:8px;background:var(--pto-bg);font-size:12px}
#pto-prototype .pto-gnb-row input[type=range]{flex:1;min-width:140px;accent-color:var(--pto-blue)}
#pto-prototype .pto-code-box{margin-top:10px;padding:10px 12px;border-radius:8px;background:var(--pto-bg);border:1px solid var(--pto-line);font-family:var(--font-mono);font-size:11px;overflow-x:auto;white-space:pre}

/* === v1.1 Level 4: Interactive AutoCAD Plan/Profile (Queue 5) & Field SMR (Queue 3) === */
#pto-prototype .pto-cad-toolbar{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin-bottom:14px}
#pto-prototype .pto-cad-select{font:inherit;font-size:12px;padding:6px 10px;border:1px solid var(--pto-line);border-radius:7px;background:var(--pto-surface);color:var(--pto-ink)}
#pto-prototype .pto-cad-canvas-wrap{position:relative;border:1px solid var(--pto-line);border-radius:10px;background:light-dark(#f8fafc,#111827);overflow:hidden;user-select:none;touch-action:none}
#pto-prototype .pto-cad-svg{display:block;width:100%;height:310px}
#pto-prototype .pto-profile-svg{display:block;width:100%;height:265px}
#pto-prototype .pto-cad-vertex{cursor:grab;transition:r .12s ease}
#pto-prototype .pto-cad-vertex:hover{filter:brightness(1.12)}
#pto-prototype .pto-cad-seg-hit{cursor:pointer}
#pto-prototype .pto-cad-seg-list{display:flex;flex-wrap:wrap;gap:6px;margin-top:10px}
#pto-prototype .pto-cad-seg-btn{display:inline-flex;align-items:center;gap:6px;padding:5px 9px;border-radius:7px;border:1px solid var(--pto-line);background:var(--pto-bg);color:var(--pto-ink);font-size:11px;cursor:pointer}
#pto-prototype .pto-cad-seg-btn[data-method=gnb]{background:var(--pto-amber-fill);border-color:color-mix(in srgb,var(--pto-amber) 45%,transparent);color:var(--pto-amber)}
#pto-prototype .pto-cad-seg-btn[data-method=trench]{background:var(--pto-blue-fill);border-color:color-mix(in srgb,var(--pto-blue) 40%,transparent);color:var(--pto-blue)}
#pto-prototype .pto-cad-hint{font-size:11px;color:var(--pto-muted);margin-top:8px}
#pto-prototype .pto-photo-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px;margin-top:12px}
#pto-prototype .pto-photo-card{border:1px solid var(--pto-line);border-radius:8px;background:var(--pto-bg);overflow:hidden;display:flex;flex-direction:column}
#pto-prototype .pto-photo-thumb{width:100%;height:110px;object-fit:cover;background:var(--pto-surface);display:grid;place-items:center;font-size:11px;color:var(--pto-muted)}
#pto-prototype .pto-photo-meta{padding:7px 8px;display:flex;align-items:center;justify-content:space-between;gap:6px;font-size:11px}
#pto-prototype .pto-photo-name{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0;flex:1;color:var(--pto-ink);text-decoration:none}
#pto-prototype .pto-photo-name:hover{color:var(--pto-blue);text-decoration:underline}
#pto-prototype .pto-smr-gnb-list{display:flex;flex-direction:column;gap:6px}
#pto-prototype .pto-smr-gnb-row{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:8px 10px;border:1px solid var(--pto-line);border-radius:8px;background:var(--pto-bg);font-size:12px}
#pto-prototype .pto-smr-gnb-row label{display:flex;align-items:center;gap:8px;cursor:pointer;flex:1;min-width:0}
#pto-prototype .pto-smr-gnb-row input[type=checkbox]{accent-color:var(--pto-green);width:15px;height:15px}

/* === v1.2 Unified 4-Stage Executive Dashboard === */
#pto-prototype .pto-dash-flow{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px;margin-bottom:16px}
@media(max-width:1180px){#pto-prototype .pto-dash-flow{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(max-width:640px){#pto-prototype .pto-dash-flow{grid-template-columns:1fr}}
#pto-prototype .pto-stage-card{display:flex;flex-direction:column;border:1px solid var(--pto-line);border-radius:12px;background:var(--pto-surface);overflow:hidden;border-top:3px solid var(--stage-accent,var(--pto-blue))}
#pto-prototype .pto-stage-card[data-stage="1"]{--stage-accent:#2563eb}
#pto-prototype .pto-stage-card[data-stage="2"]{--stage-accent:#d97706}
#pto-prototype .pto-stage-card[data-stage="3"]{--stage-accent:#7c3aed}
#pto-prototype .pto-stage-card[data-stage="4"]{--stage-accent:#16a34a}
#pto-prototype .pto-stage-head{padding:13px 14px 10px;border-bottom:1px solid var(--pto-line);display:flex;flex-direction:column;gap:5px}
#pto-prototype .pto-stage-top{display:flex;align-items:center;justify-content:space-between;gap:6px}
#pto-prototype .pto-stage-num{font-size:10px;font-weight:700;letter-spacing:.6px;text-transform:uppercase;color:var(--stage-accent,var(--pto-blue))}
#pto-prototype .pto-stage-title{font-size:15px;font-weight:600;color:var(--pto-ink);margin:0}
#pto-prototype .pto-stage-sub{font-size:11px;color:var(--pto-muted);line-height:1.35}
#pto-prototype .pto-stage-body{padding:12px 14px;display:flex;flex-direction:column;gap:9px;flex:1}
#pto-prototype .pto-stage-metrics{display:grid;grid-template-columns:1fr 1fr;gap:7px}
#pto-prototype .pto-stage-metric{padding:7px 8px;border-radius:7px;background:var(--pto-bg);border:1px solid var(--pto-line)}
#pto-prototype .pto-stage-metric span{display:block;font-size:10px;color:var(--pto-muted)}
#pto-prototype .pto-stage-metric strong{display:block;font-size:12px;font-weight:600;color:var(--pto-ink);margin-top:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#pto-prototype .pto-stage-foot{padding:10px 14px 12px;border-top:1px solid var(--pto-line);background:color-mix(in srgb,var(--pto-bg) 55%,var(--pto-surface));display:flex;flex-wrap:wrap;gap:6px}
#pto-prototype .pto-stage-foot .pto-button{padding:6px 10px;font-size:11.5px}
#pto-prototype .pto-dash-maps-row{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:11px 14px;border-bottom:1px solid var(--pto-line)}
#pto-prototype .pto-dash-maps-row:last-child{border-bottom:0}
#pto-prototype .rv-map-quick-pills{display:flex;flex-wrap:wrap;gap:6px;align-items:center}
#pto-prototype .rv-map-pill{display:inline-flex;align-items:center;gap:5px;padding:5px 10px;border-radius:999px;border:1px solid var(--pto-line);background:var(--pto-bg);color:var(--pto-muted);font-size:11.5px;font-weight:500;cursor:grab;user-select:none;transition:transform .14s ease,border-color .14s ease,background .14s ease,opacity .14s ease}
#pto-prototype .rv-map-pill:active{cursor:grabbing}
#pto-prototype .rv-map-pill-grip{font-size:10px;opacity:.45;letter-spacing:-1px;line-height:1}
#pto-prototype .rv-map-pill:hover{border-color:color-mix(in srgb,var(--pto-blue) 40%,var(--pto-line));color:var(--pto-ink)}
#pto-prototype .rv-map-pill.is-active{background:var(--pto-blue-fill);border-color:color-mix(in srgb,var(--pto-blue) 45%,transparent);color:var(--pto-blue);font-weight:600}
#pto-prototype .rv-map-pill.rv-pill-dragging{opacity:.42;transform:scale(.96)}
#pto-prototype .rv-map-pill.rv-pill-drop-before{box-shadow:-3px 0 0 0 var(--pto-blue);border-color:var(--pto-blue)}
#pto-prototype .rv-map-pill.rv-pill-drop-after{box-shadow:3px 0 0 0 var(--pto-blue);border-color:var(--pto-blue)}

/* === v1.3 Fisheye Focus-in-Place Card Expansion, People & Semantic Card Colors === */
#pto-prototype .rv-map-node{--nc:#2563eb;border-top:4px solid var(--nc);background:color-mix(in srgb,var(--nc) 4.5%,var(--pto-surface));transition:transform .24s cubic-bezier(.22,1,.36,1),opacity .22s ease,box-shadow .22s ease,width .22s ease,border-color .2s ease}
#pto-prototype .rv-map-node[data-color=blue]{--nc:#2563eb}
#pto-prototype .rv-map-node[data-color=amber]{--nc:#d97706}
#pto-prototype .rv-map-node[data-color=purple]{--nc:#7c3aed}
#pto-prototype .rv-map-node[data-color=green]{--nc:#16a34a}
#pto-prototype .rv-map-node[data-color=teal]{--nc:#0d9488}
#pto-prototype .rv-map-node[data-color=rose]{--nc:#e11d48}
#pto-prototype .rv-map-node[data-color=slate]{--nc:#475569}
#pto-prototype .rv-map-node:not(.rv-focused){border-color:color-mix(in srgb,var(--nc) 24%,var(--pto-line));border-top-color:var(--nc)}
#pto-prototype .rv-map-node .rv-port{border-color:var(--nc)}

/* Compact summary pills on collapsed cards (People · Processes · Docs) */
#pto-prototype .rv-card-meta-bar{display:flex;flex-wrap:wrap;align-items:center;gap:5px;padding:0 11px 8px}
#pto-prototype .rv-meta-chip{display:inline-flex;align-items:center;gap:4px;padding:2px 6px;border-radius:999px;font-size:10px;font-weight:600;background:color-mix(in srgb,var(--nc) 10%,var(--pto-bg));color:var(--pto-ink);border:1px solid color-mix(in srgb,var(--nc) 22%,var(--pto-line))}
#pto-prototype .rv-meta-chip svg{width:11px;height:11px;color:var(--nc)}

/* Fisheye Focus-in-Place: clicked card becomes large & clear; all other cards shrink & stay visible */
#pto-prototype .rv-canvas.rv-has-focus .rv-map-node:not(.rv-focused){transform:scale(0.76);opacity:0.74;filter:saturate(0.85);cursor:pointer}
#pto-prototype .rv-canvas.rv-has-focus .rv-map-node:not(.rv-focused):hover{transform:scale(0.84);opacity:0.96;z-index:8;box-shadow:0 8px 22px #101d331f}
#pto-prototype .rv-canvas.rv-has-focus .rv-zone{opacity:0.65;transition:opacity .2s ease}
#pto-prototype .rv-canvas.rv-has-focus .rv-sticky{opacity:0.55;transform:scale(0.82);transition:transform .22s ease,opacity .2s ease}

#pto-prototype .rv-map-node.rv-focused{width:410px;z-index:30;border:2px solid var(--nc);border-top-width:5px;background:var(--pto-surface);box-shadow:0 24px 64px #0c172b38,0 0 0 4px color-mix(in srgb,var(--nc) 16%,transparent);cursor:default;user-select:text}
#pto-prototype .rv-focus-head{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:9px 12px 8px;border-bottom:1px solid var(--pto-line);background:color-mix(in srgb,var(--nc) 9%,var(--pto-surface));cursor:grab;user-select:none}
#pto-prototype .rv-color-swatches{display:flex;align-items:center;gap:5px}
#pto-prototype .rv-color-dot{width:14px;height:14px;min-height:14px;border-radius:50%;padding:0;border:2px solid #ffffff;box-shadow:0 0 0 1px #0003;cursor:pointer;transition:transform .12s ease}
#pto-prototype .rv-color-dot:hover{transform:scale(1.2)}
#pto-prototype .rv-color-dot[aria-pressed=true]{box-shadow:0 0 0 2px var(--pto-ink);transform:scale(1.15)}
#pto-prototype .rv-color-dot[data-c=blue]{background:#2563eb}
#pto-prototype .rv-color-dot[data-c=amber]{background:#d97706}
#pto-prototype .rv-color-dot[data-c=purple]{background:#7c3aed}
#pto-prototype .rv-color-dot[data-c=green]{background:#16a34a}
#pto-prototype .rv-color-dot[data-c=teal]{background:#0d9488}
#pto-prototype .rv-color-dot[data-c=rose]{background:#e11d48}
#pto-prototype .rv-color-dot[data-c=slate]{background:#475569}

#pto-prototype .rv-focus-head-actions{display:flex;align-items:center;gap:4px}
#pto-prototype .rv-focus-btn{display:inline-flex;align-items:center;gap:4px;height:24px;min-height:24px;padding:0 8px;border:1px solid var(--pto-line);border-radius:6px;background:var(--pto-surface);color:var(--pto-ink);font-size:11px;font-weight:500;cursor:pointer}
#pto-prototype .rv-focus-btn:hover{border-color:var(--nc);color:var(--nc)}
#pto-prototype .rv-focus-close{width:24px;padding:0;justify-content:center;font-size:15px;line-height:1}

#pto-prototype .rv-focus-body{padding:11px 13px 13px;max-height:390px;overflow-y:auto;display:flex;flex-direction:column;gap:11px;overscroll-behavior:contain}
#pto-prototype .rv-focus-title{margin:0;font-size:15px;font-weight:700;color:var(--pto-ink);line-height:1.25}
#pto-prototype .rv-focus-desc{font-size:12px;color:var(--pto-muted);line-height:1.4;margin-top:3px}
#pto-prototype .rv-focus-io{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-top:7px}
#pto-prototype .rv-focus-io-box{padding:6px 8px;border-radius:7px;background:var(--pto-bg);border:1px solid var(--pto-line);font-size:10.5px;line-height:1.35;color:var(--pto-ink)}
#pto-prototype .rv-focus-io-box b{display:block;font-size:9.5px;text-transform:uppercase;letter-spacing:.4px;color:var(--pto-muted);margin-bottom:2px}

#pto-prototype .rv-focus-sec{border:1px solid var(--pto-line);border-radius:9px;padding:8px 10px;background:color-mix(in srgb,var(--pto-bg) 72%,var(--pto-surface))}
#pto-prototype .rv-focus-sec-head{display:flex;align-items:center;justify-content:space-between;gap:6px;margin-bottom:7px;font-size:11px;font-weight:700;color:var(--pto-ink)}
#pto-prototype .rv-focus-sec-head span{display:inline-flex;align-items:center;gap:5px}
#pto-prototype .rv-focus-sec-head svg{width:13px;height:13px;color:var(--nc)}

#pto-prototype .rv-people-list{display:flex;flex-wrap:wrap;gap:6px}
#pto-prototype .rv-person-chip{display:inline-flex;align-items:center;gap:6px;padding:4px 7px 4px 5px;border-radius:999px;border:1px solid color-mix(in srgb,var(--nc) 28%,var(--pto-line));background:var(--pto-surface);font-size:11px;max-width:100%}
#pto-prototype .rv-person-ava{width:22px;height:22px;border-radius:50%;background:color-mix(in srgb,var(--nc) 18%,var(--pto-bg));color:var(--nc);font-size:9.5px;font-weight:700;display:grid;place-items:center;flex-shrink:0}
#pto-prototype .rv-person-info{display:flex;flex-direction:column;min-width:0;line-height:1.15}
#pto-prototype .rv-person-info strong{font-size:11px;font-weight:600;color:var(--pto-ink);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:155px}
#pto-prototype .rv-person-info small{font-size:9.5px;color:var(--pto-muted);margin-top:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:155px}
#pto-prototype .rv-person-del{border:0;background:transparent;color:var(--pto-muted);cursor:pointer;width:16px;height:16px;min-height:16px;padding:0;border-radius:50%;display:grid;place-items:center;font-size:12px}
#pto-prototype .rv-person-del:hover{background:var(--pto-red-fill);color:var(--pto-red)}

#pto-prototype .rv-inline-add{display:flex;gap:5px;margin-top:7px}
#pto-prototype .rv-inline-add input{flex:1;min-width:0;padding:5px 8px;font-size:11px;border:1px solid var(--pto-line);border-radius:6px;background:var(--pto-surface);color:var(--pto-ink)}
#pto-prototype .rv-inline-add select{flex-shrink:0;padding:5px 6px;font-size:11px;font-weight:600;border:1px solid var(--pto-line);border-radius:6px;background:var(--pto-surface);color:var(--pto-ink);cursor:pointer}
#pto-prototype .rv-inline-add button{flex-shrink:0;padding:4px 9px;min-height:26px;font-size:11px}
#pto-prototype .rv-doc-item.rv-doc-mock{border-style:dashed;background:color-mix(in srgb,var(--pto-bg) 55%,var(--pto-surface))}
#pto-prototype .rv-doc-name.rv-doc-mock-name{cursor:default}
#pto-prototype .rv-doc-name.rv-doc-mock-name:hover{color:var(--pto-ink);text-decoration:none}
#pto-prototype .rv-doc-ext[data-ext=PDF]{background:light-dark(#fee2e2,#451a1a);color:light-dark(#b91c1c,#fca5a5)}
#pto-prototype .rv-doc-ext[data-ext=XLSX],#pto-prototype .rv-doc-ext[data-ext=XLS]{background:light-dark(#dcfce7,#143824);color:light-dark(#15803d,#86efac)}
#pto-prototype .rv-doc-ext[data-ext=DOCX],#pto-prototype .rv-doc-ext[data-ext=DOC]{background:light-dark(#dbeafe,#172b4d);color:light-dark(#1d4ed8,#93c5fd)}
#pto-prototype .rv-doc-ext[data-ext=DWG],#pto-prototype .rv-doc-ext[data-ext=DXF],#pto-prototype .rv-doc-ext[data-ext=STKS]{background:light-dark(#fef3c7,#422b0e);color:light-dark(#b45309,#fcd34d)}
#pto-prototype .rv-doc-ext[data-ext=GSFX]{background:light-dark(#f3e8ff,#31184d);color:light-dark(#7e22ce,#d8b4fe)}
#pto-prototype .rv-doc-ext[data-ext=JPG],#pto-prototype .rv-doc-ext[data-ext=PNG]{background:light-dark(#ccfbf1,#123836);color:light-dark(#0f766e,#5eead4)}
#pto-prototype .rv-focus-sublist{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:5px}
#pto-prototype .rv-focus-subitem{display:flex;align-items:center;gap:7px;font-size:11.5px;line-height:1.35}
#pto-prototype .rv-focus-subitem[data-done=true] span{text-decoration:line-through;color:var(--pto-muted)}
#pto-prototype .rv-focus-subitem-del{margin-left:auto;border:0;background:transparent;color:var(--pto-muted);cursor:pointer;width:18px;height:18px;min-height:18px;padding:0;border-radius:4px;font-size:12px}
#pto-prototype .rv-focus-subitem-del:hover{background:var(--pto-red-fill);color:var(--pto-red)}
#pto-prototype .rv-focus-empty{font-size:11px;color:var(--pto-muted)}

/* === Partners section (static HTML before footer) === */
#pto-prototype .pto-partners{padding:24px 32px 26px;border-top:1px solid var(--pto-line);background:color-mix(in srgb,var(--pto-surface) 55%,var(--pto-bg))}
#pto-prototype .pto-partners-head{margin-bottom:14px}
#pto-prototype .pto-partners-head h2{margin:3px 0 0;font-size:18px;font-weight:700;letter-spacing:-.2px;color:var(--pto-ink)}
#pto-prototype .pto-partners-grid{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:12px}
#pto-prototype .pto-partner-card{display:flex;flex-direction:column;gap:6px;padding:13px 14px;border:1px solid var(--pto-line);border-radius:10px;background:var(--pto-surface);transition:border-color .16s ease,box-shadow .16s ease}
@media(hover:hover){#pto-prototype .pto-partner-card:hover{border-color:color-mix(in srgb,var(--pto-blue) 45%,var(--pto-line));box-shadow:0 6px 18px #101d330f}}
#pto-prototype .pto-partner-card h3{margin:0;font-size:14px;font-weight:600;line-height:1.3}
#pto-prototype .pto-partner-card h3 a{color:var(--pto-blue);text-decoration:none}
#pto-prototype .pto-partner-card h3 a:hover{text-decoration:underline}
#pto-prototype .pto-partner-card p{margin:0;font-size:12px;line-height:1.45;color:var(--pto-muted)}
@media(max-width:1280px){#pto-prototype .pto-partners-grid{grid-template-columns:repeat(3,minmax(0,1fr))}}
@media(max-width:900px){#pto-prototype .pto-partners{padding:20px 18px}#pto-prototype .pto-partners-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(max-width:600px){#pto-prototype .pto-partners{padding:18px 14px}#pto-prototype .pto-partners-grid{grid-template-columns:1fr}}
`;

html = replaceExact(
  html,
  `@media(pointer:coarse){#pto-prototype .rv-map-node .rv-port::before{content:'';position:absolute;inset:-10px}#pto-prototype .rv-map-node .rv-port{width:24px;height:24px;min-height:24px}#pto-prototype .rv-port[data-side=right]{right:-12px;top:calc(50% - 12px)}#pto-prototype .rv-port[data-side=left]{left:-12px;top:calc(50% - 12px)}#pto-prototype .rv-port[data-side=top]{top:-12px;left:calc(50% - 12px)}#pto-prototype .rv-port[data-side=bottom]{bottom:-12px;left:calc(50% - 12px)}#pto-prototype .rv-canvas-controls button{min-height:44px}}
</style>`,
  `@media(pointer:coarse){#pto-prototype .rv-map-node .rv-port::before{content:'';position:absolute;inset:-10px}#pto-prototype .rv-map-node .rv-port{width:24px;height:24px;min-height:24px}#pto-prototype .rv-port[data-side=right]{right:-12px;top:calc(50% - 12px)}#pto-prototype .rv-port[data-side=left]{left:-12px;top:calc(50% - 12px)}#pto-prototype .rv-port[data-side=top]{top:-12px;left:calc(50% - 12px)}#pto-prototype .rv-port[data-side=bottom]{bottom:-12px;left:calc(50% - 12px)}#pto-prototype .rv-canvas-controls button{min-height:44px}}
${studioCss}
</style>`,
  'inject studioCss'
);

// 7. Inject v0.4 Studio JS right before initialization at the end of the review IIFE
const studioJs = `
// === v0.5 Studio Enhancement: Tool Rail, Card Subprocesses, Card Documents, Multi-Maps & Instant SSE Sync ===
let serverRev = 0, serverLoaded = false, syncState = 'loading', saveTimer = null, saveInFlight = false, pendingSave = false;
let attachTargetNodeId = null, uploadingNodeId = null, spacePanPrevMode = null, stickyGesture = null;
let focusedNodeId = null;
let sseConnected = false, sseSource = null, pendingRemotePull = false, pullingRemote = false;
const clientId = uid('tab');
const urlMapParam = new URLSearchParams(location.search).get('map');
let currentMapId = urlMapParam || 'prana-e2e';
let mapsList = [{ id: 'prana-e2e', name: 'ООО ПРАНА · Сквозной процесс (4 этапа)', rev: 0 }];

const docFileInput = document.createElement('input');
docFileInput.type = 'file';
docFileInput.multiple = true;
docFileInput.hidden = true;
app.appendChild(docFileInput);

function refreshIcons(){
  if(typeof lucide !== 'undefined') lucide.createIcons({ attrs: { width: 16, height: 16 } });
}

function fmtBytes(bytes){
  const n = Number(bytes) || 0;
  if(n < 1024) return n + ' Б';
  if(n < 1024 * 1024) return (n / 1024).toFixed(n < 10240 ? 1 : 0) + ' КБ';
  return (n / (1024 * 1024)).toFixed(1) + ' МБ';
}

function fileExt(name){
  const m = String(name || '').match(/\\.([a-zA-Z0-9]{1,5})$/);
  return m ? m[1].toUpperCase().slice(0, 4) : 'FILE';
}

function currentMapObj(){
  return mapsList.find(m => m.id === currentMapId) || mapsList[0] || { id: currentMapId, name: 'Основная карта' };
}

function syncUrlMapParam(mapId){
  try {
    const u = new URL(location.href);
    if(mapId && mapId !== 'main') u.searchParams.set('map', mapId);
    else u.searchParams.delete('map');
    history.replaceState(null, '', u.pathname + u.search + u.hash);
  } catch {}
}

function syncLabelText(){
  if(syncState === 'synced') return sseConnected ? 'Онлайн · мгновенно' : 'Сохранено на сервере';
  return { loading: 'Загрузка…', saving: 'Сохранение…', offline: 'Только локально' }[syncState] || 'Готово';
}

function syncBadgeHtml(){
  return \`<span class="rv-sync-badge" data-sync="\${syncState}" aria-live="polite"><span class="rv-sync-dot"></span>\${syncLabelText()}</span>\`;
}

function updateSyncBadge(){
  app.querySelectorAll('.rv-sync-badge').forEach(el => {
    el.dataset.sync = syncState;
    el.innerHTML = \`<span class="rv-sync-dot"></span>\${syncLabelText()}\`;
  });
}

function ensureLayoutV4(){
  ensureLayout();
  if(!Array.isArray(db.notes)) db.notes = [];
  for(const n of [...db.nodes, ...db.groups]){
    if(!Array.isArray(n.docs)) n.docs = [];
    if(!Array.isArray(n.subprocesses)) n.subprocesses = [];
    if(!Array.isArray(n.people)) n.people = [];
  }
}

function isUserBusyEditing(){
  if(gesture || stickyGesture || relinkGesture || !modalLayer.hidden) return true;
  const activeTag = document.activeElement?.tagName;
  return ['INPUT', 'TEXTAREA', 'SELECT'].includes(activeTag);
}

async function flushServerSave(){
  if(!serverLoaded) return;
  if(saveInFlight){ pendingSave = true; return; }
  saveInFlight = true;
  syncState = 'saving';
  updateSyncBadge();
  try {
    const res = await fetch('/api/state?map=' + encodeURIComponent(currentMapId), {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', 'X-Client-Id': clientId },
      body: JSON.stringify({ state: db }),
    });
    if(!res.ok) throw new Error('HTTP ' + res.status);
    const data = await res.json();
    if(typeof data.rev === 'number') serverRev = data.rev;
    syncState = 'synced';
  } catch {
    syncState = 'offline';
  } finally {
    saveInFlight = false;
    updateSyncBadge();
    if(pendingSave){
      pendingSave = false;
      flushServerSave();
    } else if(pendingRemotePull && !isUserBusyEditing()){
      pendingRemotePull = false;
      pullLatestFromServer();
    }
  }
}

function scheduleServerSave(immediate = false){
  if(!serverLoaded) return;
  clearTimeout(saveTimer);
  if(immediate){ flushServerSave(); return; }
  syncState = 'saving';
  updateSyncBadge();
  saveTimer = setTimeout(flushServerSave, 300);
}

const _origPersist = persist;
persist = function(options = {}){
  try { if(canStore) localStorage.setItem(key + ':' + currentMapId, JSON.stringify(db)); } catch { canStore = false; }
  updateCount();
  if(options?.skipServer) return;
  scheduleServerSave(!!options?.immediate);
};

async function pullLatestFromServer(force = false){
  if(!serverLoaded || pullingRemote) return;
  if(!force && (saveInFlight || saveTimer || isUserBusyEditing())){
    pendingRemotePull = true;
    return;
  }
  pullingRemote = true;
  try {
    const q = '/api/state?map=' + encodeURIComponent(currentMapId) + (force ? '' : '&since=' + serverRev);
    const res = await fetch(q, { cache: 'no-store' });
    if(res.status === 204) return;
    if(!res.ok) return;
    const data = await res.json();
    if(Array.isArray(data.maps) && data.maps.length) mapsList = data.maps;
    if(data.id && data.id !== currentMapId){
      currentMapId = data.id;
      syncUrlMapParam(currentMapId);
    }
    if(data && data.state && (force || Number(data.rev) > serverRev)){
      const keepInspector = inspector ? { ...inspector } : null;
      db = loadDb(data.state);
      serverRev = Number(data.rev) || 1;
      ensureLayoutV4();
      if(keepInspector && keepInspector.kind !== 'new'){
        const stillExists = keepInspector.kind === 'edge'
          ? db.edges.some(e => e.id === keepInspector.id)
          : !!nodeBy(keepInspector.id);
        inspector = stillExists ? keepInspector : null;
      }
      persist({ skipServer: true });
      app.ptoNavigate(view.page, view.tab);
    }
  } catch {}
  finally {
    pullingRemote = false;
  }
}

async function refreshMapsListFromServer(){
  try {
    const res = await fetch('/api/maps', { cache: 'no-store' });
    if(!res.ok) return;
    const data = await res.json();
    if(Array.isArray(data.maps) && data.maps.length){
      mapsList = data.maps;
      const exists = mapsList.some(m => m.id === currentMapId);
      if(!exists){
        await switchMap(mapsList[0].id);
        report('Текущая копия была удалена другим участником — переключено на «' + mapsList[0].name + '».');
        return;
      }
      const bar = app.querySelector('.rv-map-bar');
      if(bar && !isUserBusyEditing()){
        bar.outerHTML = mapBarHtml();
        refreshIcons();
      }
    }
  } catch {}
}

function connectSSE(){
  if(typeof EventSource === 'undefined') return;
  try {
    sseSource?.close();
    sseSource = new EventSource('/api/events');
    sseSource.addEventListener('connected', () => {
      sseConnected = true;
      updateSyncBadge();
    });
    sseSource.addEventListener('sync', ev => {
      try {
        const msg = JSON.parse(ev.data);
        if(msg.clientId && msg.clientId === clientId) return;
        if(msg.type === 'maps'){
          refreshMapsListFromServer();
          return;
        }
        if(msg.type === 'state' && msg.mapId === currentMapId && Number(msg.rev) > serverRev){
          pullLatestFromServer(false);
        }
      } catch {}
    });
    sseSource.onerror = () => {
      sseConnected = false;
      updateSyncBadge();
    };
  } catch {}
}

async function switchMap(nextMapId){
  if(!nextMapId || nextMapId === currentMapId) return;
  if(saveTimer){
    clearTimeout(saveTimer);
    saveTimer = null;
    await flushServerSave();
  }
  currentMapId = nextMapId;
  syncUrlMapParam(currentMapId);
  focusedNodeId = null;
  inspector = null;
  selection = [];
  undoStack = [];
  redoStack = [];
  cameraReady = false;
  serverRev = 0;
  syncState = 'loading';
  updateSyncBadge();
  try {
    const res = await fetch('/api/state?map=' + encodeURIComponent(currentMapId), { cache: 'no-store' });
    if(!res.ok) throw new Error('HTTP ' + res.status);
    const data = await res.json();
    if(Array.isArray(data.maps) && data.maps.length) mapsList = data.maps;
    if(data.id) currentMapId = data.id;
    if(data.state){
      db = loadDb(data.state);
      serverRev = Number(data.rev) || 1;
    } else {
      db = { schema: 2, revision: '0.5', nodes: copy(baseNodes).map(n => ({ ...n, docs: [], subprocesses: [] })), edges: copy(baseEdges), groups: [], comments: [], notes: [] };
      serverRev = Number(data.rev) || 0;
    }
    syncState = 'synced';
    ensureLayoutV4();
    persist({ skipServer: true });
    app.ptoNavigate(view.page, view.tab);
    report('Открыта карта: «' + currentMapObj().name + '».');
  } catch {
    syncState = 'offline';
    updateSyncBadge();
    report('Не удалось загрузить выбранную карту.');
  }
}

app.rvOpenMap = async (mapId) => {
  app.ptoNavigate('logic');
  if(mapId && mapId !== currentMapId){
    await switchMap(mapId);
  }
};

async function initServerSync(){
  try {
    const res = await fetch('/api/state?map=' + encodeURIComponent(currentMapId), { cache: 'no-store' });
    if(!res.ok) throw new Error('HTTP ' + res.status);
    const data = await res.json();
    if(Array.isArray(data.maps) && data.maps.length) mapsList = data.maps;
    if(data.id){
      currentMapId = data.id;
      if(urlMapParam) syncUrlMapParam(currentMapId);
    }
    if(data && data.state){
      db = loadDb(data.state);
      serverRev = Number(data.rev) || 1;
      serverLoaded = true;
      syncState = 'synced';
      ensureLayoutV4();
      cameraReady = false;
      app.ptoNavigate(view.page, view.tab);
      persist({ skipServer: true });
      updateSyncBadge();
    } else {
      serverLoaded = true;
      ensureLayoutV4();
      await flushServerSave();
      app.ptoNavigate(view.page, view.tab);
    }
    connectSSE();
  } catch {
    serverLoaded = false;
    syncState = 'offline';
    updateSyncBadge();
  }
}

// Fallback poll every 10s (in case SSE is interrupted) + flush deferred remote pull after user finishes typing/dragging
setInterval(() => {
  if(!serverLoaded || document.visibilityState !== 'visible') return;
  if(pendingRemotePull && !saveInFlight && !saveTimer && !isUserBusyEditing()){
    pendingRemotePull = false;
    pullLatestFromServer(false);
    return;
  }
  if(!sseConnected) pullLatestFromServer(false);
}, 4000);

app.addEventListener('focusout', () => {
  if(pendingRemotePull && !saveInFlight && !saveTimer){
    setTimeout(() => {
      if(pendingRemotePull && !isUserBusyEditing()){
        pendingRemotePull = false;
        pullLatestFromServer(false);
      }
    }, 200);
  }
});

function toolHintText(){
  const hints = {
    work: 'Выбор (V): клик — свойства · перетаскивание — сдвиг · точка на карточке — связь · файл можно перетащить на карточку',
    pan: 'Рука (H): зажмите и двигайте карту в любом месте · также работает удержание Пробела',
    'add-node': 'Новый процесс (N): нажмите на свободное место карты, чтобы создать карточку',
    sticky: 'Стикер (S): нажмите на свободное место карты, чтобы добавить заметку',
    link: selection.length ? 'Первый процесс выбран — нажмите на второй для создания связи' : 'Связать (L): выберите первую карточку, затем вторую',
    group: selection.length ? 'Первый процесс выбран — нажмите на второй для объединения' : 'Объединить (G): выберите две карточки для общего этапа',
    comment: 'Комментарий (C): нажмите на карточку, связь или свободное место карты',
    attach: 'Прикрепить документ (D): нажмите на нужную карточку, чтобы загрузить файл с компьютера',
    erase: 'Ластик (X): нажмите на карточку, стикер или связь, чтобы удалить (можно отменить Ctrl+Z)',
  };
  return hints[mode] || hints.work;
}

toolbarRender = function(){
  if(view.page === 'logic'){
    toolbar.innerHTML = \`<span class="rv-toolbar-label">Карта</span>\${syncBadgeHtml()}<span class="rv-toolbar-spacer"></span><button type="button" class="rv-tool cursor-interaction" data-rv-action="export">Передать правки</button><button type="button" class="rv-tool cursor-interaction" data-rv-action="import">Восстановить</button><div class="rv-hint \${mode !== 'work' ? 'active' : ''}" role="status">\${toolHintText()}</div>\`;
    syncDockState();
    return;
  }
  const hints = {
    work: 'Карточка: правка · Перетаскивание: перемещение · Точка на карточке: новая связь',
    comment: 'Нажмите на поле, кнопку или свободное место. Клик оставит пометку и не выполнит действие.',
    link: selection.length ? 'Первый элемент выбран. Нажмите на второй элемент или процесс.' : 'Нажмите на первый, затем на второй элемент. Связь можно задать и на рабочем экране.',
    group: selection.length ? 'Выбран первый процесс. Выберите второй для общего этапа.' : 'Выберите два процесса, которые нужно объединить в общий этап.',
  };
  toolbar.innerHTML = \`<span class="rv-toolbar-label">Редактор</span>\${[['work','Выбор'],['comment','＋ Комментарий'],['link','Связать'],['group','Объединить']].map(([id,t])=>\`<button type="button" class="rv-tool cursor-interaction" data-rv-mode="\${id}" aria-pressed="\${mode===id}">\${t}</button>\`).join('')}<span class="rv-toolbar-spacer"></span>\${syncBadgeHtml()}<button type="button" class="rv-tool cursor-interaction" data-rv-action="undo" \${!undoStack.length?'disabled':''}>↶ Отменить</button><button type="button" class="rv-tool cursor-interaction" data-rv-action="redo" \${!redoStack.length?'disabled':''}>Вернуть</button><button type="button" class="rv-tool cursor-interaction" data-rv-action="export">Передать правки</button><button type="button" class="rv-tool cursor-interaction" data-rv-action="import">Восстановить</button><div class="rv-hint \${mode!=='work'?'active':''}" role="status">\${hints[mode]||hints.work}</div>\`;
};

function dockHtml(){
  const toolBtn = (id, iconName, labelText, hotkey) => \`<button type="button" class="rv-dock-btn cursor-interaction" data-dock-tool="\${id}" aria-pressed="\${mode === id}" aria-label="\${labelText} (\${hotkey})" title="\${labelText} (\${hotkey})" data-tooltip="\${labelText} (\${hotkey})" data-tooltip-placement="right"><i data-lucide="\${iconName}" aria-hidden="true"></i><span class="rv-dock-key" aria-hidden="true">\${hotkey}</span></button>\`;
  const actBtn = (action, iconName, labelText, disabled = false) => \`<button type="button" class="rv-dock-btn cursor-interaction" data-rv-action="\${action}" aria-label="\${labelText}" title="\${labelText}" data-tooltip="\${labelText}" data-tooltip-placement="right" \${disabled ? 'aria-disabled="true"' : ''}><i data-lucide="\${iconName}" aria-hidden="true"></i></button>\`;
  return \`<div class="rv-dock" role="toolbar" aria-orientation="vertical" aria-label="Инструменты карты процесса" aria-controls="rv-map" focusgroup="toolbar wrap block">
    <div class="rv-dock-group" role="group" aria-label="Навигация">
      \${toolBtn('work', 'mouse-pointer-2', 'Выбор и перемещение', 'V')}
      \${toolBtn('pan', 'hand', 'Рука — двигать карту', 'H')}
    </div>
    <span class="rv-dock-sep" role="separator" aria-orientation="horizontal"></span>
    <div class="rv-dock-group" role="group" aria-label="Создание и структура">
      \${toolBtn('add-node', 'square-plus', 'Новый процесс — клик по карте', 'N')}
      \${toolBtn('sticky', 'sticky-note', 'Стикер-заметка', 'S')}
      \${toolBtn('link', 'arrow-up-right', 'Связать процессы', 'L')}
      \${toolBtn('group', 'layers', 'Объединить в общий этап', 'G')}
    </div>
    <span class="rv-dock-sep" role="separator" aria-orientation="horizontal"></span>
    <div class="rv-dock-group" role="group" aria-label="Пометки, документы и удаление">
      \${toolBtn('comment', 'message-square-plus', 'Комментарий', 'C')}
      \${toolBtn('attach', 'paperclip', 'Прикрепить документ к карточке', 'D')}
      \${toolBtn('erase', 'eraser', 'Ластик — удалить элемент', 'X')}
    </div>
    <span class="rv-dock-sep" role="separator" aria-orientation="horizontal"></span>
    <div class="rv-dock-group" role="group" aria-label="История и выравнивание">
      \${actBtn('undo', 'undo-2', 'Отменить (Ctrl+Z)', !undoStack.length)}
      \${actBtn('redo', 'redo-2', 'Вернуть (Ctrl+Shift+Z)', !redoStack.length)}
      \${actBtn('auto-layout', 'layout-grid', 'Выровнять схему')}
    </div>
  </div>\`;
}

function syncDockState(){
  const canvas = studio();
  if(canvas) canvas.dataset.tool = mode;
  app.querySelectorAll('.rv-dock-btn[data-dock-tool]').forEach(b => {
    b.setAttribute('aria-pressed', String(b.dataset.dockTool === mode));
  });
  const undoB = app.querySelector('.rv-dock-btn[data-rv-action="undo"]');
  if(undoB){
    if(undoStack.length) undoB.removeAttribute('aria-disabled');
    else undoB.setAttribute('aria-disabled', 'true');
  }
  const redoB = app.querySelector('.rv-dock-btn[data-rv-action="redo"]');
  if(redoB){
    if(redoStack.length) redoB.removeAttribute('aria-disabled');
    else redoB.setAttribute('aria-disabled', 'true');
  }
}

function initDockRovingTabindex(){
  if('focusGroup' in HTMLElement.prototype) return;
  const bar = app.querySelector('.rv-dock');
  if(!bar || bar.dataset.rovingReady) return;
  bar.dataset.rovingReady = '1';
  const items = [...bar.querySelectorAll('button')];
  items.forEach((b, i) => { b.tabIndex = i === 0 ? 0 : -1; });
  bar.addEventListener('focusin', ({ target }) => {
    if(items.includes(target)) items.forEach(b => { b.tabIndex = b === target ? 0 : -1; });
  });
  bar.addEventListener('keydown', e => {
    const idx = items.indexOf(document.activeElement);
    if(idx === -1) return;
    let next = null;
    if(e.key === 'ArrowDown') next = (idx + 1) % items.length;
    else if(e.key === 'ArrowUp') next = (idx - 1 + items.length) % items.length;
    else if(e.key === 'Home') next = 0;
    else if(e.key === 'End') next = items.length - 1;
    if(next === null) return;
    e.preventDefault();
    items[next].focus();
  });
}

function docBadgeHtml(n){
  const list = Array.isArray(n.docs) ? n.docs : [];
  if(!list.length) return '';
  const names = list.map(d => d.name).join(', ');
  const labelText = \`Документы (\${list.length}): \${names}\`;
  return \`<button type="button" class="rv-card-doc-badge cursor-interaction" data-rv-open-docs="\${n.id}" aria-label="\${esc(labelText)}" title="\${esc(labelText)}" data-tooltip="\${esc(labelText)}"><i data-lucide="file-text" aria-hidden="true"></i><span>\${list.length}</span></button>\`;
}

function stickyHtml(s){
  const swatches = [['yellow','Жёлтый'],['blue','Синий'],['green','Зелёный'],['pink','Розовый']];
  return \`<aside class="rv-sticky" data-rv-sticky="\${s.id}" data-color="\${s.color || 'yellow'}" style="left:\${s.x}px;top:\${s.y}px" aria-label="Стикер-заметка">
    <div class="rv-sticky-head" data-rv-sticky-drag="\${s.id}">
      <div class="rv-sticky-colors">\${swatches.map(([c,t]) => \`<button type="button" class="rv-sticky-swatch" data-swatch="\${c}" data-rv-sticky-color="\${s.id}" aria-pressed="\${(s.color || 'yellow') === c}" aria-label="\${t} стикер" title="\${t}"></button>\`).join('')}</div>
      <button type="button" class="rv-sticky-del" data-rv-sticky-del="\${s.id}" aria-label="Удалить стикер" title="Удалить стикер">×</button>
    </div>
    <textarea class="rv-sticky-text" data-rv-sticky-text="\${s.id}" maxlength="1500" placeholder="Быстрая заметка…">\${esc(s.text || '')}</textarea>
  </aside>\`;
}

const queueLabels = {
  '': 'Без тега очереди',
  q0: 'Очередь 0 · Обследование',
  q1: 'Очередь 1 · Пилот ИТД',
  q2: 'Очередь 2 · Акты и журналы',
  q3: 'Очередь 3 · Факт СМР',
  q4: 'Очередь 4 · Сметы',
  q5: 'Очередь 5 · Проектирование',
  manual: 'Ручной шаг',
};

function queueBadgeHtml(n){
  if(!n.queue || !queueLabels[n.queue]) return '';
  return \`<div class="rv-queue-row"><span class="rv-queue-pill" data-q="\${esc(n.queue)}">\${esc(queueLabels[n.queue])}</span></div>\`;
}

function zonesHtml(){
  const list = Array.isArray(db.zones) ? db.zones : [];
  return list.map(z => \`<div class="rv-zone" data-color="\${esc(z.color || 'blue')}" style="left:\${z.x}px;top:\${z.y}px;width:\${z.w}px;height:\${z.h}px">
    <div class="rv-zone-title">\${esc(z.title)}</div>
    \${z.subtitle ? \`<div class="rv-zone-sub">\${esc(z.subtitle)}</div>\` : ''}
  </div>\`).join('');
}

function cardSublistHtml(n){
  const list = Array.isArray(n.subprocesses) ? n.subprocesses : [];
  if(!list.length) return '';
  const doneCount = list.filter(s => s.done).length;
  const shown = list.slice(0, 4);
  const rest = list.length - shown.length;
  return \`<div class="rv-card-sublist">
    <div class="rv-card-subhead"><span>Процессы</span><span>\${doneCount}/\${list.length}</span></div>
    <ul class="rv-card-subitems">\${shown.map(s => \`<li class="rv-card-subitem" data-done="\${!!s.done}">
      <button type="button" class="rv-sub-check" data-rv-sub-toggle="\${n.id}:\${s.id}" aria-pressed="\${!!s.done}" aria-label="\${esc(s.title)}">\${s.done ? '✓' : ''}</button>
      <span class="rv-card-subitem-text" title="\${esc(s.title)}">\${esc(s.title)}</span>
    </li>\`).join('')}</ul>
    \${rest > 0 ? \`<button type="button" class="rv-sub-more" data-rv-open-subs="\${n.id}">+ ещё \${rest}…</button>\` : ''}
  </div>\`;
}

function mapBarHtml(){
  const cur = currentMapObj();
  const quickLabels = {
    'prana-e2e': 'Все 4 этапа',
    'prana-stage1-cad': 'Этап 1 · Проектирование',
    'prana-stage2-smr': 'Этап 2 · СМР',
    'prana-stage3-smeta': 'Этап 3 · Смета',
    'prana-itd-1891': 'Этап 4 · ИТД 18/9/1',
    'main': 'Основная карта',
  };
  const tabsHtml = \`<div class="rv-map-quick-pills" role="tablist" aria-label="Карты (перетащите для смены порядка)">\${mapsList.map(m =>
    \`<button type="button" role="tab" draggable="true" aria-selected="\${m.id === cur.id}" class="rv-map-pill cursor-interaction \${m.id === cur.id ? 'is-active' : ''}" data-rv-switch-map="\${esc(m.id)}" title="Нажмите, чтобы открыть · Потяните, чтобы поменять порядок"><span class="rv-map-pill-grip" aria-hidden="true">⋮⋮</span>\${esc(quickLabels[m.id] || m.name)}</button>\`
  ).join('')}</div>\`;
  return \`<div class="rv-map-bar" aria-label="Управление картами">
    <span class="rv-map-bar-label">Карты:</span>
    \${tabsHtml}
    <div class="rv-map-bar-actions">
      <button type="button" class="pto-button cursor-interaction" data-rv-action="copy-map-modal"><i data-lucide="copy" aria-hidden="true"></i>Копировать</button>
      <button type="button" class="pto-button cursor-interaction" data-rv-action="rename-map-modal" title="Переименовать карту"><i data-lucide="pencil" aria-hidden="true"></i>Переименовать</button>
      <button type="button" class="pto-button cursor-interaction" data-rv-action="copy-map-link" title="Скопировать ссылку на эту карту"><i data-lucide="link" aria-hidden="true"></i>Ссылка</button>
      <button type="button" class="pto-button rv-delete cursor-interaction" data-rv-action="delete-map-modal" \${mapsList.length <= 1 ? 'disabled' : ''} title="Удалить текущую копию"><i data-lucide="trash-2" aria-hidden="true"></i></button>
    </div>
  </div>\`;
}

const nodeColorsList = [
  ['blue', 'Синий (Проектирование / Вход)'],
  ['amber', 'Янтарный (СМР / Сроки)'],
  ['purple', 'Фиолетовый (Смета / Проверка)'],
  ['green', 'Зелёный (ИТД / Готово)'],
  ['teal', 'Бирюзовый (Документы / Сборка)'],
  ['rose', 'Коралловый (Подпись / Заказчик)'],
  ['slate', 'Графит (Базовый)'],
];
const validNodeColors = new Set(nodeColorsList.map(([c]) => c));

function resolveNodeColor(n, idx = 0){
  if(n?.color && validNodeColors.has(n.color)) return n.color;
  const byQueue = { q5: 'blue', q3: 'amber', q4: 'purple', q1: 'green', q2: 'teal', manual: 'rose', q0: 'slate' };
  if(n?.queue && byQueue[n.queue]) return byQueue[n.queue];
  const palette = ['blue', 'teal', 'amber', 'purple', 'green', 'rose'];
  return palette[Math.abs(idx) % palette.length];
}

function initialsOf(name){
  const parts = String(name || '').trim().split(/\s+/).filter(Boolean);
  if(!parts.length) return '??';
  if(parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}

function effectivePeople(n){
  const list = Array.isArray(n.people) ? n.people : [];
  if(list.length) return list;
  const raw = String(n.owner || '').trim();
  if(!raw || raw === 'Ответственный не указан') return [];
  return raw.split(/[·,;]+/).map(s => s.trim()).filter(Boolean).map((name, i) => ({
    id: 'legacy-' + i,
    name,
    role: 'Ответственный',
    legacy: true,
  }));
}

function syncOwnerFromPeople(n){
  if(Array.isArray(n.people) && n.people.length){
    n.owner = n.people.map(p => p.name).join(' · ');
  }
}

function cardMetaBarHtml(n){
  const ppl = effectivePeople(n);
  const subs = Array.isArray(n.subprocesses) ? n.subprocesses : [];
  const doneSubs = subs.filter(s => s.done).length;
  const docs = Array.isArray(n.docs) ? n.docs : [];
  return \`<div class="rv-card-meta-bar">
    <span class="rv-meta-chip" title="Люди в карточке"><i data-lucide="users" aria-hidden="true"></i>\${ppl.length}</span>
    <span class="rv-meta-chip" title="Процессы внутри карточки"><i data-lucide="list-checks" aria-hidden="true"></i>\${subs.length ? doneSubs + '/' + subs.length : '0'}</span>
    <span class="rv-meta-chip" title="Документы карточки"><i data-lucide="file-text" aria-hidden="true"></i>\${docs.length}</span>
  </div>\`;
}

function docItemHtml(n, d){
  const isMock = !!d.mock || !d.url;
  const ext = String(d.ext || fileExt(d.name) || 'FILE').toUpperCase().slice(0, 4);
  return \`<div class="rv-doc-item \${isMock ? 'rv-doc-mock' : ''}">
    <span class="rv-doc-ext" data-ext="\${esc(ext)}">\${esc(ext)}</span>
    <div class="rv-doc-info">
      \${isMock
        ? \`<span class="rv-doc-name rv-doc-mock-name" title="\${esc(d.name)}">\${esc(d.name)}</span><span class="rv-doc-meta">Макет · \${esc(ext)}</span>\`
        : \`<a class="rv-doc-name" href="\${esc(d.url)}" target="_blank" rel="noopener noreferrer" title="\${esc(d.name)}">\${esc(d.name)}</a><span class="rv-doc-meta">\${esc(fmtBytes(d.size))}</span>\`}
    </div>
    <div class="rv-doc-actions">
      \${isMock ? '' : \`<a class="rv-doc-icon-btn" href="\${esc(d.url)}?download=1" download="\${esc(d.name)}" aria-label="Скачать \${esc(d.name)}" title="Скачать"><i data-lucide="download" aria-hidden="true"></i></a>\`}
      <button type="button" class="rv-doc-icon-btn rv-delete" data-rv-action="delete-doc" data-node-id="\${n.id}" data-doc-id="\${d.id}" aria-label="Удалить \${esc(d.name)}" title="Удалить"><i data-lucide="trash-2" aria-hidden="true"></i></button>
    </div>
  </div>\`;
}

const mockDocTypes = ['PDF', 'XLSX', 'DOCX', 'DWG', 'GSFX', 'STKS', 'JPG'];

function mockDocAddRowHtml(n, prefix){
  return \`<div class="rv-inline-add">
    <input type="text" id="\${prefix}-name-\${n.id}" maxlength="140" placeholder="Добавить макет документа…">
    <select id="\${prefix}-ext-\${n.id}" aria-label="Тип файла">\${mockDocTypes.map(t => \`<option value="\${t}">\${t}</option>\`).join('')}</select>
    <button type="button" class="pto-button cursor-interaction" data-rv-action="add-mock-doc" data-id="\${n.id}" data-prefix="\${prefix}" title="Добавить макет документа">＋</button>
  </div>\`;
}

function focusedCardInnerHtml(n, color){
  const ppl = effectivePeople(n);
  const subs = Array.isArray(n.subprocesses) ? n.subprocesses : [];
  const doneSubs = subs.filter(s => s.done).length;
  const docs = Array.isArray(n.docs) ? n.docs : [];
  const isBusy = uploadingNodeId === n.id;
  const swatchesHtml = nodeColorsList.map(([c, lbl]) =>
    \`<button type="button" class="rv-color-dot" data-c="\${c}" data-rv-set-color="\${n.id}:\${c}" aria-pressed="\${color === c}" title="\${lbl}" aria-label="\${lbl}"></button>\`
  ).join('');
  return \`<div class="rv-focus-head">
      <div class="rv-color-swatches rv-focus-interactive" aria-label="Цвет карточки">\${swatchesHtml}</div>
      <div class="rv-focus-head-actions rv-focus-interactive">
        <button type="button" class="rv-focus-btn cursor-interaction" data-rv-open-inspector="\${n.id}" title="Редактировать все поля карточки">✎ Поля</button>
        <button type="button" class="rv-focus-btn rv-focus-close cursor-interaction" data-rv-focus-close="1" title="Свернуть (Esc)" aria-label="Свернуть карточку">×</button>
      </div>
    </div>
    <div class="rv-focus-body rv-focus-interactive">
      <div>
        <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin-bottom:4px">
          <span class="rv-state" data-truth="\${n.truth}">\${truths[n.truth]}</span>
          \${n.queue && queueLabels[n.queue] ? \`<span class="rv-queue-pill" data-q="\${esc(n.queue)}">\${esc(queueLabels[n.queue])}</span>\` : ''}
        </div>
        <h3 class="rv-focus-title">\${esc(n.title)}</h3>
        \${n.description || n.sub ? \`<div class="rv-focus-desc">\${esc(n.description || n.sub)}</div>\` : ''}
        \${n.input || n.output ? \`<div class="rv-focus-io">
          <div class="rv-focus-io-box"><b>На входе</b>\${esc(n.input || '—')}</div>
          <div class="rv-focus-io-box"><b>На выходе</b>\${esc(n.output || '—')}</div>
        </div>\` : ''}
      </div>

      <section class="rv-focus-sec">
        <div class="rv-focus-sec-head"><span><i data-lucide="users" aria-hidden="true"></i>Люди (\${ppl.length})</span></div>
        \${ppl.length ? \`<div class="rv-people-list">\${ppl.map(p => \`<span class="rv-person-chip">
          <span class="rv-person-ava">\${esc(initialsOf(p.name))}</span>
          <span class="rv-person-info"><strong>\${esc(p.name)}</strong><small>\${esc(p.role || 'Участник')}</small></span>
          \${p.legacy ? '' : \`<button type="button" class="rv-person-del" data-rv-action="delete-person" data-node-id="\${n.id}" data-person-id="\${p.id}" title="Убрать" aria-label="Убрать \${esc(p.name)}">×</button>\`}
        </span>\`).join('')}</div>\` : '<div class="rv-focus-empty">Участники пока не назначены</div>'}
        <div class="rv-inline-add">
          <input type="text" id="rv-person-name-\${n.id}" maxlength="80" placeholder="Имя / ФИО…">
          <input type="text" id="rv-person-role-\${n.id}" maxlength="60" placeholder="Роль (ПТО, ГИП…)">
          <button type="button" class="pto-button cursor-interaction" data-rv-action="add-person" data-id="\${n.id}">＋</button>
        </div>
      </section>

      <section class="rv-focus-sec">
        <div class="rv-focus-sec-head"><span><i data-lucide="list-checks" aria-hidden="true"></i>Процессы (\${subs.length ? doneSubs + '/' + subs.length : '0'})</span></div>
        \${subs.length ? \`<ul class="rv-focus-sublist">\${subs.map(s => \`<li class="rv-focus-subitem" data-done="\${!!s.done}">
          <button type="button" class="rv-sub-check" data-rv-sub-toggle="\${n.id}:\${s.id}" aria-pressed="\${!!s.done}" aria-label="\${esc(s.title)}">\${s.done ? '✓' : ''}</button>
          <span>\${esc(s.title)}</span>
          <button type="button" class="rv-focus-subitem-del" data-rv-action="delete-sub" data-node-id="\${n.id}" data-sub-id="\${s.id}" title="Удалить шаг" aria-label="Удалить шаг">×</button>
        </li>\`).join('')}</ul>\` : '<div class="rv-focus-empty">Шаги внутри карточки пока не добавлены</div>'}
        <div class="rv-inline-add">
          <input type="text" id="rv-focus-sub-new-\${n.id}" maxlength="160" placeholder="Добавить процесс / шаг…">
          <button type="button" class="pto-button cursor-interaction" data-rv-action="add-sub-focus" data-id="\${n.id}">＋</button>
        </div>
      </section>

      <section class="rv-focus-sec">
        <div class="rv-focus-sec-head">
          <span><i data-lucide="file-text" aria-hidden="true"></i>Документы (\${docs.length})</span>
          <button type="button" class="rv-focus-btn cursor-interaction" data-rv-action="upload-doc-trigger" data-id="\${n.id}" \${isBusy ? 'disabled' : ''}>\${isBusy ? 'Загрузка…' : '＋ Загрузить'}</button>
        </div>
        \${docs.length ? \`<div class="rv-doc-list" style="margin-top:0">\${docs.map(d => docItemHtml(n, d)).join('')}</div>\` : '<div class="rv-focus-empty">Документы не добавлены — добавьте макет ниже или загрузите файл</div>'}
        \${mockDocAddRowHtml(n, 'rv-mock-focus')}
      </section>
    </div>\`;
}

function positionFocusedCard(){
  const canvas = studio();
  if(!canvas || !focusedNodeId) return;
  const el = canvas.querySelector(\`[data-rv-node="\${focusedNodeId}"]\`);
  const n = nodeBy(focusedNodeId);
  if(!el || !n) return;
  const z = camera.z || 1;
  const W = canvas.clientWidth;
  const H = canvas.clientHeight;
  const baseW = 410;
  const desiredScreenW = Math.min(430, Math.max(300, W - 110));
  const boost = Math.max(0.95, Math.min(2.2, (desiredScreenW / baseW) / Math.max(0.35, z)));
  const visW = baseW * z * boost;
  const naturalH = el.offsetHeight || 360;
  const visH = Math.min(H - 80, naturalH * z * boost);

  const sx = camera.x + n.x * z;
  const sy = camera.y + n.y * z;
  const cx = sx + (218 * z) / 2;
  const cy = sy + (176 * z) / 2;

  const leftPad = W > 750 ? 74 : 14;
  const leftScreen = Math.max(leftPad, Math.min(W - visW - 18, cx - visW / 2));
  const topScreen = Math.max(14, Math.min(H - visH - 56, cy - visH / 2));

  const dxWorld = (leftScreen - sx) / z;
  const dyWorld = (topScreen - sy) / z;
  el.style.transformOrigin = '0 0';
  el.style.transform = \`translate(\${dxWorld.toFixed(1)}px, \${dyWorld.toFixed(1)}px) scale(\${boost.toFixed(3)})\`;
}

function focusCard(id){
  if(!nodeBy(id)) return;
  const wasFocused = focusedNodeId === id;
  focusedNodeId = id;
  inspector = null;
  mode = 'work';
  app.ptoNavigate('logic');
  requestAnimationFrame(() => {
    if(!wasFocused) fitMap(true);
    positionFocusedCard();
    drawMap();
    setTimeout(() => { positionFocusedCard(); drawMap(); }, 260);
  });
}

function clearFocusCard(){
  if(!focusedNodeId) return;
  focusedNodeId = null;
  app.ptoNavigate('logic');
  requestAnimationFrame(() => {
    drawMap();
    setTimeout(() => drawMap(), 260);
  });
}

const _origNodeDetails = nodeDetails;
function openNodeInspector(id){
  focusedNodeId = null;
  _origNodeDetails(id);
}
nodeDetails = function(id){
  if(!nodeBy(id)) return;
  focusCard(id);
};

mapView = function(){
  ensureLayoutV4();
  const selected = selection.map(x => x.id);
  const hasFocus = !!(focusedNodeId && nodeBy(focusedNodeId));
  if(focusedNodeId && !hasFocus) focusedNodeId = null;
  return \`<div class="rv-map-header"><div><div class="pto-eyebrow">РАБОЧАЯ КАРТА КОМПАНИИ</div><h1>Карта процесса</h1><p>Нажмите на любую карточку — она раскроется с людьми, процессами и документами, а остальные карточки останутся на виду.</p></div>\${btn('＋ Добавить процесс','new-node','primary')}</div>
  \${mapBarHtml()}
  <div class="rv-studio">
    <div id="rv-map" class="rv-canvas \${hasFocus ? 'rv-has-focus' : ''}" data-tool="\${mode}" aria-label="Редактор карты процесса">
      \${dockHtml()}
      <svg class="rv-map-links" role="img" aria-label="Направленные связи процессов"></svg>
      <div class="rv-world">
        \${zonesHtml()}
        \${visibleNodes().map((n, idx) => {
          const pos = selected.indexOf(n.id);
          const count = db.comments.filter(c => c.anchor.nodeId === n.id).length;
          const color = resolveNodeColor(n, idx);
          const isFocused = n.id === focusedNodeId;
          const ppl = effectivePeople(n);
          const ownerText = ppl.length ? ppl.map(p => p.name).slice(0, 2).join(', ') + (ppl.length > 2 ? ' +' + (ppl.length - 2) : '') : 'Ответственный не указан';
          return \`<article class="rv-map-node \${n.members ? 'rv-group' : ''} \${isFocused ? 'rv-focused' : ''} \${pos >= 0 || inspector?.id === n.id ? 'rv-selected' : ''}" data-rv-node="\${n.id}" data-color="\${color}" style="left:\${n.x}px;top:\${n.y}px" aria-label="\${esc(n.title)}">
            \${isFocused ? focusedCardInnerHtml(n, color) : \`
            <div class="rv-card-top">
              <span class="rv-state" data-truth="\${n.truth}">\${truths[n.truth]}</span>
              <div class="rv-card-top-right">\${docBadgeHtml(n)}<span class="rv-grip" aria-hidden="true">⋮⋮</span></div>
            </div>
            \${queueBadgeHtml(n)}
            <button type="button" class="rv-card-body cursor-interaction" data-rv-open="\${n.id}" aria-label="Открыть: \${esc(n.title)}">
              <strong>\${esc(n.title)}</strong>
              <small>\${esc(n.description || n.sub || 'Добавьте описание процесса')}</small>
            </button>
            \${cardMetaBarHtml(n)}
            \${cardSublistHtml(n)}
            \${n.members ? \`<div class="rv-node-members">\${n.members.map(id => \`<span>\${esc(label(id))}</span>\`).join('')}</div>\` : ''}
            <div class="rv-card-bottom">
              <span>\${esc(ownerText)}</span>
              <button type="button" class="rv-card-comment cursor-interaction" data-rv-action="comment-node" data-id="\${n.id}" aria-label="Комментарий: \${esc(n.title)}">\${count ? 'Пометки ' + count : 'Пометка'}</button>
            </div>\`}
            \${['left','right','top','bottom'].map(side => \`<button type="button" class="rv-port cursor-interaction" data-rv-port="\${n.id}" data-side="\${side}" aria-label="Начать связь: \${esc(n.title)}, \${{left:'слева',right:'справа',top:'сверху',bottom:'снизу'}[side]}"></button>\`).join('')}
            \${pos >= 0 ? \`<span class="rv-pick-order">\${pos + 1}</span>\` : ''}
          </article>\`;
        }).join('')}
        \${(db.notes || []).map(stickyHtml).join('')}
      </div>
      <div class="rv-edge-labels"></div>
      <div class="rv-edge-handles"></div>
      <div class="rv-canvas-controls">\${btn('−','zoom-out','','aria-label="Уменьшить карту"')}<output id="rv-zoom-value">\${Math.round(camera.z * 100)}%</output>\${btn('+','zoom-in','','aria-label="Увеличить карту"')}\${btn('Вся карта','fit-map')}\${btn('100%','actual-size')}</div>
    </div>
    <aside class="rv-inspector" \${inspector ? '' : 'hidden'} aria-label="Свойства выбранного элемента">\${inspector ? inspectorContent() : ''}</aside>
    <div class="rv-map-foot">
      <div class="rv-status-legend">\${Object.entries(truths).map(([v,t]) => \`<span class="rv-state" data-truth="\${v}">\${t}</span>\`).join('')}</div>
      <span>Клик по карточке: раскрыть людей, процессы и документы · Пустое поле / Esc: свернуть</span>
    </div>
  </div>
  <div class="rv-local-note">Карта, цвета карточек, люди, подпроцессы, стикеры и документы синхронизируются с сервером prana-org.pro в реальном времени.</div>\`;
};
app.ptoRenderLogic = mapView;

function subsInspectorHtml(n){
  const list = Array.isArray(n.subprocesses) ? n.subprocesses : [];
  const doneCount = list.filter(s => s.done).length;
  return \`<div class="rv-subs-section" id="rv-inspector-subs">
    <div class="rv-subs-head">
      <strong>Процессы внутри карточки (\${list.length ? doneCount + '/' + list.length : '0'})</strong>
    </div>
    <div class="rv-sub-add-row">
      <input type="text" id="rv-sub-new" maxlength="160" placeholder="Добавить шаг или подпроцесс…">
      <button type="button" class="pto-button cursor-interaction" data-rv-action="add-sub" data-id="\${n.id}">＋</button>
    </div>
    \${list.length ? \`<div class="rv-sub-editor-list">\${list.map((s, idx) => \`<div class="rv-sub-editor-row" data-done="\${!!s.done}">
      <button type="button" class="rv-sub-check" data-rv-sub-toggle="\${n.id}:\${s.id}" aria-pressed="\${!!s.done}" aria-label="Выполнено">\${s.done ? '✓' : ''}</button>
      <input type="text" maxlength="160" value="\${esc(s.title)}" data-rv-sub-edit="\${n.id}:\${s.id}" aria-label="Название подпроцесса">
      <button type="button" class="rv-sub-mini-btn" data-rv-action="move-sub" data-dir="-1" data-node-id="\${n.id}" data-sub-id="\${s.id}" \${idx === 0 ? 'disabled' : ''} aria-label="Поднять выше" title="Выше">↑</button>
      <button type="button" class="rv-sub-mini-btn" data-rv-action="move-sub" data-dir="1" data-node-id="\${n.id}" data-sub-id="\${s.id}" \${idx === list.length - 1 ? 'disabled' : ''} aria-label="Опустить ниже" title="Ниже">↓</button>
      <button type="button" class="rv-sub-mini-btn rv-delete" data-rv-action="delete-sub" data-node-id="\${n.id}" data-sub-id="\${s.id}" aria-label="Удалить шаг" title="Удалить">×</button>
    </div>\`).join('')}</div>\` : ''}
  </div>\`;
}

function docsInspectorHtml(n){
  const list = Array.isArray(n.docs) ? n.docs : [];
  const isBusy = uploadingNodeId === n.id;
  return \`<div class="rv-docs-section" id="rv-inspector-docs">
    <div class="rv-docs-head">
      <strong>Документы карточки (\${list.length})</strong>
      \${btn(isBusy ? 'Загрузка…' : '＋ Загрузить', 'upload-doc-trigger', '', \`data-id="\${n.id}" \${isBusy ? 'disabled' : ''}\`)}
    </div>
    <button type="button" class="rv-doc-dropzone" data-rv-doc-drop="\${n.id}">
      <strong>\${isBusy ? 'Загружаем файл на сервер…' : 'Перетащите файл сюда или нажмите'}</strong>
      <span>PDF, Excel, Word, изображения · до 20 МБ</span>
    </button>
    \${list.length ? \`<div class="rv-doc-list">\${list.map(d => docItemHtml(n, d)).join('')}</div>\` : ''}
    \${mockDocAddRowHtml(n, 'rv-mock-insp')}
  </div>\`;
}

const _origInspectorContent = inspectorContent;
inspectorContent = function(){
  if(!inspector) return '';
  if(inspector.kind === 'edge') return _origInspectorContent();
  const n = inspector.kind === 'new' ? inspector.draft : nodeBy(inspector.id);
  if(!n) return '';
  if(!Array.isArray(n.docs)) n.docs = [];
  if(!Array.isArray(n.subprocesses)) n.subprocesses = [];
  return \`<header><h2>\${inspector.kind === 'new' ? 'Новый процесс' : n.members ? 'Общий этап' : 'Карточка процесса'}</h2>\${btn('×','close-inspector','','aria-label="Закрыть свойства"')}</header>
    \${editorInput('Название','rv-edit-title',n.title)}
    \${editorInput('Что происходит','rv-edit-description',n.description || n.sub, true)}
    \${editorInput('Входные данные','rv-edit-input',n.input, true)}
    \${editorInput('Результат','rv-edit-output',n.output, true)}
    \${editorInput('Ответственный','rv-edit-owner',n.owner)}
    <label class="rv-field">Что известно о процессе<select id="rv-edit-truth">\${Object.entries(truths).map(([v,t])=>\`<option value="\${v}" \${v===(n.truth||'proposal')?'selected':''}>\${t}</option>\`).join('')}</select></label>
    <label class="rv-field">Очередь автоматизации<select id="rv-edit-queue">\${Object.entries(queueLabels).map(([v,t])=>\`<option value="\${v}" \${v===(n.queue||'')?'selected':''}>\${t}</option>\`).join('')}</select></label>
    <label class="rv-field">Цвет карточки<select id="rv-edit-color">\${nodeColorsList.map(([c,t])=>\`<option value="\${c}" \${c===resolveNodeColor(n,0)?'selected':''}>\${t}</option>\`).join('')}</select></label>
    \${n.members ? \`<div class="rv-members">\${n.members.map(id=>\`<span>\${esc(label(id))}</span>\`).join('')}</div><label class="rv-group-rule"><input type="checkbox" id="rv-edit-wait" \${n.waitAll?'checked':''}>Все процессы внутри должны завершиться перед продолжением</label>\` : ''}
    \${subsInspectorHtml(n)}
    \${docsInspectorHtml(n)}
    <div class="rv-inspector-actions">\${btn('Сохранить карточку','save-node','primary')}\${inspector.kind !== 'new' ? btn('Пометка','comment-node','','data-id="'+n.id+'"') : ''}</div>
    \${inspector.kind !== 'new' ? \`<div class="rv-inspector-actions">\${n.members ? btn('Разъединить','ungroup','','data-id="'+n.id+'"') : btn('Удалить процесс','ask-delete-node','rv-delete','data-id="'+n.id+'"')}\${n.tab ? btn('Рабочий экран','open-screen','','data-id="'+n.id+'"') : ''}</div><details class="rv-compact"><summary>Переместить кнопками</summary><div class="rv-arrow-keys">\${[['up','Вверх'],['left','Влево'],['right','Вправо'],['down','Вниз']].map(([d,t])=>btn(t,'nudge','','data-dir="'+d+'" data-id="'+n.id+'"')).join('')}</div></details>\` : ''}
    <div class="rv-detail-error" role="alert"></div>\`;
};

const _origRenderInspector = renderInspector;
renderInspector = function(){
  _origRenderInspector();
  refreshIcons();
};

const _origChangeMode = changeMode;
changeMode = function(next){
  _origChangeMode(next);
  syncDockState();
};

function preserveOpenInspectorInputs(nodeId){
  if(!inspector || (inspector.id !== nodeId && inspector.draft?.id !== nodeId)) return;
  const target = inspector.kind === 'new' ? inspector.draft : nodeBy(nodeId);
  if(!target) return;
  const titleEl = app.querySelector('#rv-edit-title');
  if(titleEl) target.title = titleEl.value;
  const descEl = app.querySelector('#rv-edit-description');
  if(descEl) target.description = descEl.value;
  const inEl = app.querySelector('#rv-edit-input');
  if(inEl) target.input = inEl.value;
  const outEl = app.querySelector('#rv-edit-output');
  if(outEl) target.output = outEl.value;
  const ownEl = app.querySelector('#rv-edit-owner');
  if(ownEl) target.owner = ownEl.value;
  const truthEl = app.querySelector('#rv-edit-truth');
  if(truthEl) target.truth = truthEl.value;
  const queueEl = app.querySelector('#rv-edit-queue');
  if(queueEl) target.queue = queueEl.value;
}

const _origSaveNode = saveNode;
saveNode = function(){
  const queueVal = app.querySelector('#rv-edit-queue')?.value ?? '';
  const colorVal = app.querySelector('#rv-edit-color')?.value ?? '';
  const target = inspector?.kind === 'new' ? inspector.draft : nodeBy(inspector?.id);
  if(target){
    target.queue = queueVal;
    if(colorVal && validNodeColors.has(colorVal)) target.color = colorVal;
  }
  _origSaveNode();
};

const _origApplyCamera = applyCamera;
applyCamera = function(){
  _origApplyCamera();
  if(focusedNodeId) positionFocusedCard();
};

fitMap = function(initial = false){
  const canvas = studio();
  if(!canvas) return;
  ensureLayoutV4();
  const ns = visibleNodes();
  const zs = Array.isArray(db.zones) ? db.zones : [];
  if(!ns.length && !zs.length){
    camera = { x: 88, y: 36, z: 1 };
    return applyCamera();
  }
  const boxes = [
    ...ns.map(n => {
      const el = canvas.querySelector('[data-rv-node="' + n.id + '"]');
      const useNom = n.id === focusedNodeId;
      return {
        x1: n.x,
        y1: n.y,
        x2: n.x + (useNom ? (n.members ? 242 : 218) : (el?.offsetWidth || (n.members ? 242 : 218))),
        y2: n.y + (useNom ? 186 : (el?.offsetHeight || 176)),
      };
    }),
    ...zs.map(z => ({ x1: z.x, y1: z.y, x2: z.x + z.w, y2: z.y + z.h })),
  ];
  const minX = Math.min(...boxes.map(b => b.x1));
  const minY = Math.min(...boxes.map(b => b.y1));
  const maxX = Math.max(...boxes.map(b => b.x2));
  const maxY = Math.max(...boxes.map(b => b.y2));
  const contentW = Math.max(200, maxX - minX);
  const contentH = Math.max(160, maxY - minY);

  const leftPad = canvas.clientWidth > 750 ? 78 : 18;
  const rightPad = 24;
  const topPad = canvas.clientWidth > 750 ? 24 : 66;
  const bottomPad = 64;
  const availW = Math.max(200, canvas.clientWidth - leftPad - rightPad);
  const availH = Math.max(200, canvas.clientHeight - topPad - bottomPad);

  const raw = Math.min(availW / contentW, availH / contentH);
  camera.z = Math.max(0.35, Math.min(1.05, raw));
  camera.x = leftPad + (availW - contentW * camera.z) / 2 - minX * camera.z;
  camera.y = topPad + (availH - contentH * camera.z) / 2 - minY * camera.z;
  cameraReady = true;
  applyCamera();
  if(!initial){
    db.viewport = { ...camera };
    persist();
  }
};

async function uploadDocsToNode(nodeId, files){
  const list = [...(files || [])];
  if(!list.length) return;
  const target = (inspector?.kind === 'new' && inspector.draft.id === nodeId) ? inspector.draft : nodeBy(nodeId);
  if(!target) return;
  preserveOpenInspectorInputs(nodeId);
  if(!Array.isArray(target.docs)) target.docs = [];
  uploadingNodeId = nodeId;
  if(inspector?.id === nodeId || inspector?.draft?.id === nodeId) renderInspector();
  report(list.length > 1 ? \`Загружаю файлы (\${list.length})…\` : \`Загружаю «\${list[0].name}»…\`);
  const added = [];
  let failed = 0;
  for(const f of list){
    if(f.size > 20 * 1024 * 1024){
      failed++;
      report(\`Файл «\${f.name}» превышает лимит 20 МБ.\`);
      continue;
    }
    try {
      const res = await fetch('/api/files', {
        method: 'POST',
        headers: {
          'Content-Type': f.type || 'application/octet-stream',
          'X-File-Name': encodeURIComponent(f.name),
          'X-Node-Id': nodeId,
        },
        body: f,
      });
      if(!res.ok) throw new Error('HTTP ' + res.status);
      const data = await res.json();
      if(data?.doc) added.push(data.doc);
    } catch {
      failed++;
    }
  }
  uploadingNodeId = null;
  if(added.length){
    if(inspector?.kind !== 'new') history();
    target.docs.push(...added);
    if(inspector?.kind !== 'new'){
      inspector = { kind: 'node', id: nodeId };
      mode = 'work';
      repaint();
      persist({ immediate: true });
      requestAnimationFrame(() => app.querySelector('#rv-inspector-docs')?.scrollIntoView({ block: 'nearest' }));
    } else {
      renderInspector();
    }
    report(failed ? \`Загружено: \${added.length}, ошибок: \${failed}.\` : added.length > 1 ? \`Прикреплено документов: \${added.length}.\` : \`Документ «\${added[0].name}» прикреплён к карточке.\`);
  } else {
    if(inspector?.id === nodeId || inspector?.draft?.id === nodeId) renderInspector();
    if(failed) report('Не удалось загрузить файл. Проверьте размер (до 20 МБ) и соединение.');
  }
}

async function deleteDocFromNode(nodeId, docId){
  const target = (inspector?.kind === 'new' && inspector.draft.id === nodeId) ? inspector.draft : nodeBy(nodeId);
  if(!target || !Array.isArray(target.docs)) return;
  preserveOpenInspectorInputs(nodeId);
  const doc = target.docs.find(d => d.id === docId);
  if(!doc) return;
  if(inspector?.kind !== 'new') history();
  target.docs = target.docs.filter(d => d.id !== docId);
  if(inspector?.kind !== 'new'){
    repaint();
    await flushServerSave();
    if(doc.url && !doc.mock) fetch('/api/files/' + encodeURIComponent(docId), { method: 'DELETE' }).catch(() => {});
  } else {
    renderInspector();
    if(doc.url && !doc.mock) fetch('/api/files/' + encodeURIComponent(docId), { method: 'DELETE' }).catch(() => {});
  }
  report(\`Документ «\${doc.name}» удалён из карточки.\`);
}

function resolveNodeForSub(nodeId){
  return (inspector?.kind === 'new' && inspector.draft.id === nodeId) ? inspector.draft : nodeBy(nodeId);
}

function addSubprocess(nodeId){
  const input = app.querySelector('#rv-sub-new');
  const title = input?.value.trim();
  if(!title){ input?.focus(); return; }
  const target = resolveNodeForSub(nodeId);
  if(!target) return;
  preserveOpenInspectorInputs(nodeId);
  if(!Array.isArray(target.subprocesses)) target.subprocesses = [];
  if(inspector?.kind !== 'new') history();
  target.subprocesses.push({ id: uid('sub'), title, done: false });
  if(inspector?.kind !== 'new'){
    repaint();
  } else {
    renderInspector();
  }
  requestAnimationFrame(() => {
    const nextIn = app.querySelector('#rv-sub-new');
    if(nextIn){ nextIn.value = ''; nextIn.focus(); }
  });
}

function toggleSubprocess(nodeId, subId){
  const target = resolveNodeForSub(nodeId);
  if(!target || !Array.isArray(target.subprocesses)) return;
  const sub = target.subprocesses.find(s => s.id === subId);
  if(!sub) return;
  preserveOpenInspectorInputs(nodeId);
  if(inspector?.kind !== 'new') history();
  sub.done = !sub.done;
  if(inspector?.kind !== 'new') repaint();
  else renderInspector();
}

function moveSubprocess(nodeId, subId, dir){
  const target = resolveNodeForSub(nodeId);
  if(!target || !Array.isArray(target.subprocesses)) return;
  const idx = target.subprocesses.findIndex(s => s.id === subId);
  const next = idx + Number(dir);
  if(idx === -1 || next < 0 || next >= target.subprocesses.length) return;
  preserveOpenInspectorInputs(nodeId);
  if(inspector?.kind !== 'new') history();
  [target.subprocesses[idx], target.subprocesses[next]] = [target.subprocesses[next], target.subprocesses[idx]];
  if(inspector?.kind !== 'new') repaint();
  else renderInspector();
}

function deleteSubprocess(nodeId, subId){
  const target = resolveNodeForSub(nodeId);
  if(!target || !Array.isArray(target.subprocesses)) return;
  preserveOpenInspectorInputs(nodeId);
  if(inspector?.kind !== 'new') history();
  target.subprocesses = target.subprocesses.filter(s => s.id !== subId);
  if(inspector?.kind !== 'new') repaint();
  else renderInspector();
}

function openCopyMapModal(){
  const cur = currentMapObj();
  openModal('Копировать карту', \`<p>Будет создана независимая копия «\${esc(cur.name)}» со всеми карточками, внутренними процессами, связями, стикерами, комментариями и документами.</p>
    <label class="rv-field">Название новой копии<input type="text" id="rv-map-name-input" maxlength="100" value="\${esc(cur.name + ' (копия)')}"></label>
    <div class="rv-dialog-actions">\${btn('Отмена','close')}\${btn('Создать копию','confirm-copy-map','primary')}</div>\`);
}

function openRenameMapModal(){
  const cur = currentMapObj();
  openModal('Переименовать карту', \`<label class="rv-field">Новое название<input type="text" id="rv-map-name-input" maxlength="100" value="\${esc(cur.name)}"></label>
    <div class="rv-dialog-actions">\${btn('Отмена','close')}\${btn('Сохранить','confirm-rename-map','primary')}</div>\`);
}

function openDeleteMapModal(){
  if(mapsList.length <= 1) return;
  const cur = currentMapObj();
  openModal('Удалить карту?', \`<p>Карта <strong>«\${esc(cur.name)}»</strong> будет удалена с сервера. Остальные карты и прикреплённые к ним документы сохранятся.</p>
    <div class="rv-dialog-actions">\${btn('Отмена','close')}\${btn('Удалить карту','confirm-delete-map','primary')}</div>\`);
}

async function confirmCopyMap(){
  const name = modalLayer.querySelector('#rv-map-name-input')?.value.trim();
  if(!name){ modalLayer.querySelector('#rv-error').textContent = 'Введите название копии.'; return; }
  try {
    if(saveTimer){ clearTimeout(saveTimer); saveTimer = null; await flushServerSave(); }
    const res = await fetch('/api/maps', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Client-Id': clientId },
      body: JSON.stringify({ fromMapId: currentMapId, name, state: db }),
    });
    const data = await res.json();
    if(!res.ok) throw new Error(data.error || 'HTTP ' + res.status);
    if(Array.isArray(data.maps)) mapsList = data.maps;
    closeModal();
    currentMapId = data.map.id;
    syncUrlMapParam(currentMapId);
    serverRev = Number(data.map.rev) || 1;
    inspector = null;
    undoStack = [];
    redoStack = [];
    cameraReady = false;
    if(data.map.state) db = loadDb(data.map.state);
    ensureLayoutV4();
    persist({ skipServer: true });
    app.ptoNavigate('logic');
    report('Создана копия карты: «' + data.map.name + '».');
  } catch(err){
    modalLayer.querySelector('#rv-error').textContent = 'Не удалось скопировать: ' + err.message;
  }
}

async function confirmRenameMap(){
  const name = modalLayer.querySelector('#rv-map-name-input')?.value.trim();
  if(!name){ modalLayer.querySelector('#rv-error').textContent = 'Введите название карты.'; return; }
  try {
    const res = await fetch('/api/maps/' + encodeURIComponent(currentMapId), {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', 'X-Client-Id': clientId },
      body: JSON.stringify({ name }),
    });
    const data = await res.json();
    if(!res.ok) throw new Error(data.error || 'HTTP ' + res.status);
    if(Array.isArray(data.maps)) mapsList = data.maps;
    closeModal();
    app.ptoNavigate('logic');
    report('Карта переименована в «' + name + '».');
  } catch(err){
    modalLayer.querySelector('#rv-error').textContent = 'Не удалось переименовать: ' + err.message;
  }
}

async function confirmDeleteMap(){
  try {
    const res = await fetch('/api/maps/' + encodeURIComponent(currentMapId), {
      method: 'DELETE',
      headers: { 'X-Client-Id': clientId },
    });
    const data = await res.json();
    if(!res.ok) throw new Error(data.error || 'HTTP ' + res.status);
    if(Array.isArray(data.maps) && data.maps.length) mapsList = data.maps;
    closeModal();
    await switchMap(mapsList[0].id);
  } catch(err){
    modalLayer.querySelector('#rv-error').textContent = 'Не удалось удалить: ' + err.message;
  }
}

async function copyMapLink(){
  const u = new URL(location.href);
  if(currentMapId && currentMapId !== 'main') u.searchParams.set('map', currentMapId);
  else u.searchParams.delete('map');
  const link = u.toString();
  try {
    if(navigator.clipboard?.writeText) await navigator.clipboard.writeText(link);
    else throw new Error('no-clipboard');
    report('Ссылка на карту «' + currentMapObj().name + '» скопирована: ' + link);
  } catch {
    report('Ссылка на карту: ' + link);
  }
}

function createNodeAt(wx, wy){
  ensureLayoutV4();
  inspector = {
    kind: 'new',
    draft: {
      id: uid('process'),
      title: '',
      description: '',
      input: '',
      output: '',
      owner: '',
      truth: 'proposal',
      docs: [],
      x: Math.round(wx - 109),
      y: Math.round(wy - 82),
    },
  };
  mode = 'work';
  selection = [];
  renderInspector();
  toolbarRender();
  app.querySelector('#rv-edit-title')?.focus();
}

function createStickyAt(wx, wy){
  ensureLayoutV4();
  history();
  const s = {
    id: uid('note'),
    text: '',
    color: 'yellow',
    x: Math.round(wx - 103),
    y: Math.round(wy - 66),
    created: new Date().toLocaleString('ru-RU'),
  };
  db.notes.push(s);
  mode = 'work';
  repaint();
  requestAnimationFrame(() => {
    const ta = app.querySelector(\`[data-rv-sticky-text="\${s.id}"]\`);
    ta?.focus();
  });
  report('Стикер добавлен на карту.');
}

function autoLayoutMap(){
  ensureLayoutV4();
  const levels = getLevels();
  if(!levels.length) return;
  history();
  const colGap = 320, rowGap = 232;
  levels.forEach((colNodes, col) => {
    const startY = 48;
    colNodes.forEach((n, row) => {
      const targetX = 92 + col * colGap;
      const targetY = startY + row * rowGap;
      const dx = targetX - (n.x || 0);
      const dy = targetY - (n.y || 0);
      for(const child of descendantIds(n.id)){
        const cn = nodeBy(child);
        if(cn){ cn.x = (cn.x || 0) + dx; cn.y = (cn.y || 0) + dy; }
      }
    });
  });
  repaint();
  fitMap();
  report('Схема выровнена по этапам. Действие можно отменить (Ctrl+Z).');
}

function eraseElementAt(target){
  const sticky = target.closest('[data-rv-sticky]');
  if(sticky){
    const id = sticky.dataset.rvSticky;
    history();
    db.notes = (db.notes || []).filter(s => s.id !== id);
    repaint();
    report('Стикер удалён. Можно отменить (Ctrl+Z).');
    return true;
  }
  const edge = target.closest('[data-rv-edge]');
  if(edge){
    const id = edge.dataset.rvEdge;
    history();
    db.edges = db.edges.filter(e => e.id !== id);
    if(inspector?.id === id) inspector = null;
    repaint();
    report('Связь удалена. Можно отменить (Ctrl+Z).');
    return true;
  }
  const nodeEl = target.closest('[data-rv-node]');
  if(nodeEl){
    const id = nodeEl.dataset.rvNode;
    const n = nodeBy(id);
    if(!n) return false;
    history();
    if(n.members){
      db.groups = db.groups.filter(g => g.id !== id);
      db.edges = db.edges.filter(e => e.from !== id && e.to !== id);
      report(\`Общий этап «\${n.title}» расформирован. Можно отменить (Ctrl+Z).\`);
    } else {
      db.nodes = db.nodes.filter(x => x.id !== id);
      db.edges = db.edges.filter(e => e.from !== id && e.to !== id);
      report(\`Процесс «\${n.title}» удалён. Можно отменить (Ctrl+Z).\`);
    }
    if(inspector?.id === id) inspector = null;
    repaint();
    return true;
  }
  return false;
}

docFileInput.addEventListener('change', () => {
  const targetId = attachTargetNodeId;
  attachTargetNodeId = null;
  const files = [...(docFileInput.files || [])];
  docFileInput.value = '';
  if(targetId && files.length) uploadDocsToNode(targetId, files);
});

// Canvas click actions for add-node, sticky, attach, erase + dock + sticky buttons
app.addEventListener('click', e => {
  const dockBtn = e.target.closest('[data-dock-tool]');
  if(dockBtn){
    const next = dockBtn.dataset.dockTool;
    changeMode(mode === next && next !== 'work' ? 'work' : next);
    return;
  }
  const disabledBtn = e.target.closest('.rv-dock-btn[aria-disabled="true"]');
  if(disabledBtn){
    e.preventDefault();
    e.stopImmediatePropagation();
    return;
  }

  const openDocsBtn = e.target.closest('[data-rv-open-docs]');
  if(openDocsBtn && mode !== 'erase'){
    e.preventDefault();
    e.stopPropagation();
    const id = openDocsBtn.dataset.rvOpenDocs;
    nodeDetails(id);
    requestAnimationFrame(() => app.querySelector('#rv-inspector-docs')?.scrollIntoView({ block: 'nearest' }));
    return;
  }

  const openSubsBtn = e.target.closest('[data-rv-open-subs]');
  if(openSubsBtn && mode !== 'erase'){
    e.preventDefault();
    e.stopPropagation();
    const id = openSubsBtn.dataset.rvOpenSubs;
    nodeDetails(id);
    requestAnimationFrame(() => app.querySelector('#rv-inspector-subs')?.scrollIntoView({ block: 'nearest' }));
    return;
  }

  const subToggle = e.target.closest('[data-rv-sub-toggle]');
  if(subToggle && mode !== 'erase'){
    e.preventDefault();
    e.stopPropagation();
    const [nodeId, subId] = subToggle.dataset.rvSubToggle.split(':');
    toggleSubprocess(nodeId, subId);
    return;
  }

  const stickyColor = e.target.closest('[data-rv-sticky-color]');
  if(stickyColor){
    const s = (db.notes || []).find(x => x.id === stickyColor.dataset.rvStickyColor);
    if(s){
      history();
      s.color = stickyColor.dataset.swatch;
      repaint();
    }
    return;
  }

  const stickyDel = e.target.closest('[data-rv-sticky-del]');
  if(stickyDel){
    history();
    db.notes = (db.notes || []).filter(x => x.id !== stickyDel.dataset.rvStickyDel);
    repaint();
    report('Стикер удалён. Можно отменить (Ctrl+Z).');
    return;
  }

  const dropzone = e.target.closest('[data-rv-doc-drop]');
  if(dropzone){
    attachTargetNodeId = dropzone.dataset.rvDocDrop;
    docFileInput.click();
    return;
  }

  const actBtn = e.target.closest('[data-rv-action]');
  if(actBtn){
    const a = actBtn.dataset.rvAction;
    if(a === 'upload-doc-trigger'){
      attachTargetNodeId = actBtn.dataset.id;
      docFileInput.click();
      return;
    }
    if(a === 'delete-doc'){
      deleteDocFromNode(actBtn.dataset.nodeId, actBtn.dataset.docId);
      return;
    }
    if(a === 'auto-layout'){
      autoLayoutMap();
      return;
    }
    if(a === 'add-sub'){
      addSubprocess(actBtn.dataset.id);
      return;
    }
    if(a === 'move-sub'){
      moveSubprocess(actBtn.dataset.nodeId, actBtn.dataset.subId, actBtn.dataset.dir);
      return;
    }
    if(a === 'delete-sub'){
      deleteSubprocess(actBtn.dataset.nodeId, actBtn.dataset.subId);
      return;
    }
    if(a === 'copy-map-modal'){
      openCopyMapModal();
      return;
    }
    if(a === 'rename-map-modal'){
      openRenameMapModal();
      return;
    }
    if(a === 'delete-map-modal'){
      openDeleteMapModal();
      return;
    }
    if(a === 'copy-map-link'){
      copyMapLink();
      return;
    }
    if(a === 'confirm-copy-map'){
      confirmCopyMap();
      return;
    }
    if(a === 'confirm-rename-map'){
      confirmRenameMap();
      return;
    }
    if(a === 'confirm-delete-map'){
      confirmDeleteMap();
      return;
    }
  }

  // Tool modes acting directly on the map canvas
  if(view.page === 'logic' && modalLayer.hidden && e.target.closest('#rv-map') && !e.target.closest('.rv-dock,.rv-canvas-controls')){
    if(mode === 'attach'){
      const nodeEl = e.target.closest('[data-rv-node]');
      if(nodeEl){
        e.preventDefault();
        e.stopPropagation();
        attachTargetNodeId = nodeEl.dataset.rvNode;
        docFileInput.click();
      } else {
        report('Нажмите на карточку процесса, чтобы прикрепить к ней документ.');
      }
      return;
    }
    if(mode === 'erase'){
      if(eraseElementAt(e.target)){
        e.preventDefault();
        e.stopPropagation();
      }
      return;
    }
    if(mode === 'add-node' && !e.target.closest('[data-rv-node],[data-rv-sticky],[data-rv-edge]')){
      e.preventDefault();
      e.stopPropagation();
      const pt = clientPoint(e.clientX, e.clientY);
      createNodeAt(pt.x, pt.y);
      return;
    }
    if(mode === 'sticky' && !e.target.closest('[data-rv-node],[data-rv-sticky],[data-rv-edge]')){
      e.preventDefault();
      e.stopPropagation();
      const pt = clientPoint(e.clientX, e.clientY);
      createStickyAt(pt.x, pt.y);
      return;
    }
  }
}, true);

// Sticky note drag & text edit
app.addEventListener('pointerdown', e => {
  if(!e.isPrimary || e.button !== 0 || view.page !== 'logic' || !modalLayer.hidden) return;
  if(mode === 'pan' || mode === 'erase') return;
  const dragHead = e.target.closest('[data-rv-sticky-drag]');
  if(!dragHead || e.target.closest('button')) return;
  const id = dragHead.dataset.rvStickyDrag;
  const s = (db.notes || []).find(x => x.id === id);
  if(!s) return;
  e.preventDefault();
  stickyGesture = { id, startX: e.clientX, startY: e.clientY, lastX: e.clientX, lastY: e.clientY, moved: false, before: copy(db) };
  app.setPointerCapture(e.pointerId);
});

app.addEventListener('pointermove', e => {
  if(!stickyGesture) return;
  const dx = (e.clientX - stickyGesture.lastX) / camera.z;
  const dy = (e.clientY - stickyGesture.lastY) / camera.z;
  if(Math.hypot(e.clientX - stickyGesture.startX, e.clientY - stickyGesture.startY) > 3) stickyGesture.moved = true;
  if(!stickyGesture.moved) return;
  const s = (db.notes || []).find(x => x.id === stickyGesture.id);
  if(s){
    s.x += dx;
    s.y += dy;
    const el = app.querySelector(\`[data-rv-sticky="\${s.id}"]\`);
    if(el){ el.style.left = s.x + 'px'; el.style.top = s.y + 'px'; }
  }
  stickyGesture.lastX = e.clientX;
  stickyGesture.lastY = e.clientY;
});

app.addEventListener('pointerup', e => {
  if(!stickyGesture) return;
  const g = stickyGesture;
  stickyGesture = null;
  if(app.hasPointerCapture(e.pointerId)) app.releasePointerCapture(e.pointerId);
  if(g.moved){
    pushSnapshot(g.before);
    persist();
  }
});

app.addEventListener('input', e => {
  const ta = e.target.closest('[data-rv-sticky-text]');
  if(ta){
    const s = (db.notes || []).find(x => x.id === ta.dataset.rvStickyText);
    if(s){
      s.text = ta.value;
      persist();
    }
    return;
  }
  const subEdit = e.target.closest('[data-rv-sub-edit]');
  if(subEdit){
    const [nodeId, subId] = subEdit.dataset.rvSubEdit.split(':');
    const target = resolveNodeForSub(nodeId);
    const sub = target?.subprocesses?.find(s => s.id === subId);
    if(sub){
      sub.title = subEdit.value;
      const cardItem = app.querySelector(\`[data-rv-node="\${nodeId}"] [data-rv-sub-toggle="\${nodeId}:\${subId}"] + .rv-card-subitem-text\`);
      if(cardItem){
        cardItem.textContent = sub.title;
        cardItem.title = sub.title;
      }
      if(inspector?.kind !== 'new') persist();
    }
  }
});

app.addEventListener('change', e => {
  if(e.target.id === 'rv-map-select'){
    switchMap(e.target.value);
  }
});

app.addEventListener('click', e => {
  const pill = e.target.closest('[data-rv-switch-map]');
  if(pill){
    switchMap(pill.dataset.rvSwitchMap);
    return;
  }
  if(e.target.closest('[data-rv-focus-close]')){
    e.preventDefault();
    e.stopPropagation();
    clearFocusCard();
    return;
  }
  const openInsp = e.target.closest('[data-rv-open-inspector]');
  if(openInsp){
    e.preventDefault();
    e.stopPropagation();
    openNodeInspector(openInsp.dataset.rvOpenInspector);
    return;
  }
  const colBtn = e.target.closest('[data-rv-set-color]');
  if(colBtn){
    e.preventDefault();
    e.stopPropagation();
    const [nodeId, color] = colBtn.dataset.rvSetColor.split(':');
    const n = nodeBy(nodeId);
    if(n && validNodeColors.has(color)){
      history();
      n.color = color;
      repaint();
      requestAnimationFrame(() => { positionFocusedCard(); drawMap(); });
    }
    return;
  }
  const actBtn = e.target.closest('[data-rv-action]');
  if(actBtn){
    const a = actBtn.dataset.rvAction;
    if(a === 'add-person'){
      e.preventDefault();
      e.stopPropagation();
      const nodeId = actBtn.dataset.id;
      const n = nodeBy(nodeId);
      const nameEl = app.querySelector('#rv-person-name-' + nodeId);
      const roleEl = app.querySelector('#rv-person-role-' + nodeId);
      const name = String(nameEl?.value || '').trim();
      const role = String(roleEl?.value || '').trim() || 'Участник';
      if(!n || !name){ nameEl?.focus(); return; }
      history();
      if(!Array.isArray(n.people)) n.people = [];
      n.people.push({ id: uid('ppl'), name, role });
      syncOwnerFromPeople(n);
      repaint();
      requestAnimationFrame(() => { positionFocusedCard(); drawMap(); app.querySelector('#rv-person-name-' + nodeId)?.focus(); });
      return;
    }
    if(a === 'delete-person'){
      e.preventDefault();
      e.stopPropagation();
      const n = nodeBy(actBtn.dataset.nodeId);
      const pid = actBtn.dataset.personId;
      if(n && Array.isArray(n.people)){
        history();
        n.people = n.people.filter(p => p.id !== pid);
        if(n.people.length) syncOwnerFromPeople(n);
        else n.owner = '';
        repaint();
        requestAnimationFrame(() => { positionFocusedCard(); drawMap(); });
      }
      return;
    }
    if(a === 'add-sub-focus'){
      e.preventDefault();
      e.stopPropagation();
      const nodeId = actBtn.dataset.id;
      const n = nodeBy(nodeId);
      const inp = app.querySelector('#rv-focus-sub-new-' + nodeId);
      const title = String(inp?.value || '').trim();
      if(!n || !title){ inp?.focus(); return; }
      history();
      if(!Array.isArray(n.subprocesses)) n.subprocesses = [];
      n.subprocesses.push({ id: uid('sub'), title, done: false });
      repaint();
      requestAnimationFrame(() => { positionFocusedCard(); drawMap(); app.querySelector('#rv-focus-sub-new-' + nodeId)?.focus(); });
      return;
    }
    if(a === 'add-mock-doc'){
      e.preventDefault();
      e.stopPropagation();
      const nodeId = actBtn.dataset.id;
      const prefix = actBtn.dataset.prefix || 'rv-mock-focus';
      const n = (inspector?.kind === 'new' && inspector.draft.id === nodeId) ? inspector.draft : nodeBy(nodeId);
      const nameEl = app.querySelector('#' + prefix + '-name-' + nodeId);
      const extEl = app.querySelector('#' + prefix + '-ext-' + nodeId);
      let name = String(nameEl?.value || '').trim();
      const ext = String(extEl?.value || 'PDF').toUpperCase();
      if(!n || !name){ nameEl?.focus(); return; }
      if(!/\.[a-z0-9]{2,5}$/i.test(name)) name = name + '.' + ext.toLowerCase();
      if(inspector?.kind !== 'new') history();
      if(!Array.isArray(n.docs)) n.docs = [];
      n.docs.push({ id: uid('mock'), name, ext, mock: true });
      if(inspector?.kind !== 'new'){
        repaint();
        requestAnimationFrame(() => { positionFocusedCard(); drawMap(); app.querySelector('#' + prefix + '-name-' + nodeId)?.focus(); });
      } else {
        renderInspector();
      }
      return;
    }
  }
});

app.addEventListener('keydown', e => {
  if(e.key === 'Escape' && focusedNodeId && modalLayer.hidden){
    e.preventDefault();
    clearFocusCard();
    return;
  }
  if(e.key === 'Enter' && e.target.id?.startsWith('rv-mock-')){
    e.preventDefault();
    const m = e.target.id.match(/^(rv-mock-(?:focus|insp))-name-(.+)$/);
    if(m) app.querySelector(\`[data-rv-action="add-mock-doc"][data-prefix="\${m[1]}"][data-id="\${m[2]}"]\`)?.click();
    return;
  }
  if(e.key === 'Enter' && e.target.id?.startsWith('rv-person-')){
    e.preventDefault();
    const nodeId = e.target.id.replace(/^rv-person-(name|role)-/, '');
    app.querySelector(\`[data-rv-action="add-person"][data-id="\${nodeId}"]\`)?.click();
    return;
  }
  if(e.key === 'Enter' && e.target.id?.startsWith('rv-focus-sub-new-')){
    e.preventDefault();
    const nodeId = e.target.id.replace('rv-focus-sub-new-', '');
    app.querySelector(\`[data-rv-action="add-sub-focus"][data-id="\${nodeId}"]\`)?.click();
    return;
  }
  if(e.key === 'Enter' && e.target.id === 'rv-sub-new'){
    e.preventDefault();
    const addBtn = app.querySelector('[data-rv-action="add-sub"]');
    if(addBtn) addSubprocess(addBtn.dataset.id);
  }
  if(e.key === 'Enter' && e.target.id === 'rv-map-name-input'){
    e.preventDefault();
    modalLayer.querySelector('[data-rv-action="confirm-copy-map"],[data-rv-action="confirm-rename-map"]')?.click();
  }
});

// Drag-and-drop reorder of map tab pills (persisted on server & synced via SSE)
let draggingMapId = null;
app.addEventListener('dragstart', e => {
  const pill = e.target.closest('.rv-map-pill[data-rv-switch-map]');
  if(!pill) return;
  draggingMapId = pill.dataset.rvSwitchMap;
  pill.classList.add('rv-pill-dragging');
  if(e.dataTransfer){
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', draggingMapId);
  }
});
app.addEventListener('dragend', () => {
  draggingMapId = null;
  app.querySelectorAll('.rv-pill-dragging,.rv-pill-drop-before,.rv-pill-drop-after').forEach(el => {
    el.classList.remove('rv-pill-dragging', 'rv-pill-drop-before', 'rv-pill-drop-after');
  });
});
app.addEventListener('dragover', e => {
  if(!draggingMapId) return;
  const pill = e.target.closest('.rv-map-pill[data-rv-switch-map]');
  if(!pill || pill.dataset.rvSwitchMap === draggingMapId) return;
  e.preventDefault();
  if(e.dataTransfer) e.dataTransfer.dropEffect = 'move';
  const r = pill.getBoundingClientRect();
  const after = (e.clientX - r.left) > r.width / 2;
  app.querySelectorAll('.rv-pill-drop-before,.rv-pill-drop-after').forEach(el => {
    if(el !== pill) el.classList.remove('rv-pill-drop-before', 'rv-pill-drop-after');
  });
  pill.classList.toggle('rv-pill-drop-before', !after);
  pill.classList.toggle('rv-pill-drop-after', after);
});
app.addEventListener('drop', async e => {
  if(!draggingMapId) return;
  const pill = e.target.closest('.rv-map-pill[data-rv-switch-map]');
  const fromId = draggingMapId;
  draggingMapId = null;
  app.querySelectorAll('.rv-pill-dragging,.rv-pill-drop-before,.rv-pill-drop-after').forEach(el => {
    el.classList.remove('rv-pill-dragging', 'rv-pill-drop-before', 'rv-pill-drop-after');
  });
  if(!pill) return;
  const toId = pill.dataset.rvSwitchMap;
  if(!toId || toId === fromId) return;
  e.preventDefault();
  e.stopPropagation();
  const r = pill.getBoundingClientRect();
  const after = (e.clientX - r.left) > r.width / 2;
  const fromIdx = mapsList.findIndex(m => m.id === fromId);
  const targetIdx = mapsList.findIndex(m => m.id === toId);
  if(fromIdx < 0 || targetIdx < 0) return;
  const [moved] = mapsList.splice(fromIdx, 1);
  let insertIdx = mapsList.findIndex(m => m.id === toId);
  if(after) insertIdx++;
  mapsList.splice(insertIdx, 0, moved);
  const bar = app.querySelector('.rv-map-bar');
  if(bar){ bar.outerHTML = mapBarHtml(); refreshIcons(); }
  try {
    const res = await fetch('/api/maps/reorder', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', 'X-Client-Id': clientId },
      body: JSON.stringify({ order: mapsList.map(m => m.id) }),
    });
    if(res.ok) report('Порядок вкладок сохранён.');
  } catch {}
});

// Drag-and-drop OS files onto process cards or inspector dropzone
app.addEventListener('dragover', e => {
  const target = e.target.closest('[data-rv-doc-drop],[data-rv-node]');
  if(!target || !e.dataTransfer?.types?.includes('Files')) return;
  e.preventDefault();
  e.dataTransfer.dropEffect = 'copy';
  app.querySelectorAll('.rv-drop-active').forEach(el => { if(el !== target) el.classList.remove('rv-drop-active'); });
  target.classList.add('rv-drop-active');
});

app.addEventListener('dragleave', e => {
  const target = e.target.closest('[data-rv-doc-drop],[data-rv-node]');
  if(target && !target.contains(e.relatedTarget)) target.classList.remove('rv-drop-active');
});

app.addEventListener('drop', e => {
  const target = e.target.closest('[data-rv-doc-drop],[data-rv-node]');
  app.querySelectorAll('.rv-drop-active').forEach(el => el.classList.remove('rv-drop-active'));
  if(!target || !e.dataTransfer?.files?.length) return;
  e.preventDefault();
  const nodeId = target.dataset.rvDocDrop || target.dataset.rvNode;
  if(nodeId) uploadDocsToNode(nodeId, e.dataTransfer.files);
});

// Keyboard shortcuts for Photoshop tool rail + Spacebar pan
document.addEventListener('keydown', e => {
  if(view.page !== 'logic' || !modalLayer.hidden) return;
  if(['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)) return;
  if(e.ctrlKey || e.metaKey || e.altKey) return;
  if(e.code === 'Space' && !e.repeat){
    e.preventDefault();
    if(mode !== 'pan'){
      spacePanPrevMode = mode;
      changeMode('pan');
    }
    return;
  }
  const mapKey = {
    KeyV: 'work',
    KeyH: 'pan',
    KeyN: 'add-node',
    KeyS: 'sticky',
    KeyL: 'link',
    KeyG: 'group',
    KeyC: 'comment',
    KeyD: 'attach',
    KeyX: 'erase',
  }[e.code];
  if(mapKey){
    e.preventDefault();
    changeMode(mapKey);
  }
});

document.addEventListener('keyup', e => {
  if(e.code === 'Space' && spacePanPrevMode !== null){
    const back = spacePanPrevMode;
    spacePanPrevMode = null;
    changeMode(back);
  }
});

// Enhance feedbackText with subprocesses, attached docs & sticky notes
const _origFeedbackText = feedbackText;
feedbackText = function(){
  const lines = ['Карта: ' + currentMapObj().name, '', _origFeedbackText()];
  const withSubs = [...db.nodes, ...db.groups].filter(n => Array.isArray(n.subprocesses) && n.subprocesses.length);
  if(withSubs.length){
    lines.push('', 'ПРОЦЕССЫ ВНУТРИ КАРТОЧЕК');
    for(const n of withSubs){
      lines.push(n.title + ':');
      for(const s of n.subprocesses) lines.push('  ' + (s.done ? '[x] ' : '[ ] ') + s.title);
    }
  }
  const withDocs = [...db.nodes, ...db.groups].filter(n => Array.isArray(n.docs) && n.docs.length);
  if(withDocs.length){
    lines.push('', 'ПРИКРЕПЛЁННЫЕ ДОКУМЕНТЫ');
    for(const n of withDocs){
      lines.push(n.title + ': ' + n.docs.map(d => d.name + ' (' + location.origin + d.url + ')').join(', '));
    }
  }
  if(Array.isArray(db.notes) && db.notes.length){
    lines.push('', 'СТИКЕРЫ НА КАРТЕ');
    for(const s of db.notes){
      if(s.text?.trim()) lines.push('• ' + s.text.trim());
    }
  }
  return lines.join('\\n');
};

// === v0.4.1 Improved Arrow & Port-Snapping Mechanics ===
const _portNormals = { left: [-1, 0], right: [1, 0], top: [0, -1], bottom: [0, 1] };
const _portOpposite = { left: 'right', right: 'left', top: 'bottom', bottom: 'top' };
const _edgeLastSides = new Map();

function portCenterScreen(rect, cr, side){
  return {
    x: (side === 'left' ? rect.left : side === 'right' ? rect.right : rect.left + rect.width / 2) - cr.left,
    y: (side === 'top' ? rect.top : side === 'bottom' ? rect.bottom : rect.top + rect.height / 2) - cr.top,
  };
}

function isSideClear(rect, cr, side, otherPt, pad){
  if(side === 'right') return otherPt.x >= rect.right - cr.left + pad;
  if(side === 'left') return otherPt.x <= rect.left - cr.left - pad;
  if(side === 'bottom') return otherPt.y >= rect.bottom - cr.top + pad;
  return otherPt.y <= rect.top - cr.top - pad;
}

function pickBestPortPair(e, ra, rb, cr){
  const z = camera.z || 1;
  const sides = ['right', 'left', 'bottom', 'top'];
  const clearPad = 6 * z;
  const prev = _edgeLastSides.get(e.id);

  // Honor explicit user-pinned or dragged ports
  if(e.fromPort && e.toPort){
    const pA = portCenterScreen(ra, cr, e.fromPort);
    const pB = portCenterScreen(rb, cr, e.toPort);
    if(e.pinPorts){
      const vx = pB.x - pA.x, vy = pB.y - pA.y, dist = Math.hypot(vx, vy) || 1;
      const nA = _portNormals[e.fromPort], nB = _portNormals[e.toPort];
      const dotA = (vx * nA[0] + vy * nA[1]) / dist;
      const dotB = ((-vx) * nB[0] + (-vy) * nB[1]) / dist;
      if(dotA > -0.35 && dotB > -0.35) return { fromSide: e.fromPort, toSide: e.toPort };
    } else if(isSideClear(ra, cr, e.fromPort, pB, clearPad) && isSideClear(rb, cr, e.toPort, pA, clearPad)){
      return { fromSide: e.fromPort, toSide: e.toPort };
    }
  }

  let best = null;
  for(const sA of sides){
    const pA = portCenterScreen(ra, cr, sA);
    for(const sB of sides){
      const pB = portCenterScreen(rb, cr, sB);
      const vx = pB.x - pA.x;
      const vy = pB.y - pA.y;
      const dist = Math.hypot(vx, vy);
      if(dist < 1) continue;

      const clearA = isSideClear(ra, cr, sA, pB, clearPad);
      const clearB = isSideClear(rb, cr, sB, pA, clearPad);
      const nA = _portNormals[sA], nB = _portNormals[sB];
      const dotA = (vx * nA[0] + vy * nA[1]) / dist;
      const dotB = ((-vx) * nB[0] + (-vy) * nB[1]) / dist;

      let penalty = 0;
      if(!clearA) penalty += 600 * z;
      if(!clearB) penalty += 600 * z;
      if(dotA < 0.08) penalty += 260 * z * (0.15 - dotA);
      if(dotB < 0.08) penalty += 260 * z * (0.15 - dotB);

      // Slight preference for opposite straight-through pairs when cards are mostly aligned
      const isOpp = _portOpposite[sA] === sB;
      const alignBonus = isOpp ? -22 * z * Math.max(0, Math.min(dotA, dotB)) : 0;
      // Hysteresis bonus to prevent flickering when dragging across diagonal thresholds
      const hystBonus = prev && prev.fromSide === sA && prev.toSide === sB ? -18 * z : 0;

      const score = dist + penalty + alignBonus + hystBonus;
      if(!best || score < best.score){
        best = { fromSide: sA, toSide: sB, score };
      }
    }
  }
  const picked = best ? { fromSide: best.fromSide, toSide: best.toSide } : { fromSide: 'right', toSide: 'left' };
  _edgeLastSides.set(e.id, picked);
  return picked;
}

edgePoints = function(e){
  const c = studio();
  const a = c?.querySelector('[data-rv-node="' + e.from + '"]');
  const b = c?.querySelector('[data-rv-node="' + e.to + '"]');
  if(!a || !b) return null;
  const cr = c.getBoundingClientRect();
  const ra = a.getBoundingClientRect();
  const rb = b.getBoundingClientRect();
  const z = camera.z || 1;
  const { fromSide, toSide } = pickBestPortPair(e, ra, rb, cr);

  // Start at source port center (port circle renders above SVG -> seamless emergence, zero gap)
  const aPoint = portCenterScreen(ra, cr, fromSide);
  // End right on the outer rim of the target port circle (radius 8px scaled by zoom + 1.5px stroke clearance)
  const bCenter = portCenterScreen(rb, cr, toSide);
  const rimOffset = 8 * z + 1.5;
  const nB = _portNormals[toSide];
  const bPoint = {
    x: bCenter.x + nB[0] * rimOffset,
    y: bCenter.y + nB[1] * rimOffset,
  };
  return { a: aPoint, b: bPoint, fromSide, toSide };
};

curve = function(a, b, fromSide, toSide){
  const z = camera.z || 1;
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const dist = Math.hypot(dx, dy);
  const va = _portNormals[fromSide] || _portNormals.right;
  const vb = _portNormals[toSide] || _portNormals.left;

  const isHorizA = fromSide === 'left' || fromSide === 'right';
  const isHorizB = toSide === 'left' || toSide === 'right';

  let hA, hB;
  if(isHorizA === isHorizB){
    // Opposite or parallel sides: scale handle smoothly with actual distance so close cards never kink
    const base = Math.min(150 * z, Math.max(14 * z, dist * 0.42));
    hA = base;
    hB = base;
  } else {
    // Orthogonal corner curve (e.g. right -> bottom): axis-proportional smooth arc
    hA = Math.min(140 * z, Math.max(18 * z, (isHorizA ? Math.abs(dx) : Math.abs(dy)) * 0.62));
    hB = Math.min(140 * z, Math.max(18 * z, (isHorizB ? Math.abs(dx) : Math.abs(dy)) * 0.62));
  }
  return \`M \${a.x.toFixed(1)} \${a.y.toFixed(1)} C \${(a.x + va[0] * hA).toFixed(1)} \${(a.y + va[1] * hA).toFixed(1)},\${(b.x + vb[0] * hB).toFixed(1)} \${(b.y + vb[1] * hB).toFixed(1)},\${b.x.toFixed(1)} \${b.y.toFixed(1)}\`;
};

let relinkGesture = null;

function findSnapPort(clientX, clientY, forbiddenNodeId = null){
  const canvas = studio();
  if(!canvas) return null;
  const cr = canvas.getBoundingClientRect();
  const px = clientX - cr.left;
  const py = clientY - cr.top;

  // 1. Direct hit on a port button
  const directPort = document.elementFromPoint(clientX, clientY)?.closest('[data-rv-port]');
  if(directPort && directPort.dataset.rvPort !== forbiddenNodeId){
    const nodeEl = canvas.querySelector('[data-rv-node="' + directPort.dataset.rvPort + '"]');
    if(nodeEl){
      return {
        nodeId: directPort.dataset.rvPort,
        side: directPort.dataset.side,
        pt: portCenterScreen(nodeEl.getBoundingClientRect(), cr, directPort.dataset.side),
        nodeEl,
      };
    }
  }

  // 2. Magnetic snap to nearest port within 32px across all cards
  let best = null;
  const maxSnapDist = 32;
  for(const nodeEl of canvas.querySelectorAll('[data-rv-node]')){
    const nid = nodeEl.dataset.rvNode;
    if(nid === forbiddenNodeId) continue;
    const rect = nodeEl.getBoundingClientRect();
    for(const side of ['left', 'right', 'top', 'bottom']){
      const pt = portCenterScreen(rect, cr, side);
      const d = Math.hypot(pt.x - px, pt.y - py);
      if(d <= maxSnapDist && (!best || d < best.d)){
        best = { nodeId: nid, side, pt, nodeEl, d };
      }
    }
  }
  if(best) return best;

  // 3. Cursor directly inside a card -> pick closest port of that card
  const directNode = document.elementFromPoint(clientX, clientY)?.closest('[data-rv-node]');
  if(directNode && directNode.dataset.rvNode !== forbiddenNodeId){
    const rect = directNode.getBoundingClientRect();
    let bestSide = null;
    for(const side of ['left', 'right', 'top', 'bottom']){
      const pt = portCenterScreen(rect, cr, side);
      const d = Math.hypot(pt.x - px, pt.y - py);
      if(!bestSide || d < bestSide.d) bestSide = { side, pt, d };
    }
    if(bestSide) return { nodeId: directNode.dataset.rvNode, side: bestSide.side, pt: bestSide.pt, nodeEl: directNode };
  }
  return null;
}

drawMap = function(){
  const canvas = studio();
  if(!canvas) return;
  const svg = canvas.querySelector('.rv-map-links');
  const labels = canvas.querySelector('.rv-edge-labels');
  const handles = canvas.querySelector('.rv-edge-handles');
  if(!svg || !labels) return;
  svg.setAttribute('viewBox', \`0 0 \${canvas.clientWidth} \${canvas.clientHeight}\`);
  const NS = 'http://www.w3.org/2000/svg';
  svg.innerHTML = '<defs><marker id="rv-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="10" markerHeight="10" markerUnits="userSpaceOnUse" orient="auto-start-reverse"><path d="M 0.5 1.2 L 9.5 5 L 0.5 8.8 z" fill="context-stroke"></path></marker></defs>';
  labels.innerHTML = '';
  if(handles) handles.innerHTML = '';

  for(const e of mapEdges()){
    const points = edgePoints(e);
    if(!points) continue;
    const isGhost = relinkGesture?.moved && relinkGesture.edgeId === e.id;
    const d = curve(points.a, points.b, points.fromSide, points.toSide);
    const path = document.createElementNS(NS, 'path');
    path.setAttribute('d', d);
    path.setAttribute('class', 'rv-edge ' + (e.type === 'influence' ? 'influence' : e.truth === 'confirmed' ? 'confirmed' : e.truth === 'proposal' ? 'proposed' : '') + (inspector?.id === e.id ? ' rv-active-edge' : '') + (isGhost ? ' rv-edge-ghost' : ''));
    path.dataset.rvEdgeLine = e.id;
    path.setAttribute('marker-end', 'url(#rv-arrow)');
    svg.appendChild(path);

    const hit = document.createElementNS(NS, 'path');
    hit.setAttribute('d', d);
    hit.setAttribute('class', 'rv-link-hit cursor-interaction');
    hit.dataset.rvEdge = e.id;
    svg.appendChild(hit);

    const totalLen = path.getTotalLength();
    if(totalLen >= 28 && !isGhost){
      const middle = path.getPointAtLength(totalLen * 0.5);
      const lblBtn = document.createElement('button');
      lblBtn.type = 'button';
      lblBtn.className = 'rv-edge-label cursor-interaction' + (totalLen < 78 ? ' rv-edge-label-compact' : '');
      lblBtn.dataset.rvEdge = e.id;
      lblBtn.dataset.selected = String(inspector?.id === e.id);
      lblBtn.style.left = middle.x + 'px';
      lblBtn.style.top = middle.y + 'px';
      lblBtn.textContent = shortTypes[e.type];
      lblBtn.setAttribute('aria-label', label(e.from) + ' → ' + label(e.to) + ': ' + types[e.type]);
      labels.appendChild(lblBtn);
    }

    // Show draggable endpoint handles for the selected arrow
    if(handles && inspector?.kind === 'edge' && inspector.id === e.id && !isGhost){
      const makeHandle = (end, pt, tipText) => {
        const h = document.createElement('button');
        h.type = 'button';
        h.className = 'rv-edge-handle';
        h.dataset.rvRelinkEdge = e.id;
        h.dataset.rvRelinkEnd = end;
        h.style.left = pt.x + 'px';
        h.style.top = pt.y + 'px';
        h.setAttribute('aria-label', tipText);
        h.setAttribute('title', tipText);
        h.dataset.tooltip = tipText;
        handles.appendChild(h);
      };
      makeHandle('from', points.a, 'Потяните, чтобы перенести начало стрелки');
      makeHandle('to', points.b, 'Потяните, чтобы перенести наконечник стрелки');
    }
  }
  drawDraft();
};

drawDraft = function(){
  const canvas = studio();
  if(!canvas) return;
  const svg = canvas.querySelector('.rv-map-links');
  if(!svg) return;
  svg.querySelector('.rv-draft-edge')?.remove();
  app.querySelectorAll('.rv-port-snap').forEach(p => p.classList.remove('rv-port-snap'));
  app.querySelectorAll('.rv-link-target').forEach(n => n.classList.remove('rv-link-target'));

  const cr = canvas.getBoundingClientRect();
  const z = camera.z || 1;

  if(relinkGesture?.moved){
    const ed = db.edges.find(x => x.id === relinkGesture.edgeId);
    if(!ed) return;
    const fixedNodeId = relinkGesture.end === 'from' ? ed.to : ed.from;
    const fixedEl = canvas.querySelector('[data-rv-node="' + topId(fixedNodeId) + '"]');
    if(!fixedEl) return;
    const fixedSide = relinkGesture.fixedSide;
    const fixedRect = fixedEl.getBoundingClientRect();
    const snap = findSnapPort(relinkGesture.lastX, relinkGesture.lastY, topId(fixedNodeId));
    let cursorPt = { x: relinkGesture.lastX - cr.left, y: relinkGesture.lastY - cr.top };
    let freeSide = _portOpposite[fixedSide];
    if(snap){
      freeSide = snap.side;
      snap.nodeEl.classList.add('rv-link-target');
      snap.nodeEl.querySelector(\`[data-rv-port="\${snap.nodeId}"][data-side="\${snap.side}"]\`)?.classList.add('rv-port-snap');
      const nFree = _portNormals[freeSide];
      cursorPt = relinkGesture.end === 'to'
        ? { x: snap.pt.x + nFree[0] * (8 * z + 1.5), y: snap.pt.y + nFree[1] * (8 * z + 1.5) }
        : snap.pt;
    }

    let a, b, fromSide, toSide;
    if(relinkGesture.end === 'to'){
      fromSide = fixedSide;
      toSide = freeSide;
      a = portCenterScreen(fixedRect, cr, fromSide);
      b = cursorPt;
    } else {
      fromSide = freeSide;
      toSide = fixedSide;
      a = cursorPt;
      const bCenter = portCenterScreen(fixedRect, cr, toSide);
      const nB = _portNormals[toSide];
      b = { x: bCenter.x + nB[0] * (8 * z + 1.5), y: bCenter.y + nB[1] * (8 * z + 1.5) };
    }

    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    path.setAttribute('class', 'rv-draft-edge');
    path.setAttribute('marker-end', 'url(#rv-arrow)');
    path.setAttribute('d', curve(a, b, fromSide, toSide));
    svg.appendChild(path);
    return;
  }

  if(gesture?.kind !== 'link') return;
  const n = canvas.querySelector('[data-rv-node="' + gesture.from + '"]');
  if(!n) return;
  const rr = n.getBoundingClientRect();
  const side = gesture.side;
  const a = portCenterScreen(rr, cr, side);
  let b = { x: gesture.lastX - cr.left, y: gesture.lastY - cr.top };
  let toSide = _portOpposite[side];

  const snap = findSnapPort(gesture.lastX, gesture.lastY, gesture.from);
  if(snap){
    toSide = snap.side;
    const nB = _portNormals[toSide];
    b = { x: snap.pt.x + nB[0] * (8 * z + 1.5), y: snap.pt.y + nB[1] * (8 * z + 1.5) };
    snap.nodeEl.classList.add('rv-link-target');
    snap.nodeEl.querySelector(\`[data-rv-port="\${snap.nodeId}"][data-side="\${snap.side}"]\`)?.classList.add('rv-port-snap');
  }

  const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  path.setAttribute('class', 'rv-draft-edge');
  path.setAttribute('marker-end', 'url(#rv-arrow)');
  path.setAttribute('d', curve(a, b, side, toSide));
  svg.appendChild(path);
};

// Re-attach existing arrow by dragging either endpoint handle OR dragging directly on an arrow line
app.addEventListener('pointerdown', e => {
  if(!e.isPrimary || e.button !== 0 || view.page !== 'logic' || !modalLayer.hidden) return;
  if(mode !== 'work' && mode !== 'link') return;

  const handle = e.target.closest('.rv-edge-handle[data-rv-relink-edge]');
  if(handle){
    const edgeId = handle.dataset.rvRelinkEdge;
    const end = handle.dataset.rvRelinkEnd;
    const ed = db.edges.find(x => x.id === edgeId);
    if(!ed) return;
    const pts = edgePoints({ ...ed, from: topId(ed.from), to: topId(ed.to) });
    if(!pts) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    relinkGesture = {
      edgeId,
      end,
      fixedSide: end === 'from' ? pts.toSide : pts.fromSide,
      startX: e.clientX,
      startY: e.clientY,
      lastX: e.clientX,
      lastY: e.clientY,
      moved: true,
      before: copy(db),
    };
    app.setPointerCapture(e.pointerId);
    drawMap();
    return;
  }

  const hitLine = e.target.closest('.rv-link-hit[data-rv-edge]');
  if(hitLine && mode === 'work'){
    const edgeId = hitLine.dataset.rvEdge;
    const ed = db.edges.find(x => x.id === edgeId);
    if(!ed) return;
    const pts = edgePoints({ ...ed, from: topId(ed.from), to: topId(ed.to) });
    if(!pts) return;
    const cr = studio().getBoundingClientRect();
    const cx = e.clientX - cr.left, cy = e.clientY - cr.top;
    const dFrom = Math.hypot(cx - pts.a.x, cy - pts.a.y);
    const dTo = Math.hypot(cx - pts.b.x, cy - pts.b.y);
    const end = dFrom < dTo ? 'from' : 'to';
    e.preventDefault();
    relinkGesture = {
      edgeId,
      end,
      fixedSide: end === 'from' ? pts.toSide : pts.fromSide,
      startX: e.clientX,
      startY: e.clientY,
      lastX: e.clientX,
      lastY: e.clientY,
      moved: false,
      before: copy(db),
    };
    app.setPointerCapture(e.pointerId);
  }
}, true);

app.addEventListener('pointermove', e => {
  if(!relinkGesture) return;
  if(!relinkGesture.moved && Math.hypot(e.clientX - relinkGesture.startX, e.clientY - relinkGesture.startY) > 6){
    relinkGesture.moved = true;
    drawMap();
  }
  if(!relinkGesture.moved) return;
  relinkGesture.lastX = e.clientX;
  relinkGesture.lastY = e.clientY;
  drawDraft();
});

app.addEventListener('pointerup', e => {
  if(!relinkGesture) return;
  const g = relinkGesture;
  relinkGesture = null;
  if(app.hasPointerCapture(e.pointerId)) app.releasePointerCapture(e.pointerId);
  app.querySelectorAll('.rv-port-snap').forEach(p => p.classList.remove('rv-port-snap'));
  app.querySelectorAll('.rv-link-target').forEach(n => n.classList.remove('rv-link-target'));

  if(!g.moved){
    edgeDetails(g.edgeId);
    report('Потяните за кружок в начале или конце стрелки, чтобы перенести её на другой порт или карточку.');
    return;
  }

  suppressClickUntil = Date.now() + 400;
  const ed = db.edges.find(x => x.id === g.edgeId);
  if(!ed){ drawMap(); return; }
  const fixedNodeId = g.end === 'from' ? topId(ed.to) : topId(ed.from);
  const snap = findSnapPort(e.clientX, e.clientY, fixedNodeId);
  if(!snap){
    drawMap();
    report('Отпустите стрелку на карточке или порту, чтобы переподключить её.');
    return;
  }

  const nextFrom = g.end === 'from' ? snap.nodeId : ed.from;
  const nextTo = g.end === 'to' ? snap.nodeId : ed.to;
  if(topId(nextFrom) === topId(nextTo)){
    drawMap();
    report('Нельзя замкнуть стрелку на ту же самую карточку.');
    return;
  }

  const trial = db.edges.filter(x => x.id !== ed.id).concat({ ...ed, from: nextFrom, to: nextTo });
  if(hasCycle(trial)){
    drawMap();
    report('Такая связь создаёт замкнутый круг. Для обратной связи выберите «Требует перепроверки».');
    return;
  }

  pushSnapshot(g.before);
  ed.from = nextFrom;
  ed.to = nextTo;
  ed.fromPort = g.end === 'from' ? snap.side : g.fixedSide;
  ed.toPort = g.end === 'to' ? snap.side : g.fixedSide;
  ed.pinPorts = true;
  ed.origin = 'proposal';
  ed.truth = 'proposal';
  ed.status = 'open';
  inspector = { kind: 'edge', id: ed.id };
  repaint();
  applyCamera();
  report('Стрелка перенесена. Можно отменить (Ctrl+Z).');
});

app.addEventListener('pointercancel', () => {
  if(!relinkGesture) return;
  relinkGesture = null;
  drawMap();
});

app.addEventListener('pto:render', () => {
  if(view.page === 'logic'){
    syncDockState();
    initDockRovingTabindex();
    refreshIcons();
    if(focusedNodeId){
      requestAnimationFrame(() => {
        positionFocusedCard();
        drawMap();
      });
    }
  }
});
`;

html = replaceExact(
  html,
  `ensureLayout();

toolbarRender();persist();app.ptoNavigate('logic');`,
  `${studioJs}
ensureLayoutV4();
toolbarRender();
app.ptoNavigate('logic');
initServerSync();`,
  'inject studioJs'
);

fs.mkdirSync(path.dirname(OUT), { recursive: true });
fs.writeFileSync(OUT, html, 'utf8');
console.log('Built index.html:', Buffer.byteLength(html), 'bytes');
