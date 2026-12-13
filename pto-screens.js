(()=>{
const root=document.getElementById('pto-prototype');
const main=root.querySelector('#pto-main');
const state={
  page:'logic',
  tab:'certs',
  selected:'elbow',
  archiveFilter:'all',
  sourceConfirmed:false,
  sourceDate:'2026-03-30',
  permissionDate:'2026-03-10',
  purchaseDate:'2026-04-22',
  materialCheck:false,
  excelReady:false,
  pdfReady:false,
  fullItdChecked:false,
  handed:false,
  version:1,
  pick:{pipe63:0,pipe160:0,elbow:1,steel:0,cable:0,grp:0},
  passportPick:{pipe63:1,pipe160:0,elbow:0,steel:0,cable:0,grp:0},
  review:{},
  extras:{welder:true,gnbOrder:true,permit:false,nostroy:true,verifActs:false,vikAndDwg:false},
  answers:{},
  qSync:'idle'
};

const docs=[
  {
    id:'pipe63',
    title:'Труба ПЭ100 SDR11 · Ø63 × 5,8',
    desc:'Подземка ВД (248,2 м: ННБ 213,8 м + откр. 34,4 м) и НД',
    status:'suggested',
    candidates:[
      {number:'ЮАЧ1.RU.1406.Н.00397',name:'Сертификат ГАЗСЕРТ (ООО «Полипластик»)',from:'2025-03-14',to:'2027-07-16',file:'1. Трубы ПЭ / ГАЗСЕРТ серт 314, Полипластик.pdf',note:'Действует на дату поставки и утверждения проекта. Нужен паспорт конкретной партии.'}
    ],
    passports:[
      {number:'Д63 паспорт 10.03.2026',date:'2026-03-10',file:'1. Трубы ПЭ / 2026 / Д63 паспорт 10.03.2026.pdf'},
      {number:'Д63 паспорт 22.04.2026',date:'2026-04-22',file:'1. Трубы ПЭ / 2026 / Д63 паспорт 22.04.2026.pdf'},
      {number:'Д63 паспорт 23.04.2026',date:'2026-04-23',file:'1. Трубы ПЭ / 2026 / Д63 паспорт 23.04.2026.pdf'}
    ]
  },
  {
    id:'pipe160',
    title:'Труба ПЭ100 SDR11 · Ø160 × 14,6',
    desc:'Подземка НД (255,3 м: ННБ 217,3 м + откр. 38,0 м)',
    status:'confirmed',
    candidates:[
      {number:'ЮАЧ1.RU.1406.Н.00397',name:'Сертификат ГАЗСЕРТ (ООО «Полипластик»)',from:'2025-03-14',to:'2027-07-16',file:'1. Трубы ПЭ / ГАЗСЕРТ серт 314, Полипластик.pdf',note:'Подтверждено в эталонном листе ИСХОДНИК (строка 370).'}
    ],
    passports:[
      {number:'Д160 паспорт 07.2025',date:'2025-07-15',file:'1. Трубы ПЭ / 2025 / Д160 паспорт 07.2025.pdf'}
    ]
  },
  {
    id:'elbow',
    title:'Отвод 90° эл./св. ПЭ100 · Ø160',
    desc:'Подземка НД · 4 шт. (ГОСТ Р 58121.3-2018)',
    status:'review',
    candidates:[
      {number:'ЮАЧ1.RU.1406.H.00211',name:'Сертификат ГАЗСЕРТ (Elofit · архивный)',from:'2022-12-30',to:'2025-12-29',file:'9. Фитинги ПЭ эл.св / ГАЗСЕРТ 211, Elofit, с 30.12.2022 по 29.12.2025.pdf',note:'Реальный кейс из ИСХОДНИК: срок закончился 29.12.2025. Применим только если партия закуплена до конца 2025.'},
      {number:'ЮАЧ1.RU.1406.Н.00466',name:'Сертификат ГАЗСЕРТ (новый период)',from:'2025-12-29',to:'2028-12-28',file:'9. Фитинги ПЭ эл.св / ГАЗСЕРТ 466, с 29.12.2025 по 28.12.2028.pdf',note:'Покрывает дату поставки 2026 года. Нужно сверить с фактической партией и производителем фитингов.'}
    ],
    passports:[
      {number:'Д160 Отвод эл./св., GF (05.09.2025)',date:'2025-09-05',file:'9. Фитинги ПЭ эл.св / Отвод / GF / Д160, 05.09.2025.pdf'}
    ]
  },
  {
    id:'steel',
    title:'Труба стальная · Ø57×3,5 / Ø159×4,5',
    desc:'Надземка ВД (0,7 м) и НД (1,9 м + 0,5 м) · ГОСТ 10704-91',
    status:'confirmed',
    candidates:[
      {number:'ЮАЧ1.RU.1406.Н.00457',name:'Сертификат соответствия на стальные трубы',from:'2025-11-25',to:'2028-11-24',file:'Сертификаты / Сталь / ЮАЧ1.RU.1406.Н.00457.pdf',note:'Подтверждено в ИСХОДНИК (строки 320, 324, 370).'}
    ],
    passports:[
      {number:'Паспорт партии (сталь Ø57 / Ø159)',date:'2026-02-18',file:'Сертификаты / Сталь / Паспорт_партии_2026.pdf'}
    ]
  },
  {
    id:'cable',
    title:'Кабель ПуВнг(А)-LS 1×4 450/750В',
    desc:'Трасса-спутник: ВД 251,9 м + НД 267,6 м',
    status:'suggested',
    candidates:[
      {number:'ЕАЭС RU C-RU.АЯ04.B.00656/22',name:'Сертификат соответствия ЕАЭС (кабель)',from:'2022-06-07',to:'2027-06-06',file:'Сертификаты / Кабель / ЕАЭС_00656_22.pdf',note:'Используется в 11 комплектах ГНБ и строительных паспортах ВД/НД.'}
    ],
    passports:[]
  },
  {
    id:'grp',
    title:'ГРПШ-РДНК-400М-1/1… (зав. №051351)',
    desc:'ООО «Эльтон» · регуляторы РДНК-400М №05280; 05281',
    status:'missing',
    candidates:[],
    passports:[]
  }
];

const archiveExtras=[
  {kind:'passport',cat:'1. Трубы ПЭ / 2025',number:'Д110 паспорт 2025',name:'Паспорт партии трубы ПЭ100 Ø110',from:'2025-01-15',to:'',file:'1. Трубы ПЭ / 2025 / Д110 паспорт 2025.pdf'},
  {kind:'passport',cat:'1. Трубы ПЭ / 2026',number:'Д63 паспорт 10.03.2026',name:'Паспорт партии трубы ПЭ100 Ø63 (март 2026)',from:'2026-03-10',to:'',file:'1. Трубы ПЭ / 2026 / Д63 паспорт 10.03.2026.pdf'},
  {kind:'passport',cat:'1. Трубы ПЭ / 2026',number:'Д63 паспорт 22.04.2026',name:'Паспорт партии трубы ПЭ100 Ø63 (апрель 2026)',from:'2026-04-22',to:'',file:'1. Трубы ПЭ / 2026 / Д63 паспорт 22.04.2026.pdf'},
  {kind:'cert',cat:'9. Фитинги ПЭ эл.св',number:'ГАЗСЕРТ 210 (GF)',name:'Сертификат соответствия на фитинги GF',from:'2022-12-29',to:'2025-12-28',file:'9. Фитинги ПЭ эл.св / ГАЗСЕРТ 210, GF, с 29.12.2022 по 28.12.2025.pdf'},
  {kind:'passport',cat:'9. Фитинги ПЭ эл.св / GF',number:'Д160×63 Седелочный отвод GF',name:'Паспорт на седелочный отвод GF от 05.09.2025',from:'2025-09-05',to:'',file:'9. Фитинги ПЭ эл.св / Седелочный отвод / GF / Д160х63, Седелочный отвод, GF, 05.09.2025.pdf'},
  {kind:'cert',cat:'Вспомогательные (ИСХОДНИК)',number:'РОСС RU.32647.04ИНЛ0.ОС02.С1392',name:'Сигнальная лента ЛСГ 200',from:'2026-02-12',to:'2031-02-11',file:'Сертификаты / Лента / ЛСГ_200.pdf'},
  {kind:'cert',cat:'Сварка и песок (ИСХОДНИК)',number:'АЦСМ-49-01368',name:'Электроды LB-52U Ø2,6 мм (свидетельство НАКС)',from:'2023-08-14',to:'2026-08-14',file:'Сертификаты / Сварка / LB-52U_АЦСМ-49-01368.pdf'}
];

const pilotQuestions=[
  {group:'Приоритет и объём',items:[
    ['q_priority','Какой процесс запускаем в 1-й пилот: подбор сертификатов+паспортов и автозаполнение ИСХОДНИК + Акты верификации, или сначала только реестр 1-го блока?'],
    ['q_volume','Сколько объектов одновременно в работе и сколько комплектов ИТД выпускается в месяц?']
  ]},
  {group:'Исполнительная документация (4-й этап)',items:[
    ['q_cert_rule','Как точно выбирается паспорт партии при наличии нескольких дат (например, 10.03, 22.04, 23.04) — по накладной закупки или по дате монтажа?'],
    ['q_excel_tabs','Сколько типовых вариантов книги Excel (кроме 125-листовой ВД+НД+ГРПШ+11 ГНБ) используется в ПТО?'],
    ['q_word_acts','Нужно ли генерировать Акты верификации №1–3 и Акт ВИК автоматически вместе с ИСХОДНИКом?']
  ]},
  {group:'Сметы (ГРАНД-Смета) и Проектирование (AutoCAD)',items:[
    ['q_grand','Какая версия ГРАНД-Сметы и нормативная база используются, поддерживается ли импорт из Excel/XML?'],
    ['q_cad','Используется чистый AutoCAD или Civil 3D, есть ли единые шаблоны слоёв/блоков для автоматического снятия ВОР и профиля?']
  ]},
  {group:'ИБ, локальная сеть и Битрикс24',items:[
    ['q_onprem','Должна ли рабочая система крутиться строго внутри локальной сети ООО «ПРАНА» с прямым доступом к Z:\\ (\\fileserver), без облака?'],
    ['q_b24','Нужна ли прямая интеграция со статусами задач Битрикс24 в 1-м пилоте или достаточно работы по папке объекта?']
  ]}
];

const statusMap={confirmed:['Подтверждено','green'],suggested:['Подобран','blue'],review:['На проверке','amber'],missing:['Нужен паспорт','red']};
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=s=>s?s.split('-').reverse().join('.'):'Не указана';
const pill=(t,c='')=>`<span class="pto-pill ${c}">${t}</span>`;
const button=(text,action,extra='',disabled=false)=>`<button type="button" class="pto-button cursor-interaction ${extra}" data-action="${action}" ${disabled?'disabled':''}>${text}</button>`;
const getDoc=()=>docs.find(d=>d.id===state.selected)||docs[0];
const certCount=()=>docs.filter(d=>d.status==='confirmed').length;
const totalPackItems=()=>docs.length+Object.keys(state.extras).length;
const packCount=()=>certCount()+Object.values(state.extras).filter(Boolean).length;
const isReady=()=>state.sourceConfirmed&&packCount()===totalPackItems();

function notify(message){const el=root.querySelector('.pto-notice');el.textContent=message;el.hidden=false;}
function invalidate(){state.excelReady=false;state.pdfReady=false;state.fullItdChecked=false;state.handed=false;}

let qTimer=null;
async function loadQuestionnaire(){
  try{
    const res=await fetch('/api/questionnaire',{cache:'no-store'});
    if(!res.ok)return;
    const data=await res.json();
    if(data&&data.answers&&typeof data.answers==='object'){
      state.answers=data.answers;
      state.qSync='saved';
      if(state.page==='plan')render();
    }
  }catch{}
}
function saveQuestionnaire(){
  clearTimeout(qTimer);
  state.qSync='saving';
  const badge=root.querySelector('#pto-q-status');
  if(badge)badge.textContent='Сохранение ответов…';
  qTimer=setTimeout(async()=>{
    try{
      const res=await fetch('/api/questionnaire',{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify({answers:state.answers})});
      state.qSync=res.ok?'saved':'error';
    }catch{state.qSync='error';}
    const b=root.querySelector('#pto-q-status');
    if(b)b.textContent=state.qSync==='saved'?'Ответы сохранены на сервере':'Ошибка сохранения';
  },400);
}

function render(){
  root.querySelectorAll('[data-page]').forEach(b=>{b.classList.toggle('is-active',b.dataset.page===state.page);b.setAttribute('aria-current',b.dataset.page===state.page?'page':'false')});
  root.querySelector('#pto-breadcrumb').textContent=state.page==='task'?'Объекты / 18/9/1_25050350-ГСН (г. Маркс, ул. Дорожная, з/у 8)':{projects:'ООО «ПРАНА» / Объекты',archive:'Сетевая папка / Архив сертификатов и паспортов',plan:'ООО «ПРАНА» / План внедрения (Очереди 0–5)',logic:'ООО «ПРАНА» / Карта процесса',reviews:'ООО «ПРАНА» / Обсуждение'}[state.page];
  main.innerHTML=state.page==='task'?task():state.page==='projects'?projects():state.page==='archive'?archive():state.page==='logic'?(root.ptoRenderLogic?root.ptoRenderLogic():''):state.page==='reviews'?(root.ptoRenderReviews?root.ptoRenderReviews():''):plan();
  root.dispatchEvent(new CustomEvent('pto:render',{detail:{page:state.page,tab:state.tab}}));
  if(typeof lucide!=='undefined')lucide.createIcons({attrs:{width:16,height:16}});
}

function task(){
  return `<div class="pto-heading"><div><div class="pto-eyebrow">ОБЪЕКТ 18/9/1_25050350-ГСН · СБОРКА ИТД (ООО «ПРАНА»)</div><h1>г. Маркс, ул. Дорожная, з/у 8</h1><p class="pto-subtitle">Заявитель: Кумаров В.Е. · Заказчик: ПАО «Газпром газораспределение Саратовская область»</p></div>${pill(state.handed?'Передано на подпись':state.excelReady?'Черновик ИСХОДНИК готов':'В работе ПТО',state.handed?'green':'blue')}</div>
  <div class="pto-context"><span>Битрикс24 <strong>Задача ПТО после повторного согласования</strong></span><span>Утверждён проект <strong>№2666 от ${fmt(state.sourceDate)}</strong></span><span>Генподрядчик <strong>ООО «ПРАНА»</strong></span><span>Субподрядчики <strong>ИП Шевченко · ИП Беспалов (11 ГНБ)</strong></span></div>
  <div class="pto-tabs" role="tablist" aria-label="Этапы сборки">${[['source','Исходные данные'],['certs','Сертификаты и паспорта'],['pack','Состав комплекта ИТД'],['release','Выпуск и подпись']].map(([id,t],i)=>`<button type="button" id="pto-tab-${id}" class="pto-tab cursor-interaction" role="tab" aria-controls="pto-task-panel" aria-selected="${state.tab===id}" data-tab="${id}"><span class="pto-step-n">${i+1}</span>${t}</button>`).join('')}</div>
  <section id="pto-task-panel" role="tabpanel" aria-labelledby="pto-tab-${state.tab}">${state.tab==='source'?sources():state.tab==='certs'?certificates():state.tab==='pack'?pack():release()}</section>`;
}

function sources(){
  const files=[
    ['PDF','18_9_1 Маркс Дорожная зу8.pdf','15,5 МБ · проект после СМР (шифр 18/9/1_25050350-ГСН)'],
    ['PDF','ВОР в.д..pdf и ВОР н.д..pdf','48 КБ + 36 КБ · объёмы работ высокого и низкого давления'],
    ['XLS','18_9_1_нов_подземка_надземка_НИ_ГНБ_11шт_ВД_НД_ГРПШ_Прана_Маркс.xlsx','2,2 МБ · 125 вкладок · лист ИСХОДНИК (373 строки)'],
    ['DOC','Акты верификации №1–3.docx и Акт ВИК 18-9-1.doc','Внешние Word-шаблоны (СТО Газпром 2.19-2020)'],
    ['DWG','18_9_1 Исполнительная схема.dwg и Схема сварки.dwg','Чертежи AutoCAD для выпуска PDF-приложений']
  ];
  return `<div class="pto-split"><section class="pto-panel"><div class="pto-panel-head"><h2>Основание для сборки (v4 после СМР)</h2>${pill('Реальный состав 18/9/1','blue')}</div><div class="pto-panel-body">${files.map(([ext,name,desc])=>`<div class="pto-file"><span class="pto-file-icon">${ext}</span><div><div class="pto-file-title">${esc(name)}</div><div class="pto-small">${esc(desc)}</div></div></div>`).join('')}
  <div class="pto-contours">${['Подземка ВД · 248,2 м','Надземка ВД · 0,7 м','ГРПШ РДНК-400М','Подземка НД · 255,3 м','Надземка НД · 2,4 м','11 переходов ГНБ'].map(x=>pill(x,'blue')).join('')}</div>
  <div class="pto-folder">Z:\\ПРОЕКТЫ - 2025 ГОД\\18. №350 ПРАНА_СМПС_СНТ_ДГ_Лев бер_86,1\\08_РД в работе\\18_9_1_350_25_ДГ_СМПС_МР_г. Маркс_ул. Дорожная_зу 8_Кумаров В.Е\\v4 после СМР</div>
  <div class="pto-callout amber">Находка обследования: в реальной 125-листовой книге Excel ручное удаление лишних вкладок уже порождает ошибки <code>#REF!</code> в столбцах X/Z листа ИСХОДНИК.</div></div></section>
  <section class="pto-panel"><div class="pto-panel-head"><h2>Реквизиты и контрольные даты</h2>${pill(state.sourceConfirmed?'Подтверждены':'Нужна проверка',state.sourceConfirmed?'green':'amber')}</div><div class="pto-panel-body"><div class="pto-form-grid">
  <label class="pto-field">Повторное согласование (№2666)<input type="date" data-field="sourceDate" value="${state.sourceDate}"><small>Триггер задачи ПТО в Битрикс24</small></label>
  <label class="pto-field">Разрешение на строительство<input type="date" data-field="permissionDate" value="${state.permissionDate}"><small>Нижняя граница актуальности</small></label>
  <label class="pto-field">Дата закупки / поставки партии<input type="date" data-field="purchaseDate" value="${state.purchaseDate}"><small>Фильтр паспортов партий</small></label>
  <label class="pto-field">Редакция проекта<input readonly value="v4 после СМР · 2 экз. ИД"><small>ГИП: Девяткин Д.А. · Директор: Игнатьев А.В.</small></label></div>
  <label class="pto-check"><input type="checkbox" data-check="materialCheck" ${state.materialCheck?'checked':''}>Версия v4 после СМР, оба ВОР (в.д./н.д.), 5 контуров и даты сверены инженером ПТО</label>
  <div class="pto-actions">${button(state.sourceConfirmed?'Исходные подтверждены':'Подтвердить исходные данные','confirm-source','primary',!state.materialCheck||!state.sourceDate||!state.permissionDate||!state.purchaseDate)}</div>
  <div class="pto-callout">Изменение любой даты снимает подтверждения сертификатов и требует перепроверки применимости к партии.</div></div></section></div>
  <div class="pto-bottom"><span class="pto-small">Сетевые файлы на Z:\\ не изменяются напрямую — работа ведётся с копией</span>${button('К подбору сертификатов и паспортов →','go-certs','primary')}</div>`;
}

function certificates(){
  const counts={confirmed:0,suggested:0,review:0,missing:0};
  docs.forEach(d=>counts[d.status]++);
  return `<div class="pto-kpis">${[['Позиций в примере',docs.length],['Подтверждено',counts.confirmed],['Требуют проверки',counts.review+counts.suggested],['Нужен паспорт',counts.missing]].map(([t,n])=>`<div class="pto-kpi"><strong>${n}</strong><span>${t}</span></div>`).join('')}</div>
  <div class="pto-split"><section class="pto-panel"><div class="pto-panel-head"><h2>Материалы и оборудование (из ИСХОДНИК 18/9/1)</h2><span class="pto-small">${docs.length} ключевых позиций</span></div><div class="pto-list">${docs.map(d=>`<button type="button" class="pto-material cursor-interaction ${d.id===state.selected?'is-selected':''}" data-doc="${d.id}" aria-pressed="${d.id===state.selected}"><span><strong>${esc(d.title)}</strong><small>${esc(d.desc)}</small></span>${pill(...statusMap[d.status])}</button>`).join('')}</div><div class="pto-panel-body"><div class="pto-small">Архив: <code>1. Трубы ПЭ</code> (17 файлов), <code>9. Фитинги ПЭ эл.св</code> (98 файлов) и др.<br>Для каждого материала проверяется <strong>пара: сертификат (срок) + паспорт партии (дата)</strong>.</div></div></section>${inspector()}</div>
  <div class="pto-bottom"><span class="pto-small">Подтверждено позиций: ${certCount()} из ${docs.length}</span>${button('К составу комплекта ИТД →','go-pack','primary')}</div>`;
}

function inspector(){
  const d=getDoc();
  const pick=state.pick[d.id]||0;
  const pPick=state.passportPick[d.id]||0;
  return `<section class="pto-panel pto-inspector"><div class="pto-panel-head"><div><div class="pto-eyebrow">ПРОВЕРКА ПАРЫ ДОКУМЕНТОВ</div><h2>${esc(d.title)}</h2></div></div><div class="pto-panel-body"><div class="pto-date-grid"><div><span>Разрешение</span>${fmt(state.permissionDate)}</div><div><span>Поставка / закупка</span>${fmt(state.purchaseDate)}</div></div>
  ${d.status==='missing'?`<h3>Индивидуальный паспорт изделия (зав. №051351)</h3><div class="pto-callout amber">ГРПШ-РДНК-400М (ООО «Эльтон», регуляторы №05280; 05281) — паспорт привязывается к конкретному заводскому номеру и также вносится в <strong>Акт верификации №3 ГРПШ</strong>.</div><div class="pto-actions">${button('Приложить паспорт от 13.01.2026','add-demo','primary')}${button('Черновик запроса поставщику','request-missing')}</div>`:`
  <div class="pto-pair-box"><div class="pto-pair-label">1. Сертификат соответствия (срок действия)</div>${d.candidates.map((c,i)=>`<div class="pto-candidate ${pick===i?'picked':''}"><label class="pto-candidate-head"><input type="radio" name="pto-candidate" value="${i}" data-candidate="${i}" ${pick===i?'checked':''}>${esc(c.number)}</label><div class="pto-small">${fmt(c.from)} — ${fmt(c.to)}</div><div class="pto-small">${esc(c.note)}</div><button type="button" class="pto-button ghost cursor-interaction" data-preview="${i}">Реквизиты и путь в архиве ↗</button></div>`).join('')}</div>
  ${d.passports?.length?`<div class="pto-pair-box"><div class="pto-pair-label">2. Паспорт конкретной партии (по дате поставки)</div>${d.passports.map((p,i)=>`<label class="pto-check" style="margin-top:6px"><input type="radio" name="pto-passport" value="${i}" data-passport="${i}" ${pPick===i?'checked':''}><span><strong>${esc(p.number)}</strong><br><span class="pto-small">${esc(p.file)}</span></span></label>`).join('')}</div>`:`<div class="pto-callout">Для данной позиции достаточно сертификата соответствия (паспорт партии не требуется).</div>`}
  ${d.status==='confirmed'?'<div class="pto-callout green">Выбор подтверждён инженером ПТО. Реквизиты готовы к переносу в ИСХОДНИК и Акты верификации.</div>':`<label class="pto-check"><input type="checkbox" data-review="${d.id}" ${state.review[d.id]?'checked':''}>Сверил ГОСТ, диаметр, срок сертификата и дату партии</label><div class="pto-actions">${button('Подтвердить выбор','confirm-cert','primary',!state.review[d.id])}</div>`}`}
  <div class="pto-callout">Автоподбор отбирает кандидатов по датам и диаметру; финальную применимость к партии подтверждает специалист ПТО.</div></div></section>`;
}

function pack(){
  const orgRows=[
    ['welder','Аттестация сварщика (НАКС)','ИП Шевченко В.В. · Горбунов С.В.'],
    ['gnbOrder','Приказ оператора комплекса ГНБ','ИП Беспалов М.Н. · приказ №1/2/П от 12.01.2026 (11 переходов)'],
    ['permit','Разрешение на вскрышные работы','Муниципальный документ по ул. Дорожная, з/у 8'],
    ['nostroy','Приказы и реестры НОСТРОЙ / НОПРИЗ','Игнатьев А.В. (С-64-318961), Девяткин Д.А. (П-140184)']
  ];
  const extRows=[
    ['verifActs','Акты верификации №1, №2, №3 ГРПШ (Word)','СТО Газпром 2.19-2020 · общие реквизиты с ИСХОДНИК'],
    ['vikAndDwg','Акт ВИК 18-9-1 (Word) + Исп. схема и Схема сварки (DWG→PDF)','Отдельные файлы вне 125-листовой книги Excel']
  ];
  const renderExtra=([id,t,sub])=>`<div class="pto-row"><div><div class="pto-row-title">${esc(t)}</div><div class="pto-row-desc">${esc(sub)}</div></div><div class="pto-row-actions">${pill(state.extras[id]?'Подтверждено':id==='permit'?'Не приложено':'На проверке',state.extras[id]?'green':id==='permit'?'red':'amber')}${state.extras[id]?'':`<button type="button" class="pto-button cursor-interaction" data-extra="${id}">${id==='permit'?'Приложить пример':'Проверить'}</button>`}</div></div>`;
  return `<div class="pto-heading"><div><h2>Состав комплекта ИТД · 18/9/1</h2><p class="pto-subtitle">Реальный состав 1-го блока и связанных внешних файлов по эталонному объекту</p></div>${pill(`${packCount()} из ${totalPackItems()} подтверждено`,'blue')}</div><div class="pto-progress" aria-label="Подтверждено документов" role="progressbar" aria-valuenow="${packCount()}" aria-valuemin="0" aria-valuemax="${totalPackItems()}"><div style="width:${packCount()/totalPackItems()*100}%"></div></div>
  <section class="pto-panel" style="margin-top:16px">
  <div class="pto-sticky-label">МАТЕРИАЛЫ И ОБОРУДОВАНИЕ (ИЗ ИСХОДНИК)</div>${docs.map(d=>`<div class="pto-row"><div><div class="pto-row-title">${esc(d.title)}</div><div class="pto-row-desc">${d.status==='confirmed'?esc(d.candidates[state.pick[d.id]||0].number+(d.passports?.[state.passportPick[d.id]||0]?' + '+d.passports[state.passportPick[d.id]||0].number:'')):'Документ ещё не подтверждён'}</div></div><div class="pto-row-actions">${pill(...statusMap[d.status])}<button type="button" class="pto-button ghost cursor-interaction" data-open-doc="${d.id}">Проверить</button></div></div>`).join('')}
  <div class="pto-sticky-label">ОРГДОКУМЕНТЫ, ПРИКАЗЫ И РАЗРЕШЕНИЯ (1-Й БЛОК)</div>${orgRows.map(renderExtra).join('')}
  <div class="pto-sticky-label">СВЯЗАННЫЕ ДОКУМЕНТЫ ВНЕ EXCEL (WORD И AUTOCAD)</div>${extRows.map(renderExtra).join('')}</section>
  <div class="pto-callout amber">В реальном шаблоне Excel 125 вкладок (5 стройпаспортов, АЗСО, 11 комплектов ГНБ по 7 листов, АОСР, ЖСв1–2, ОЖР0–6). В Очереди 1 заполняются реквизиты и сертификаты в ИСХОДНИК + Акты верификации; в Очереди 2 — динамический конструктор вкладок без ошибок <code>#REF!</code>.</div>
  <div class="pto-bottom"><span class="pto-small">${state.sourceConfirmed?'Исходные данные v4 подтверждены':'Сначала подтвердите исходные данные на шаге 1'}</span>${button('Подготовить черновик ИСХОДНИК →','build-excel','primary',!isReady())}</div>`;
}

function release(){
  return `<div class="pto-release-grid"><section class="pto-panel pto-release-card"><span class="pto-file-icon">XLS</span><h2>Черновик листа ИСХОДНИК</h2><p>Заполненные реквизиты сторон, 5 контуров (под/над ВД, ГРПШ, под/над НД) и проверенные сертификаты для переноса в книгу 125 вкладок.</p>${pill(state.excelReady?'Черновик подготовлен':'Не подготовлен',state.excelReady?'green':'amber')}<div class="pto-actions">${button(state.excelReady?'Посмотреть сводку ИСХОДНИК':'Подготовить черновик','build-excel',state.excelReady?'':'primary',!isReady())}</div><div class="pto-folder">18_9_1_нов_подземка_надземка_НИ_ГНБ_11шт_ВД_НД_ГРПШ_v${state.version}.xlsx</div></section>
  <section class="pto-panel pto-release-card"><span class="pto-file-icon">DOC</span><h2>Акты верификации №1–3 и PDF-опись</h2><p>Единый перенос реквизитов и сертификатов в Word-акты верификации (СТО Газпром 2.19-2020) без повторного ручного ввода.</p>${pill(state.pdfReady?'Макет проверен':'Ожидает черновик',state.pdfReady?'green':'')}<div class="pto-actions">${button(state.pdfReady?'Открыть предпросмотр':'Показать предпросмотр','build-pdf','',!state.excelReady)}</div><div class="pto-small" style="margin-top:12px">В комплекте также: Акт ВИК, Исполнительная схема, Схема сварки.</div></section></div>
  <section class="pto-panel" style="margin-top:16px"><div class="pto-panel-head"><h2>Закрытие задачи в Битрикс24 и передача на подпись</h2>${pill(state.handed?'Передано на подпись':'Проверка инженером ПТО',state.handed?'green':'amber')}</div><div class="pto-panel-body"><p class="pto-small">После проверки обоих блоков ИТД (2 экземпляра) комплект выводится в PDF, печатается, задача ПТО в Битрикс24 закрывается и папка уходит на подпись в филиал ПАО «Газпром газораспределение Саратовская область» (г. Маркс / №8 г. Энгельс).</p><label class="pto-check"><input type="checkbox" data-check="fullItdChecked" ${state.fullItdChecked?'checked':''} ${!state.excelReady?'disabled':''}>Подтверждаю: 1-й блок, акты/журналы, Акты верификации №1–3, Акт ВИК и исполнительные схемы собраны</label><div class="pto-actions">${button(state.handed?'Передача отмечена':'Завершить задачу и передать на подпись','handoff','primary',!state.fullItdChecked||!state.excelReady||state.handed)}</div>${state.handed?'<div class="pto-callout green">В прототипе отмечено завершение задачи ПТО и передача комплекта на подпись.</div>':'<div class="pto-callout">Интеграция с Битрикс24 настраивается на этапе внедрения в контур ООО «ПРАНА».</div>'}</div></section>`;
}

function projects(){
  return `<div class="pto-heading"><div><div class="pto-eyebrow">ПОРТФЕЛЬ ОБЪЕКТОВ ООО «ПРАНА»</div><h1>Сборка исполнительной документации</h1><p class="pto-subtitle">Задачи ПТО из Битрикс24 после повторного согласования проекта (v4 после СМР)</p></div>${pill('Эталон 18/9/1 + 2 демо','blue')}</div><section class="pto-panel">${[
    ['г. Маркс, ул. Дорожная, з/у 8 (Кумаров В.Е.)','18/9/1_25050350-ГСН · ВД/НД/ГРПШ · 11 ГНБ · 125 вкладок Excel',state.handed?'Передано на подпись':'В работе ПТО','blue','Подтверждено '+packCount()+' из '+totalPackItems()+' позиций · реальный эталон',true],
    ['г. Маркс, ул. Садовая, 12 (пример)','18/9/2 · задача Битрикс24 №215','Ожидает v4 после СМР','amber','Дата повторного согласования проекта ещё не внесена',false],
    ['г. Энгельс, ул. Лесная, 4 (пример)','18/9/3 · задача Битрикс24 №209','На подписи в филиале №8','green','Сборка ИТД завершена · задача в Битрикс24 закрыта',false]
  ].map(([title,code,status,color,note,active])=>`<div class="pto-project"><div><h3>${esc(title)}</h3><div class="pto-small" style="margin-top:5px">${esc(code)}</div></div><div>${pill(status,color)}<div class="pto-small" style="margin-top:7px">${esc(note)}</div></div>${active?button('Открыть 18/9/1 →','open-task','primary'):button('Состояние','project-'+(code.includes('215')?'waiting':'signing'))}</div>`).join('')}</section><div class="pto-callout">Объект <strong>18/9/1 (г. Маркс, ул. Дорожная, з/у 8)</strong> заполнен по реальным файлам из папки <code>v4 после СМР</code>, <code>ИСХОДНИК</code> и архива сертификатов.</div>`;
}

function archive(){
  const allItems=[
    ...docs.flatMap(d=>d.candidates.map((c,i)=>({kind:'cert',cat:d.title,number:c.number,name:c.name,from:c.from,to:c.to,file:c.file,docId:d.id,idx:i}))),
    ...archiveExtras
  ];
  const filtered=state.archiveFilter==='all'?allItems:allItems.filter(x=>x.kind===state.archiveFilter);
  return `<div class="pto-heading"><div><div class="pto-eyebrow">ОБЩАЯ СЕТЕВАЯ ПАПКА Z:\\ · АРХИВ ООО «ПРАНА»</div><h1>Архив сертификатов и паспортов</h1><p class="pto-subtitle">Реальная структура из <code>Примеры_сертификатов_и_паспортов.rar</code> (115 файлов: <code>1. Трубы ПЭ</code>, <code>9. Фитинги ПЭ эл.св</code> и др.)</p></div>${pill('Сертификат + Паспорт партии','blue')}</div>
  <div class="pto-filter-bar">${[['all','Все ('+allItems.length+')'],['cert','Сертификаты соответствия'],['passport','Паспорта партий']].map(([id,lbl])=>`<button type="button" class="pto-button cursor-interaction ${state.archiveFilter===id?'primary':''}" data-archive-filter="${id}">${lbl}</button>`).join('')}</div>
  <section class="pto-panel">${filtered.map((c,i)=>`<div class="pto-row"><div><div class="pto-row-title">${esc(c.number)} ${pill(c.kind==='cert'?'Сертификат':'Паспорт партии',c.kind==='cert'?'blue':'amber')}</div><div class="pto-row-desc">${esc(c.name)} · ${esc(c.cat)}</div><div class="pto-small">${c.to?fmt(c.from)+' — '+fmt(c.to):'Дата партии: '+fmt(c.from)} · ${esc(c.file)}</div></div><button type="button" class="pto-button cursor-interaction" data-archive-item="${i}">Реквизиты ↗</button></div>`).join('')}</section>
  <div class="pto-callout">Ключевое правило из реального архива: на трубу или фитинг нужно прикладывать <strong>и действующий сертификат (ГАЗСЕРТ/ЕАЭС), и паспорт конкретной партии</strong> с датой, подходящей под закупку и монтаж.</div>`;
}

function plan(){
  const queues=[
    ['ОЧЕРЕДЬ 0 · ОБСЛЕДОВАНИЕ','Эталон 18/9/1 и правила','Реальный проект v4, ВОР в.д./н.д., книга Excel (125 вкладок), Word-акты и архив сертификатов','Карта процессов, формализованные правила выбора пар «сертификат + паспорт», список полей ИСХОДНИК','Согласованы границы Очереди 1 и критерии успеха'],
    ['ОЧЕРЕДЬ 1 · ПИЛОТ (ЭТАП 4)','1-й блок ИТД + ИСХОДНИК + Акты верификации','ВОР в.д./н.д., архив сертификатов/паспортов, копия Excel и шаблоны Актов верификации №1–3','Автоподбор пар «сертификат + паспорт», контроль недостающих, заполнение ИСХОДНИК и 3 Word-актов','Сокращение ручного поиска и переноса; 0 пропусков'],
    ['ОЧЕРЕДЬ 2 · ЭТАП 4','Конструктор актов и журналов (без #REF!)','Заполненный ИСХОДНИК, данные ГНБ (например, 11 шт.), акты ВИК и исполнительные схемы','Автоматический набор нужных вкладок Excel без ломки формул, черновики АОСР, ЖСв, ОЖР и АЗСО','Подтверждено на 2-м объекте с другим числом ГНБ'],
    ['ОЧЕРЕДЬ 3 · ЭТАП 2','Учёт фактических данных СМР','Данные прораба/субподрядчиков (партии материалов, сварка, фото, отклонения, геодезия)','Единая карточка факта СМР, из которой данные сразу попадают в ПТО и корректировку проекта','Снижение расхождений между стройкой и ПТО'],
    ['ОЧЕРЕДЬ 4 · ЭТАП 3','Подготовка данных для ГРАНД-Сметы','Спецификация и ВОР в.д./н.д. после СМР, внутренний справочник расценок','Нормализованные таблицы объёмов и сопоставление с расценками для загрузки в ГРАНД-Смету','Подтверждение сметчиком и проверка импорта'],
    ['ОЧЕРЕДЬ 5 · ЭТАП 1','Автоматизация проектирования (AutoCAD)','ИГИ + отрисованный план трассы, единые шаблоны слоёв/блоков и инженерные правила','Автоформирование профиля, пикетажа, спецификации, ВОР и проверка пересечений','Инженерное согласование ГИП и типовых узлов']
  ];
  return `<div class="pto-heading"><div><div class="pto-eyebrow">ДОРОЖНАЯ КАРТА ВНЕДРЕНИЯ · ООО «ПРАНА»</div><h1>Очереди внедрения (0–5) и вопросы для встречи</h1><p class="pto-subtitle">От быстрого проверяемого пилота по 1-му блоку ИТД к актам, факту СМР, ГРАНД-Смете и AutoCAD</p></div>${pill('4 этапа компании · 6 очередей','blue')}</div>
  <div class="pto-plan">${queues.map(([num,t,input,result,gate])=>`<section class="pto-panel"><div class="pto-plan-label">${num}</div><h2>${esc(t)}</h2><dl><dt>Что нужно</dt><dd>${esc(input)}</dd><dt>Проверяемый результат</dt><dd>${esc(result)}</dd><dt>Условие перехода</dt><dd>${esc(gate)}</dd></dl></section>`).join('')}</div>
  <div class="pto-q-section"><div class="pto-heading" style="margin-bottom:12px"><div><div class="pto-eyebrow">ПОДГОТОВКА ТЗ НА ВСТРЕЧЕ</div><h2>Уточняющие вопросы для ООО «ПРАНА»</h2></div><span class="pto-pill blue" id="pto-q-status">${state.qSync==='saved'?'Ответы сохранены на сервере':'Введите ответы — сохраняются автоматически'}</span></div>
  ${pilotQuestions.map(sec=>`<section class="pto-panel" style="margin-bottom:12px"><div class="pto-sticky-label">${esc(sec.group)}</div>${sec.items.map(([qid,qtext])=>`<div class="pto-q-card"><label for="pto-q-${qid}">${esc(qtext)}</label><textarea id="pto-q-${qid}" data-q-answer="${qid}" placeholder="Зафиксируйте ответ заказчика…">${esc(state.answers[qid]||'')}</textarea></div>`).join('')}</section>`).join('')}</div>`;
}

function modal(title,body){root.querySelector('#pto-modal').innerHTML=`<div class="pto-modal-backdrop"><section class="pto-modal-dialog" role="dialog" aria-modal="true" aria-labelledby="pto-modal-title"><div class="pto-panel-head"><h2 id="pto-modal-title">${esc(title)}</h2><button type="button" class="pto-button cursor-interaction" data-action="close-modal" aria-label="Закрыть окно">×</button></div>${body}</section></div>`;root.querySelector('#pto-modal').hidden=false;root.querySelector('[data-action="close-modal"]').focus();}
function preview(c){modal('Реквизиты документа из архива',`${pill('Данные из архива 18/9/1','blue')}<dl><dt>Название</dt><dd>${esc(c.name)}</dd><dt>Номер</dt><dd>${esc(c.number)}</dd><dt>Срок / дата</dt><dd>${c.to?fmt(c.from)+' — '+fmt(c.to):fmt(c.from)}</dd><dt>Путь в архиве</dt><dd>${esc(c.file)}</dd></dl><div class="pto-callout">На вкладке «Карта процесса» к карточкам этапа 4 уже прикреплены реальные PDF-образцы (ВОР в.д./н.д., Акты верификации №1–3, Акт ВИК), которые открываются прямо в браузере.</div>`);}
function draftPreview(){modal('Черновик листа ИСХОДНИК · 18/9/1',`${pill('Сводка полей для Excel','blue')}<div class="pto-preview-sheet"><h3>Объект: 18/9/1_25050350-ГСН · г. Маркс, ул. Дорожная, з/у 8</h3><p>Утверждение проекта: №2666 от ${fmt(state.sourceDate)} · Заказчик: ПАО «Газпром газораспределение Саратовская область»</p>${docs.map(d=>`<p>${esc(d.title)}<br><strong>${esc(d.candidates[state.pick[d.id]||0]?.number||'Не выбран')}</strong>${d.passports?.[state.passportPick[d.id]||0]?' · '+esc(d.passports[state.passportPick[d.id]||0].number):''}</p>`).join('')}</div><div class="pto-small">В Очереди 1 эти поля автоматически записываются в копию реального Excel (лист ИСХОДНИК) и в Word-шаблоны Актов верификации №1–3.</div>`);}

root.addEventListener('click',e=>{
  const target=e.target.closest('button');if(!target)return;
  if(target.dataset.page){state.page=target.dataset.page;render();return;}
  if(target.dataset.tab){state.tab=target.dataset.tab;render();return;}
  if(target.dataset.doc){state.selected=target.dataset.doc;render();return;}
  if(target.dataset.openDoc){state.selected=target.dataset.openDoc;state.tab='certs';render();return;}
  if(target.dataset.archiveFilter){state.archiveFilter=target.dataset.archiveFilter;render();return;}
  if(target.dataset.preview!==undefined){const d=getDoc();preview(d.candidates[Number(target.dataset.preview)]);return;}
  if(target.dataset.archiveItem!==undefined){
    const allItems=[...docs.flatMap(d=>d.candidates.map(c=>({kind:'cert',cat:d.title,...c}))),...archiveExtras];
    const filtered=state.archiveFilter==='all'?allItems:allItems.filter(x=>x.kind===state.archiveFilter);
    const item=filtered[Number(target.dataset.archiveItem)];
    if(item)preview(item);
    return;
  }
  if(target.dataset.extra){
    const id=target.dataset.extra;
    const titles={permit:'Разрешение на вскрышные работы',verifActs:'Акты верификации №1–3 ГРПШ (Word)',vikAndDwg:'Акт ВИК и исполнительные DWG-схемы'};
    const texts={
      permit:'Разрешение по объекту г. Маркс, ул. Дорожная, з/у 8. В рабочем контуре подтягивается из папки объекта.',
      verifActs:'Три документа Word по СТО Газпром газораспределение 2.19-2020 (№1, №2, №3 ГРПШ). Реквизиты объекта и комиссии совпадают с ИСХОДНИК.',
      vikAndDwg:'Акт ВИК 18-9-1.doc, 18_9_1 Исполнительная схема.dwg и 18_9_1 Схема сварки.dwg — прикладываются в итоговый PDF-комплект.'
    };
    modal(titles[id]||'Проверка позиции',`<div class="pto-preview-sheet"><p>${esc(texts[id]||'')}</p></div><div class="pto-actions">${button('Подтвердить комплектность','confirm-extra-'+id,'primary')}</div>`);
    return;
  }
  const action=target.dataset.action;
  if(!action)return;
  if(action==='close-modal'){root.querySelector('#pto-modal').hidden=true;return;}
  if(action==='open-task'){state.page='task';render();return;}
  if(action==='project-waiting'){modal('Садовая, 12',`<p class="pto-small">Ожидается версия проекта после СМР и дата повторного согласования для постановки задачи ПТО в Битрикс24.</p>`);return;}
  if(action==='project-signing'){modal('Лесная, 4',`<p class="pto-small">Задача ПТО в Битрикс24 завершена, 2 экземпляра ИТД переданы на подпись в филиал №8.</p>`);return;}
  if(action==='go-certs'||action==='go-pack'){state.tab=action==='go-certs'?'certs':'pack';render();return;}
  if(action==='confirm-source'){state.sourceConfirmed=true;render();notify('Исходные данные v4 после СМР подтверждены.');return;}
  if(action==='confirm-cert'){const d=getDoc();if(!state.review[d.id])return;d.status='confirmed';invalidate();render();notify('Пара документов подтверждена и добавлена в состав ИТД.');return;}
  if(action==='add-demo'){const d=getDoc();d.candidates=[{number:'Паспорт ГРПШ б/н от 13.01.2026',name:'ГРПШ-РДНК-400М-1/1… (зав. №051351, ООО «Эльтон»)',from:'2026-01-13',to:'',file:'Документы поставки / ГРПШ / Паспорт_051351_13.01.2026.pdf',note:'Регуляторы давления РДНК-400М зав. №05280; 05281. Реквизиты переносятся в СПГРПШ и Акт верификации №3.'}];d.status='review';state.pick[d.id]=0;render();notify('Паспорт ГРПШ №051351 приложен. Подтвердите его применимость.');return;}
  if(action==='request-missing'){modal('Черновик запроса по ГРПШ',`<div class="pto-preview-sheet"><h3>Запрос по объекту 18/9/1 (г. Маркс, ул. Дорожная, з/у 8)</h3><p>Для заполнения строительного паспорта ГРПШ и Акта верификации №3 нужен скан паспорта ГРПШ-РДНК-400М (зав. №051351, ООО «Эльтон») и паспортов регуляторов №05280, №05281.</p></div>`);return;}
  if(action.startsWith('confirm-extra-')){const id=action.replace('confirm-extra-','');state.extras[id]=true;invalidate();root.querySelector('#pto-modal').hidden=true;render();notify('Позиция комплекта подтверждена.');return;}
  if(action==='build-excel'){if(!isReady())return;if(state.excelReady){draftPreview();return;}state.excelReady=true;state.tab='release';render();notify('Подготовлена сводка черновика ИСХОДНИК (18/9/1).');return;}
  if(action==='build-pdf'){if(!state.excelReady)return;state.pdfReady=true;render();modal('Предпросмотр пакета 1-го блока + Акты верификации',`${pill('Макет выгрузки 18/9/1','blue')}<div class="pto-preview-sheet"><h3>18/9/1_25050350-ГСН · г. Маркс, ул. Дорожная, з/у 8</h3><p>Подтверждено ${packCount()} из ${totalPackItems()} позиций · 5 контуров (ВД/НД/ГРПШ) · 11 переходов ГНБ</p>${docs.map(d=>`<p>• ${esc(d.title)} — <strong>${esc(d.candidates[state.pick[d.id]||0]?.number||'')}</strong></p>`).join('')}<p>• Word: Акты верификации №1, №2, №3 ГРПШ + Акт ВИК 18-9-1</p><p>• DWG→PDF: Исполнительная схема + Схема сварки</p></div>`);return;}
  if(action==='handoff'){if(!state.fullItdChecked||!state.excelReady)return;state.handed=true;render();notify('Отмечено завершение задачи ПТО и передача комплекта на подпись.');return;}
});

root.addEventListener('change',e=>{
  const t=e.target;
  if(t.dataset.field){state[t.dataset.field]=t.value;state.sourceConfirmed=false;state.materialCheck=false;docs.forEach(d=>{if(d.status==='confirmed')d.status='review';});state.review={};invalidate();render();notify('Даты изменены — подтверждения сняты для перепроверки.');return;}
  if(t.dataset.check){state[t.dataset.check]=t.checked;render();return;}
  if(t.dataset.review){state.review[t.dataset.review]=t.checked;render();return;}
  if(t.dataset.candidate!==undefined){const d=getDoc();const next=Number(t.dataset.candidate);if(state.pick[d.id]!==next){state.pick[d.id]=next;state.review[d.id]=false;if(d.status==='confirmed')d.status='review';invalidate();}render();return;}
  if(t.dataset.passport!==undefined){const d=getDoc();state.passportPick[d.id]=Number(t.dataset.passport);invalidate();render();return;}
});

root.addEventListener('input',e=>{
  const qa=e.target.closest('[data-q-answer]');
  if(qa){
    state.answers[qa.dataset.qAnswer]=qa.value;
    saveQuestionnaire();
  }
});

root.addEventListener('keydown',e=>{if(e.key==='Escape')root.querySelector('#pto-modal').hidden=true;});
root.ptoNavigate=(page,tab)=>{if(page)state.page=page;if(tab)state.tab=tab;render();};
root.ptoSnapshot=()=>({page:state.page,tab:state.tab,selected:state.selected,project:'18/9/1_25050350-ГСН',sourceDate:state.sourceDate,permissionDate:state.permissionDate,purchaseDate:state.purchaseDate,sourceConfirmed:state.sourceConfirmed,documentStates:docs.map(d=>({id:d.id,title:d.title,status:d.status}))});
loadQuestionnaire();
render();
})();
