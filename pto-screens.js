(()=>{
const root=document.getElementById('pto-prototype');
const main=root.querySelector('#pto-main');

const defaultDocs=[
  {
    id:'pipe_pe_63',
    materialType:'pipe_pe',
    diameter:'63',
    title:'Труба ПЭ100 SDR11 · Ø63 × 5,8',
    desc:'Подземка ВД (248,2 м: ННБ 213,8 м + откр. 34,4 м) и НД (7,9 м)',
    status:'suggested',
    candidates:[
      {number:'ЮАЧ1.RU.1406.Н.00397',name:'ГАЗСЕРТ серт 397, Полипластик.pdf',from:'2025-03-14',to:'2027-07-16',file:'1. Трубы ПЭ/ГАЗСЕРТ серт 397, Полипластик.pdf',validity:'valid',note:'Действует на дату поставки (22.04.2026).'}
    ],
    passports:[
      {number:'Д63 паспорт 22.04.2026',date:'2026-04-22',file:'1. Трубы ПЭ/2026/Д63 паспорт 22.04.2026.pdf',isBeforePurchase:true},
      {number:'Д63 паспорт 10.03.2026',date:'2026-03-10',file:'1. Трубы ПЭ/2026/Д63 паспорт 10.03.2026.pdf',isBeforePurchase:true},
      {number:'Д63 паспорт 23.04.2026',date:'2026-04-23',file:'1. Трубы ПЭ/2026/Д63 паспорт 23.04.2026.pdf',isBeforePurchase:false}
    ]
  },
  {
    id:'pipe_pe_160',
    materialType:'pipe_pe',
    diameter:'160',
    title:'Труба ПЭ100 SDR11 · Ø160 × 14,6',
    desc:'Подземка НД (255,3 м: ННБ 217,3 м + откр. 38,0 м)',
    status:'confirmed',
    candidates:[
      {number:'ЮАЧ1.RU.1406.Н.00397',name:'ГАЗСЕРТ серт 397, Полипластик.pdf',from:'2025-03-14',to:'2027-07-16',file:'1. Трубы ПЭ/ГАЗСЕРТ серт 397, Полипластик.pdf',validity:'valid',note:'Подтверждено в эталонном ИСХОДНИК (строка 370).'}
    ],
    passports:[
      {number:'Д160 паспорт 07.2025',date:'2025-07-15',file:'1. Трубы ПЭ/2025/Д160 паспорт 07.2025.pdf',isBeforePurchase:true}
    ]
  },
  {
    id:'elbow_pe_160',
    materialType:'elbow_pe',
    diameter:'160',
    title:'Отвод 90° эл./св. ПЭ100 · Ø160',
    desc:'Подземка НД · 4 шт. (ГОСТ Р 58121.3-2018)',
    status:'review',
    candidates:[
      {number:'ЮАЧ1.RU.1406.Н.00466',name:'ГАЗСЕРТ 466, Elofit, с 29.12.2025 по 28.12.2028.pdf',from:'2025-12-29',to:'2028-12-28',file:'9. Фитинги ПЭ эл.св/ГАЗСЕРТ 466, Elofit, с 29.12.2025 по 28.12.2028.pdf',validity:'valid',note:'Действует на дату поставки 2026 года.'},
      {number:'ЮАЧ1.RU.1406.H.00211',name:'ГАЗСЕРТ 211, Elofit, c 30.12.2022 по 29.12.2025.pdf',from:'2022-12-30',to:'2025-12-29',file:'9. Фитинги ПЭ эл.св/ГАЗСЕРТ 211, Elofit, c 30.12.2022 по 29.12.2025.pdf',validity:'expired',note:'Внимание: срок истёк 29.12.2025 до даты поставки!'}
    ],
    passports:[
      {number:'Д160, Отвод, Elofit, 2025',date:'2025-06-20',file:'9. Фитинги ПЭ эл.св/Отвод/Elofit/Д160, Отвод, Elofit.pdf',isBeforePurchase:true}
    ]
  },
  {
    id:'pipe_steel_57',
    materialType:'pipe_steel',
    diameter:'57',
    title:'Труба стальная ГОСТ 10704-91 · Ø57×3,5 / Ø159×4,5',
    desc:'Надземка ВД (1,4 м) и НД (2,9 м)',
    status:'confirmed',
    candidates:[
      {number:'ЮАЧ1.RU.1406.Н.00457',name:'ЮАЧ1.RU.1406.Н.00457 (сталь ГОСТ 10704-91).pdf',from:'2025-11-25',to:'2028-11-24',file:'2. Трубы стальные/ЮАЧ1.RU.1406.Н.00457.pdf',validity:'valid',note:'Действует на дату поставки.'}
    ],
    passports:[
      {number:'Паспорт сталь Д57/Д159 18.02.2026',date:'2026-02-18',file:'2. Трубы стальные/2026/Паспорт_партии_18.02.2026.pdf',isBeforePurchase:true}
    ]
  },
  {
    id:'cable_puvng',
    materialType:'cable',
    diameter:'',
    title:'Кабель ПуВнг(А)-LS 1×4 450/750В',
    desc:'Провод-спутник: ВД 251,9 м + НД 267,6 м',
    status:'suggested',
    candidates:[
      {number:'ЕАЭС RU C-RU.АЯ04.B.00656/22',name:'ЕАЭС RU C-RU.АЯ04.B.00656/22 (Кабель ПуВнг(А)-LS).pdf',from:'2022-06-07',to:'2027-06-06',file:'5. Кабель и лента/ЕАЭС_00656_22.pdf',validity:'valid',note:'Действует на дату поставки.'}
    ],
    passports:[]
  },
  {
    id:'grpsh_main',
    materialType:'grpsh',
    diameter:'',
    title:'ГРПШ-РДНК-400М-1/1… (зав. №051351)',
    desc:'ООО «Эльтон» · регуляторы РДНК-400М №05280; 05281',
    status:'review',
    candidates:[],
    passports:[
      {number:'Паспорт б/н от 13.01.2026 (зав. №051351)',date:'2026-01-13',file:'7. Оборудование ГРПШ/Паспорт_ГРПШ_051351_13.01.2026.pdf',isBeforePurchase:true}
    ]
  }
];

let docs=JSON.parse(JSON.stringify(defaultDocs));

const state={
  page:'logic',
  tab:'source',
  selected:docs[0].id,
  archiveFilter:'all',
  archiveQuery:'',
  archiveItems:[],
  archiveLoaded:false,
  vorResult:null,
  vorBusy:false,
  matchBusy:false,
  genBusy:'',
  uploadArchiveBusy:false,
  sourceConfirmed:true,
  objectName:'Подключение (технологическое присоединение) газоиспользующего оборудования к сети газораспределения в рамках догазификации жилого дома, расположенного по адресу: Саратовская область, Марксовский муниципальный район, городское поселение город Маркс, г. Маркс, ул. Дорожная, з/у 8 (64:44:070101:786) Заявитель: Кумаров Владимир Елимесович.',
  shortAddress:'Саратовская область, Марксовский муниципальный район, городское поселение город Маркс, г. Маркс, ул. Дорожная, з/у 8 (64:44:070101:786)',
  projectCode:'18/9/1_25050350-ГСН',
  approvalNum:'№ 2666',
  grpshModel:'ГРПШ-РДНК-400М-1/1-0-4-0-0-У1-0-1-DN50/DN50',
  grpshSerial:'051351',
  sourceDate:'2026-03-30',
  permissionDate:'2026-03-10',
  purchaseDate:'2026-04-22',
  actDate:'2026-07-03',
  materialCheck:true,
  excelReady:false,
  pdfReady:false,
  fullItdChecked:false,
  handed:false,
  version:1,
  pick:{},
  passportPick:{},
  review:{},
  extras:{welder:true,gnbOrder:true,permit:false,nostroy:true,verifActs:true,vikAndDwg:false},
  tabConfig:{vdPod:true,vdNad:true,grpsh:true,ndPod:true,ndNad:true,journals:true,gnbCount:11},
  smetaItems:[],
  smetaFilter:'all',
  smetaBusy:false,
  b24Tasks:[],
  b24Busy:false,
  answers:{},
  qSync:'idle'
};

const vorInput=document.createElement('input');
vorInput.type='file';
vorInput.accept='.pdf,application/pdf';
vorInput.hidden=true;
root.appendChild(vorInput);

const archUploadInput=document.createElement('input');
archUploadInput.type='file';
archUploadInput.accept='.pdf,.jpg,.jpeg,.png';
archUploadInput.multiple=true;
archUploadInput.hidden=true;
root.appendChild(archUploadInput);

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

const statusMap={confirmed:['Подтверждено','green'],suggested:['Подобран','blue'],review:['На проверке','amber'],missing:['Не найдено','red']};
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=s=>s?s.split('-').reverse().join('.'):'Не указана';
const pill=(t,c='')=>`<span class="pto-pill ${c}">${t}</span>`;
const button=(text,action,extra='',disabled=false)=>`<button type="button" class="pto-button cursor-interaction ${extra}" data-action="${action}" ${disabled?'disabled':''}>${text}</button>`;
const getDoc=()=>docs.find(d=>d.id===state.selected)||docs[0];
const certCount=()=>docs.filter(d=>d.status==='confirmed').length;
const totalPackItems=()=>docs.length+Object.keys(state.extras).length;
const packCount=()=>certCount()+Object.values(state.extras).filter(Boolean).length;

function notify(message){const el=root.querySelector('.pto-notice');el.textContent=message;el.hidden=false;}
function invalidate(){state.excelReady=false;state.pdfReady=false;state.fullItdChecked=false;state.handed=false;}

function estimateVisibleTabs(){
  const tc=state.tabConfig;
  let hidden=0;
  const gnb=Math.max(0,Math.min(11,Number(tc.gnbCount)||0));
  for(let i=1;i<=11;i++){
    if(i>gnb||(i<=6&&!tc.vdPod)||(i>=7&&!tc.ndPod))hidden+=7;
  }
  if(!tc.vdPod)hidden+=13;
  if(!tc.vdNad)hidden+=3;
  if(!tc.grpsh)hidden+=6;
  if(!tc.ndPod)hidden+=10;
  if(!tc.ndNad)hidden+=3;
  if(!tc.journals)hidden+=9;
  return {total:125,hidden,visible:125-hidden};
}

function buildGenerationPayload(){
  const selectedLines=[];
  const vdLines=[];
  const ndLines=[];
  const steelLines=[];
  for(const d of docs){
    const c=d.candidates?.[state.pick[d.id]||0];
    const p=d.passports?.[state.passportPick[d.id]||0];
    if(!c&&!p)continue;
    let piece=d.title+' - ';
    if(c)piece+=`сертификат соответствия ${c.number}`+(c.from&&c.to?` с ${fmt(c.from)} по ${fmt(c.to)}`:'');
    if(p)piece+=(c?', ':'')+`паспорт партии ${p.number}`;
    selectedLines.push(piece);
    if(d.materialType==='pipe_steel')steelLines.push(piece);
    else if((d.diameter==='160'||d.id.includes('160')||d.desc?.includes('НД'))&&d.materialType!=='grpsh')ndLines.push(piece);
    else if(d.materialType!=='grpsh')vdLines.push(piece);
  }
  const grp=docs.find(d=>d.materialType==='grpsh');
  const grpP=grp?.passports?.[state.passportPick[grp.id]||0];
  return {
    objectName:state.objectName,
    shortAddress:state.shortAddress,
    projectCode:state.projectCode,
    approvalText:`Филиал «ПАО Газпром газораспределение Саратовская область» в г. Марксе ${state.approvalNum} от ${fmt(state.sourceDate)}`,
    sourceDate:state.sourceDate,
    permissionDate:state.permissionDate,
    purchaseDate:state.purchaseDate,
    actDate:state.actDate,
    grpshModel:state.grpshModel,
    grpshSerial:state.grpshSerial,
    grpshPassport:`${state.grpshModel} (заводской номер ${state.grpshSerial}) - ${grpP?grpP.number:'паспорт б/н от 13.01.2026'}.`,
    certsVd:(vdLines.length?vdLines:selectedLines).join('. ')+'.',
    certsNd:(ndLines.length?ndLines:selectedLines).join('. ')+'.',
    certsSteel:steelLines.length?steelLines.join('. ')+'.':'',
    certsSummary:selectedLines.join('. ')+'.',
    tabConfig:{...state.tabConfig}
  };
}

async function loadArchiveFromServer(){
  try{
    const res=await fetch('/api/pilot/archive',{cache:'no-store'});
    if(!res.ok)return;
    const data=await res.json();
    if(Array.isArray(data.items)){
      state.archiveItems=data.items;
      state.archiveLoaded=true;
      if(state.page==='archive'||state.page==='task')render();
    }
  }catch{}
}

async function runVorParse(fileOrSample){
  state.vorBusy=true;
  render();
  try{
    let res;
    if(typeof fileOrSample==='string'){
      res=await fetch('/api/pilot/parse-vor',{
        method:'POST',
        headers:{'Content-Type':'application/json'},
        body:JSON.stringify({sample:fileOrSample})
      });
    }else{
      res=await fetch('/api/pilot/parse-vor',{
        method:'POST',
        headers:{'Content-Type':'application/pdf','X-File-Name':encodeURIComponent(fileOrSample.name)},
        body:fileOrSample
      });
    }
    const data=await res.json();
    if(!res.ok||!data.ok)throw new Error(data.error||'Ошибка разбора PDF');
    state.vorResult=data;
    if(data.meta?.code)state.projectCode=data.meta.code;
    if(typeof data.meta?.gnbCount==='number'&&data.meta.gnbCount>=0&&data.meta.gnbCount<=11){
      state.tabConfig.gnbCount=data.meta.gnbCount;
    }
    if(Array.isArray(data.materials)&&data.materials.length){
      docs=data.materials.map(m=>({
        id:m.id,
        materialType:m.materialType,
        diameter:m.diameter||'',
        title:m.title,
        desc:m.desc||'',
        status:'review',
        candidates:[],
        passports:[]
      }));
      state.selected=docs[0].id;
      state.pick={};
      state.passportPick={};
      state.review={};
      notify(`Разобран ВОР (${data.rowCount} строк, ГНБ: ${data.meta?.gnbCount||0}, материалов: ${docs.length}). Запускаю автоподбор по архиву…`);
      state.vorBusy=false;
      await runLiveMatch(true);
      return;
    }
    notify(`ВОР разобран (${data.rowCount} строк).`);
  }catch(err){
    notify('Ошибка разбора ВОР: '+err.message);
  }finally{
    state.vorBusy=false;
    render();
  }
}

async function runLiveMatch(silent=false){
  state.matchBusy=true;
  render();
  try{
    const res=await fetch('/api/pilot/match',{
      method:'POST',
      headers:{'Content-Type':'application/json'},
      body:JSON.stringify({
        materials:docs.map(d=>({id:d.id,title:d.title,desc:d.desc,materialType:d.materialType||'other',diameter:d.diameter||''})),
        permissionDate:state.permissionDate,
        purchaseDate:state.purchaseDate,
        sourceDate:state.sourceDate
      })
    });
    const data=await res.json();
    if(!res.ok||!data.ok)throw new Error(data.error||'Ошибка подбора');
    docs=data.results.map(r=>({
      id:r.id,
      materialType:r.materialType,
      diameter:r.diameter,
      title:r.title,
      desc:r.desc,
      status:r.status,
      candidates:r.candidates||[],
      passports:r.passports||[]
    }));
    state.pick={};
    state.passportPick={};
    docs.forEach(d=>{
      state.pick[d.id]=0;
      state.passportPick[d.id]=0;
    });
    if(!docs.some(d=>d.id===state.selected))state.selected=docs[0]?.id||'';
    if(!silent)notify(`Автоподбор выполнен по ${data.archiveTotal} файлам архива на дату поставки ${fmt(state.purchaseDate)}.`);
  }catch(err){
    notify('Ошибка автоподбора: '+err.message);
  }finally{
    state.matchBusy=false;
    render();
  }
}

async function downloadGeneratedFile(endpoint,fallbackName,busyKey){
  state.genBusy=busyKey;
  render();
  try{
    const res=await fetch(endpoint,{
      method:'POST',
      headers:{'Content-Type':'application/json'},
      body:JSON.stringify(buildGenerationPayload())
    });
    if(!res.ok){
      let msg='HTTP '+res.status;
      try{const j=await res.json();if(j.error)msg=j.error;}catch{}
      throw new Error(msg);
    }
    const blob=await res.blob();
    let filename=fallbackName;
    const disp=res.headers.get('content-disposition')||'';
    const mUtf=disp.match(/filename\*=UTF-8''([^;]+)/i);
    if(mUtf)filename=decodeURIComponent(mUtf[1]);
    const url=URL.createObjectURL(blob);
    const a=document.createElement('a');
    a.href=url;
    a.download=filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(()=>URL.revokeObjectURL(url),4000);
    if(busyKey==='excel')state.excelReady=true;
    else state.pdfReady=true;
    notify(`Файл «${filename}» сформирован и скачан (${Math.round(blob.size/1024)} КБ).`);
  }catch(err){
    notify('Не удалось сформировать файл: '+err.message);
  }finally{
    state.genBusy='';
    render();
  }
}

async function uploadArchiveFiles(files){
  const list=[...(files||[])];
  if(!list.length)return;
  state.uploadArchiveBusy=true;
  render();
  let added=0;
  for(const f of list){
    try{
      const res=await fetch('/api/pilot/archive/upload',{
        method:'POST',
        headers:{
          'Content-Type':f.type||'application/octet-stream',
          'X-File-Name':encodeURIComponent(f.name),
          'X-Category':encodeURIComponent('Загруженные')
        },
        body:f
      });
      if(res.ok)added++;
    }catch{}
  }
  state.uploadArchiveBusy=false;
  await loadArchiveFromServer();
  notify(added?`Добавлено в живой архив файлов: ${added}. Теперь они участвуют в автоподборе.`:'Не удалось загрузить файл в архив.');
}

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

async function loadBitrixTasks(){
  try{
    const res=await fetch('/api/integrations/bitrix24',{cache:'no-store'});
    if(!res.ok)return;
    const data=await res.json();
    if(Array.isArray(data.tasks)){
      state.b24Tasks=data.tasks;
      if(state.page==='plan')render();
    }
  }catch{}
}

async function sendTestBitrixWebhook(){
  state.b24Busy=true;
  render();
  try{
    const res=await fetch('/api/integrations/bitrix24',{
      method:'POST',
      headers:{'Content-Type':'application/json'},
      body:JSON.stringify({
        title:`Сборка ИТД · ${state.projectCode} · г. Маркс, ул. Дорожная, з/у 8`,
        objectCode:state.projectCode,
        approvalDate:state.sourceDate,
        folderPath:'Z:\\ПРОЕКТЫ - 2025 ГОД\\18. №350 ПРАНА...\\v4 после СМР',
        status:'new'
      })
    });
    const data=await res.json();
    if(!res.ok||!data.ok)throw new Error(data.error||'HTTP '+res.status);
    await loadBitrixTasks();
    notify(`Вебхук Битрикс24 принят: задача ${data.task.bitrixId} (${data.task.objectCode}).`);
  }catch(err){
    notify('Ошибка вебхука Битрикс24: '+err.message);
  }finally{
    state.b24Busy=false;
    render();
  }
}

async function loadSmetaFromVor(){
  state.smetaBusy=true;
  render();
  try{
    let rows=state.vorResult?.rows||[];
    if(!rows.length){
      const rVor=await fetch('/api/pilot/parse-vor',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({sample:'both'})});
      const dVor=await rVor.json();
      if(!rVor.ok||!dVor.ok)throw new Error(dVor.error||'Ошибка разбора ВОР');
      state.vorResult=dVor;
      rows=dVor.rows||[];
    }
    const res=await fetch('/api/pilot/smeta-preview',{
      method:'POST',
      headers:{'Content-Type':'application/json'},
      body:JSON.stringify({rows,projectCode:state.projectCode})
    });
    const data=await res.json();
    if(!res.ok||!data.ok)throw new Error(data.error||'Ошибка сметного маппинга');
    state.smetaItems=data.items||[];
    notify(`Подготовлено ${data.count} сметных позиций из ВОР (требуют решения сметчика: ${data.reviewCount}).`);
  }catch(err){
    notify('Ошибка подготовки данных для ГРАНД-Сметы: '+err.message);
  }finally{
    state.smetaBusy=false;
    render();
  }
}

async function exportSmetaXlsx(){
  if(!state.smetaItems.length){
    await loadSmetaFromVor();
    if(!state.smetaItems.length)return;
  }
  state.genBusy='smeta';
  render();
  try{
    const res=await fetch('/api/pilot/export-smeta',{
      method:'POST',
      headers:{'Content-Type':'application/json'},
      body:JSON.stringify({rows:state.vorResult?.rows||[],projectCode:state.projectCode})
    });
    if(!res.ok)throw new Error('HTTP '+res.status);
    const blob=await res.blob();
    const url=URL.createObjectURL(blob);
    const a=document.createElement('a');
    a.href=url;
    a.download=`${state.projectCode}_ГРАНД_Смета_ВОР.xlsx`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(()=>URL.revokeObjectURL(url),4000);
    notify(`Таблица для импорта в ГРАНД-Смету скачана (${Math.round(blob.size/1024)} КБ).`);
  }catch(err){
    notify('Не удалось выгрузить .xlsx для ГРАНД-Сметы: '+err.message);
  }finally{
    state.genBusy='';
    render();
  }
}

function render(){
  root.querySelectorAll('[data-page]').forEach(b=>{b.classList.toggle('is-active',b.dataset.page===state.page);b.setAttribute('aria-current',b.dataset.page===state.page?'page':'false');});
  root.querySelector('#pto-breadcrumb').textContent=state.page==='task'?`Объекты / ${state.projectCode} (Очереди 1–2)`:{projects:'ООО «ПРАНА» / Объекты',archive:`Сетевой архив / ${state.archiveItems.length||'88'} файлов`,smeta:`Очередь 4 · ГРАНД-Смета (${state.projectCode})`,plan:'ООО «ПРАНА» / Очереди 0–5 и Локальный контур',logic:'ООО «ПРАНА» / Карта процесса',reviews:'ООО «ПРАНА» / Обсуждение'}[state.page];
  main.innerHTML=state.page==='task'?task():state.page==='projects'?projects():state.page==='archive'?archive():state.page==='smeta'?smeta():state.page==='logic'?(root.ptoRenderLogic?root.ptoRenderLogic():''):state.page==='reviews'?(root.ptoRenderReviews?root.ptoRenderReviews():''):plan();
  root.dispatchEvent(new CustomEvent('pto:render',{detail:{page:state.page,tab:state.tab}}));
  if(typeof lucide!=='undefined')lucide.createIcons({attrs:{width:16,height:16}});
}

function task(){
  return `<div class="pto-heading"><div><div class="pto-eyebrow">MVP ОЧЕРЕДИ 1 · ${esc(state.projectCode)} · ООО «ПРАНА»</div><h1>г. Маркс, ул. Дорожная, з/у 8</h1><p class="pto-subtitle">Реальный парсер ВОР (PDF) · живой архив (${state.archiveItems.length||88} файлов) · генерация настоящих Excel (125 вкл.) и Word (.docx)</p></div>${pill(state.handed?'Передано на подпись':state.excelReady?'Excel/Word сформированы':'Рабочий MVP Очереди 1','green')}</div>
  <div class="pto-context"><span>Шифр <strong>${esc(state.projectCode)}</strong></span><span>Утверждён <strong>${esc(state.approvalNum)} от ${fmt(state.sourceDate)}</strong></span><span>Заказчик <strong>ПАО «Газпром газораспределение СО»</strong></span><span>ГРПШ зав. № <strong>${esc(state.grpshSerial)}</strong></span></div>
  <div class="pto-tabs" role="tablist" aria-label="Этапы сборки">${[['source','1. ВОР и реквизиты'],['certs','2. Подбор по архиву'],['pack','3. Комплект ИТД'],['release','4. Генерация Excel/Word']].map(([id,t],i)=>`<button type="button" id="pto-tab-${id}" class="pto-tab cursor-interaction" role="tab" aria-controls="pto-task-panel" aria-selected="${state.tab===id}" data-tab="${id}"><span class="pto-step-n">${i+1}</span>${t}</button>`).join('')}</div>
  <section id="pto-task-panel" role="tabpanel" aria-labelledby="pto-tab-${state.tab}">${state.tab==='source'?sources():state.tab==='certs'?certificates():state.tab==='pack'?pack():release()}</section>`;
}

function sources(){
  const vr=state.vorResult;
  return `<div class="pto-split"><section class="pto-panel"><div class="pto-panel-head"><h2>Разбор ВОР (PDF)</h2>${pill(vr?`Разобрано: ${vr.rowCount} строк`:'Готов к разбору PDF',vr?'green':'blue')}</div><div class="pto-panel-body">
  <div class="pto-actions" style="margin-top:0">${button(state.vorBusy?'Разбираем PDF…':'Разобрать эталон ВОР в.д. + н.д. (18/9/1)','parse-vor-sample','primary',state.vorBusy)}${button('Загрузить свой ВОР (.pdf)','upload-vor-pdf','',state.vorBusy)}</div>
  ${vr?`<div class="pto-callout green">Файлы: <strong>${esc((vr.meta?.files||[vr.meta?.fileName]).join(', '))}</strong> · Строк таблицы: <strong>${vr.rowCount}</strong> · Установок ГНБ: <strong>${vr.meta?.gnbCount||0}</strong> · Выделено материалов для сертификации: <strong>${vr.materials?.length||0}</strong></div>
  <div class="pto-vor-table-wrap"><table class="pto-vor-table"><thead><tr><th>Материал / позиция из ВОР</th><th>Контур и объём</th></tr></thead><tbody>${(vr.materials||[]).map(m=>`<tr><td><strong>${esc(m.title)}</strong></td><td>${esc(m.desc)}</td></tr>`).join('')}</tbody></table></div>`:`<div class="pto-callout">Нажмите <strong>«Разобрать эталон ВОР в.д. + н.д.»</strong> или загрузите любой PDF-файл ведомости объёмов работ — сервер извлечёт шифр, число ГНБ, материалы, диаметры и длины (ННБ / откр. способ) и сразу запустит подбор сертификатов.</div>`}
  <div class="pto-contours">${['Подземка ВД · 248,2 м','Надземка ВД · 1,4 м','ГРПШ РДНК-400М','Подземка НД · 263,2 м','Надземка НД · 2,9 м','11 ГНБ (6 ВД + 5 НД)'].map(x=>pill(x,'blue')).join('')}</div>
  <div class="pto-folder">Z:\\ПРОЕКТЫ - 2025 ГОД\\18. №350 ПРАНА_СМПС_СНТ_ДГ_Лев бер_86,1\\08_РД в работе\\18_9_1_...\\v4 после СМР</div></div></section>
  <section class="pto-panel"><div class="pto-panel-head"><h2>Реквизиты (уходят в Excel и Word)</h2>${pill('Редактируемые','blue')}</div><div class="pto-panel-body">
  <div class="pto-form-grid">
  <label class="pto-field">Шифр проекта<input type="text" data-text-field="projectCode" value="${esc(state.projectCode)}"></label>
  <label class="pto-field">Номер утверждения<input type="text" data-text-field="approvalNum" value="${esc(state.approvalNum)}"></label>
  <label class="pto-field">Повторное согласование<input type="date" data-field="sourceDate" value="${state.sourceDate}"></label>
  <label class="pto-field">Разрешение на стр-во<input type="date" data-field="permissionDate" value="${state.permissionDate}"></label>
  <label class="pto-field">Дата поставки / закупки<input type="date" data-field="purchaseDate" value="${state.purchaseDate}"></label>
  <label class="pto-field">Дата Актов верификации<input type="date" data-text-field="actDate" value="${state.actDate}"></label>
  <label class="pto-field">Модель ГРПШ<input type="text" data-text-field="grpshModel" value="${esc(state.grpshModel)}"></label>
  <label class="pto-field">Зав. № ГРПШ<input type="text" data-text-field="grpshSerial" value="${esc(state.grpshSerial)}"></label>
  </div>
  <label class="pto-field" style="margin-top:12px">Полное наименование объекта и заявитель (ячейка D2 ИСХОДНИК и шапка Актов)<textarea class="pto-textarea" data-text-field="objectName">${esc(state.objectName)}</textarea></label>
  <div class="pto-callout">Изменение этих полей сразу отражается в скачиваемом файле <strong>Excel (лист ИСХОДНИК)</strong> и в <strong>Актах верификации №1–3 (.docx)</strong>.</div></div></section></div>
  <div class="pto-bottom"><span class="pto-small">Изменение дат автоматически перепроверяет сроки сертификатов</span>${button('К живому подбору сертификатов →','go-certs','primary')}</div>`;
}

function certificates(){
  const counts={confirmed:0,suggested:0,review:0,missing:0};
  docs.forEach(d=>counts[d.status]=(counts[d.status]||0)+1);
  return `<div class="pto-kpis">${[['Позиций',docs.length],['Подтверждено',counts.confirmed],['Требуют проверки',(counts.review||0)+(counts.suggested||0)],['Не найдено',counts.missing||0]].map(([t,n])=>`<div class="pto-kpi"><strong>${n}</strong><span>${t}</span></div>`).join('')}</div>
  <div class="pto-actions" style="margin:0 0 14px">${button(state.matchBusy?'Подбираем по архиву…':`Подобрать по архиву (${state.archiveItems.length||88} файлов) на ${fmt(state.purchaseDate)}`,'run-live-match','primary',state.matchBusy)}${button('Подтвердить все действующие','confirm-all-valid')}</div>
  <div class="pto-split"><section class="pto-panel"><div class="pto-panel-head"><h2>Материалы объекта (${docs.length})</h2><span class="pto-small">Нажмите для выбора пары</span></div><div class="pto-list">${docs.map(d=>`<button type="button" class="pto-material cursor-interaction ${d.id===state.selected?'is-selected':''}" data-doc="${d.id}" aria-pressed="${d.id===state.selected}"><span><strong>${esc(d.title)}</strong><small>${esc(d.desc)}</small></span>${pill(...(statusMap[d.status]||statusMap.review))}</button>`).join('')}</div></section>${inspector()}</div>
  <div class="pto-bottom"><span class="pto-small">Подтверждено: ${certCount()} из ${docs.length}</span>${button('К составу и генерации Excel/Word →','go-release','primary')}</div>`;
}

function inspector(){
  const d=getDoc();
  if(!d)return '';
  const pick=state.pick[d.id]||0;
  const pPick=state.passportPick[d.id]||0;
  return `<section class="pto-panel pto-inspector"><div class="pto-panel-head"><div><div class="pto-eyebrow">АВТОПОДБОР ПО АРХИВУ · ПАРА ДОКУМЕНТОВ</div><h2>${esc(d.title)}</h2></div></div><div class="pto-panel-body"><div class="pto-date-grid"><div><span>Разрешение</span>${fmt(state.permissionDate)}</div><div><span>Дата поставки</span>${fmt(state.purchaseDate)}</div></div>
  <div class="pto-pair-box"><div class="pto-pair-label">1. Сертификат соответствия (найдено: ${d.candidates?.length||0})</div>
  ${d.candidates?.length?d.candidates.map((c,i)=>`<div class="pto-candidate ${pick===i?'picked':''}"><label class="pto-candidate-head"><input type="radio" name="pto-candidate" value="${i}" data-candidate="${i}" ${pick===i?'checked':''}><span>${esc(c.number)} ${c.validity==='expired'?pill('Истёк!','red'):c.validity==='valid'?pill('Действует','green'):''}</span></label><div class="pto-small">${c.from||c.to?fmt(c.from)+' — '+fmt(c.to):'Срок не указан'} · ${esc(c.file)}</div><div class="pto-small">${esc(c.note||'')}</div>${c.url?`<a class="pto-button ghost" href="${esc(c.url)}" target="_blank" rel="noopener">Открыть файл ↗</a>`:''}</div>`).join(''):`<div class="pto-small">Для этой позиции используется индивидуальный паспорт изделия или сертификат не найден в архиве.</div>`}</div>
  <div class="pto-pair-box"><div class="pto-pair-label">2. Паспорт конкретной партии (найдено: ${d.passports?.length||0})</div>
  ${d.passports?.length?d.passports.map((p,i)=>`<label class="pto-check" style="margin-top:6px"><input type="radio" name="pto-passport" value="${i}" data-passport="${i}" ${pPick===i?'checked':''}><span><strong>${esc(p.number)}</strong> ${p.isBeforePurchase?pill('≤ поставки','green'):pill('позже поставки','amber')}<br><span class="pto-small">${p.date?fmt(p.date)+' · ':''}${esc(p.file)}</span></span></label>`).join(''):`<div class="pto-small">Отдельный паспорт партии не требуется или не загружен в архив.</div>`}</div>
  ${d.status==='confirmed'?'<div class="pto-callout green">Подтверждено инженером ПТО — реквизиты попадут в ИСХОДНИК и Акты верификации.</div>':`<label class="pto-check"><input type="checkbox" data-review="${d.id}" ${state.review[d.id]?'checked':''}>Сверил ГОСТ, диаметр, срок сертификата и дату партии</label><div class="pto-actions">${button('Подтвердить выбор','confirm-cert','primary',!state.review[d.id])}</div>`}
  </div></section>`;
}

function pack(){
  const orgRows=[
    ['welder','Аттестация сварщика (НАКС)','ИП Шевченко В.В. · Горбунов С.В.'],
    ['gnbOrder','Приказ оператора комплекса ГНБ','ИП Беспалов М.Н. · приказ №1/2/П от 12.01.2026 (11 переходов)'],
    ['permit','Разрешение на вскрышные работы','Муниципальный документ по объекту'],
    ['nostroy','Приказы НОСТРОЙ / НОПРИЗ','Игнатьев А.В. (С-64-318961), Девяткин Д.А. (П-140184)'],
    ['verifActs','Акты верификации №1, №2, №3 ГРПШ (Word)','Генерируются автоматически на шаге 4 из тех же реквизитов'],
    ['vikAndDwg','Акт ВИК 18-9-1 + Исп. схема и Схема сварки','Приложения комплекта ИТД']
  ];
  return `<div class="pto-heading"><div><h2>Состав комплекта ИТД · ${esc(state.projectCode)}</h2><p class="pto-subtitle">Контроль комплектности перед генерацией Excel (ИСХОДНИК) и Word (Акты верификации №1–3)</p></div>${pill(`${packCount()} из ${totalPackItems()} подтверждено`,'blue')}</div><div class="pto-progress" role="progressbar" aria-valuenow="${packCount()}" aria-valuemin="0" aria-valuemax="${totalPackItems()}"><div style="width:${packCount()/totalPackItems()*100}%"></div></div>
  <section class="pto-panel" style="margin-top:16px">
  <div class="pto-sticky-label">МАТЕРИАЛЫ И ОБОРУДОВАНИЕ (${docs.length})</div>${docs.map(d=>{const c=d.candidates?.[state.pick[d.id]||0];const p=d.passports?.[state.passportPick[d.id]||0];return `<div class="pto-row"><div><div class="pto-row-title">${esc(d.title)}</div><div class="pto-row-desc">${c?esc(c.number):'—'}${p?' + '+esc(p.number):''}</div></div><div class="pto-row-actions">${pill(...(statusMap[d.status]||statusMap.review))}<button type="button" class="pto-button ghost cursor-interaction" data-open-doc="${d.id}">Выбрать</button></div></div>`;}).join('')}
  <div class="pto-sticky-label">ОРГДОКУМЕНТЫ И ВНЕШНИЕ АКТЫ</div>${orgRows.map(([id,t,sub])=>`<div class="pto-row"><div><div class="pto-row-title">${esc(t)}</div><div class="pto-row-desc">${esc(sub)}</div></div><div class="pto-row-actions">${pill(state.extras[id]?'Подтверждено':'На проверке',state.extras[id]?'green':'amber')}<button type="button" class="pto-button cursor-interaction" data-toggle-extra="${id}">${state.extras[id]?'Снять':'Подтвердить'}</button></div></div>`).join('')}</section>
  ${(()=>{const est=estimateVisibleTabs();const tc=state.tabConfig;return `<section class="pto-panel" style="margin-top:16px"><div class="pto-panel-head"><div><h2>Конструктор 125 вкладок Excel (Очередь 2 · без #REF!)</h2><div class="pto-small">Лишние вкладки безопасно скрываются в <code>workbook.xml</code> — формулы не ломаются</div></div>${pill(`К печати: ${est.visible} из ${est.total}`,'green')}</div><div class="pto-panel-body">
  <div class="pto-tab-ctor">${[['vdPod','Подземка ВД (СП + АОСР)'],['vdNad','Надземка ВД'],['grpsh','ГРПШ (СП + 5 актов)'],['ndPod','Подземка НД (СП + АОСР)'],['ndNad','Надземка НД'],['journals','Журналы ЖСв1–2 и ОЖР0–6']].map(([k,lbl])=>`<label class="pto-tab-toggle"><input type="checkbox" data-tab-cfg="${k}" ${tc[k]?'checked':''}><span>${lbl}</span></label>`).join('')}</div>
  <div class="pto-gnb-row"><strong>Переходов ГНБ (по 7 листов каждый): ${tc.gnbCount} из 11</strong><input type="range" min="0" max="11" value="${tc.gnbCount}" data-tab-gnb="1"><span>Скрыто лишних вкладок: <strong>${est.hidden}</strong></span></div>
  </div></section>`;})()}
  <div class="pto-bottom"><span class="pto-small">Настройка конструктора сразу применяется к скачиваемому .xlsx на шаге 4</span>${button('Перейти к генерации файлов →','go-release','primary')}</div>`;
}

function release(){
  const unconfirmed=docs.filter(d=>d.status!=='confirmed').length;
  const est=estimateVisibleTabs();
  return `${unconfirmed?`<div class="pto-callout amber" style="margin-bottom:14px">Осталось неподтверждённых позиций: ${unconfirmed}. Вы уже можете скачать черновики Excel и Word для проверки — выбранные текущие кандидаты будут подставлены в файлы.</div>`:''}
  <div class="pto-release-grid">
  <section class="pto-panel pto-release-card"><span class="pto-file-icon">XLS</span><h2>Реальный Excel · ИСХОДНИК (${est.visible} из 125 вкл.)</h2><p>Заполняет ячейки листа <code>ИСХОДНИК</code> и применяет конструктор вкладок (скрыто лишних: <strong>${est.hidden}</strong>, ГНБ: <strong>${state.tabConfig.gnbCount}</strong>, ошибок <code>#REF!</code>: 0).</p>${pill(state.excelReady?'Сформирован и скачан':'Готов к генерации',state.excelReady?'green':'blue')}<div class="pto-actions">${button(state.genBusy==='excel'?'Формируем .xlsx…':'Скачать заполненный Excel (.xlsx)','download-excel','primary',!!state.genBusy)}${button('Сводка полей','preview-draft')}</div><div class="pto-folder">${esc(state.projectCode)}_ИТД_ИСХОДНИК_ПРАНА.xlsx (~2 МБ)</div></section>
  <section class="pto-panel pto-release-card"><span class="pto-file-icon">DOC</span><h2>Реальные Акты верификации №1–3 (.docx)</h2><p>Подставляет дату акта (${fmt(state.actDate)}), объект, зав. № ГРПШ (${esc(state.grpshSerial)}) и выбранные сертификаты сразу во все 3 Word-шаблона СТО Газпром 2.19-2020.</p>${pill(state.pdfReady?'Сформированы и скачаны':'Готовы к генерации',state.pdfReady?'green':'blue')}<div class="pto-actions">${button(state.genBusy==='word-all'?'Собираем ZIP…':'Скачать все 3 акта (.zip)','download-word-all','primary',!!state.genBusy)}</div><div class="pto-actions" style="margin-top:8px">${button('Акт №1 (.docx)','download-word-1','',!!state.genBusy)}${button('Акт №2 (.docx)','download-word-2','',!!state.genBusy)}${button('Акт №3 ГРПШ (.docx)','download-word-3','',!!state.genBusy)}</div></section></div>
  <section class="pto-panel" style="margin-top:16px"><div class="pto-panel-head"><h2>Закрытие задачи ПТО и передача на подпись</h2>${pill(state.handed?'Передано на подпись':'Финальная проверка',state.handed?'green':'amber')}</div><div class="pto-panel-body"><p class="pto-small">После проверки скачанной книги Excel (125 вкл.) и Актов верификации №1–3 инженер выводит комплект в PDF, печатает 2 экз., закрывает задачу в Битрикс24 и передаёт в филиал ПАО «Газпром газораспределение Саратовская область».</p><label class="pto-check"><input type="checkbox" data-check="fullItdChecked" ${state.fullItdChecked?'checked':''}>Подтверждаю: сгенерированные файлы проверены, комплект готов к передаче</label><div class="pto-actions">${button(state.handed?'Передача отмечена':'Завершить задачу и передать на подпись','handoff','primary',!state.fullItdChecked||state.handed)}</div></div></section>`;
}

function projects(){
  return `<div class="pto-heading"><div><div class="pto-eyebrow">ПОРТФЕЛЬ ОБЪЕКТОВ ООО «ПРАНА»</div><h1>Сборка исполнительной документации</h1><p class="pto-subtitle">Рабочий MVP Очереди 1 на базе реального эталонного объекта 18/9/1</p></div>${pill('MVP Очереди 1 активен','green')}</div><section class="pto-panel">${[
    ['г. Маркс, ул. Дорожная, з/у 8 (Кумаров В.Е.)',`${state.projectCode} · парсер ВОР + живой архив (${state.archiveItems.length||88} файлов) + генерация Excel/Word`,state.handed?'Передано на подпись':'В работе ПТО','blue',`Подтверждено ${packCount()} из ${totalPackItems()} позиций`,true],
    ['г. Маркс, ул. Садовая, 12 (пример)','18/9/2 · задача Битрикс24 №215','Ожидает v4 после СМР','amber','Дата повторного согласования проекта ещё не внесена',false],
    ['г. Энгельс, ул. Лесная, 4 (пример)','18/9/3 · задача Битрикс24 №209','На подписи в филиале №8','green','Сборка ИТД завершена · задача в Битрикс24 закрыта',false]
  ].map(([title,code,status,color,note,active])=>`<div class="pto-project"><div><h3>${esc(title)}</h3><div class="pto-small" style="margin-top:5px">${esc(code)}</div></div><div>${pill(status,color)}<div class="pto-small" style="margin-top:7px">${esc(note)}</div></div>${active?button('Открыть MVP 18/9/1 →','open-task','primary'):button('Состояние','project-'+(code.includes('215')?'waiting':'signing'))}</div>`).join('')}</section>`;
}

function archive(){
  const items=state.archiveItems||[];
  const q=state.archiveQuery.trim().toLowerCase();
  const filtered=items.filter(it=>{
    if(state.archiveFilter==='cert'&&it.kind!=='cert')return false;
    if(state.archiveFilter==='passport'&&it.kind!=='passport')return false;
    if(state.archiveFilter==='uploaded'&&it.source!=='uploaded')return false;
    if(q){
      const hay=`${it.name} ${it.number} ${it.path} ${it.manufacturer} ${(it.diameters||[]).join(' ')}`.toLowerCase();
      if(!hay.includes(q))return false;
    }
    return true;
  });
  const certCnt=items.filter(x=>x.kind==='cert').length;
  const passCnt=items.filter(x=>x.kind==='passport').length;
  const upCnt=items.filter(x=>x.source==='uploaded').length;
  return `<div class="pto-heading"><div><div class="pto-eyebrow">ЖИВОЙ ИНДЕКС АРХИВА · ООО «ПРАНА»</div><h1>Архив сертификатов и паспортов (${items.length})</h1><p class="pto-subtitle">Проиндексированы реальные файлы из <code>Примеры_сертификатов_и_паспортов.rar</code> + <code>ИСХОДНИК</code>. Можно загружать новые PDF прямо сюда.</p></div>${button(state.uploadArchiveBusy?'Загружаем…':'＋ Загрузить в архив','upload-archive-btn','primary',state.uploadArchiveBusy)}</div>
  <div class="pto-archive-controls">
    <input type="search" id="pto-arch-search" class="pto-arch-search" placeholder="Поиск по диаметру (Д63, Д160), бренду (GF, Elofit, Полипластик), номеру (466, 397)…" value="${esc(state.archiveQuery)}">
    <div class="pto-filter-bar" style="margin-bottom:0">${[['all',`Все (${items.length})`],['cert',`Сертификаты (${certCnt})`],['passport',`Паспорта (${passCnt})`],['uploaded',`Загруженные (${upCnt})`]].map(([id,lbl])=>`<button type="button" class="pto-button cursor-interaction ${state.archiveFilter===id?'primary':''}" data-archive-filter="${id}">${lbl}</button>`).join('')}</div>
  </div>
  <section class="pto-panel">${filtered.length?filtered.slice(0,120).map(c=>`<div class="pto-row"><div><div class="pto-row-title">${esc(c.number||c.name)} ${pill(c.kind==='cert'?'Сертификат':'Паспорт партии',c.kind==='cert'?'blue':'amber')}${c.manufacturer?` ${pill(esc(c.manufacturer))}`:''}${(c.diameters||[]).length?` ${pill('Ø'+c.diameters.join(', '))}`:''}</div><div class="pto-row-desc">${esc(c.path)}</div><div class="pto-small">${c.to?`Срок: ${fmt(c.from)} — ${fmt(c.to)}`:c.batchDate?`Дата партии: ${fmt(c.batchDate)}`:'Без даты'}</div></div><div class="pto-row-actions">${c.url?`<a class="pto-button" href="${esc(c.url)}" target="_blank" rel="noopener">Открыть ↗</a>`:''}</div></div>`).join(''):'<div class="pto-panel-body"><div class="pto-small">По фильтру ничего не найдено.</div></div>'}</section>`;
}

function smeta(){
  const items=state.smetaItems||[];
  const reviewCnt=items.filter(x=>x.needsReview).length;
  const shown=state.smetaFilter==='review'?items.filter(x=>x.needsReview):items;
  return `<div class="pto-heading"><div><div class="pto-eyebrow">ОЧЕРЕДЬ 4 · ОСМЕЧИВАНИЕ (ЭТАП 3)</div><h1>Подготовка данных для ГРАНД-Сметы</h1><p class="pto-subtitle">Автоматическая нормализация строк ВОР в.д. + н.д. с предварительной разбивкой по группам ГЭСН и выгрузкой в .xlsx для импорта.</p></div>${pill(items.length?`${items.length} строк готовы`:'Ожидает ВОР',items.length?'green':'blue')}</div>
  <div class="pto-actions" style="margin:0 0 14px">${button(state.smetaBusy?'Обрабатываем ВОР…':'Сформировать таблицу из ВОР 18/9/1','load-smeta','primary',state.smetaBusy)}${button(state.genBusy==='smeta'?'Формируем .xlsx…':'Скачать .xlsx для ГРАНД-Сметы','export-smeta','',!!state.genBusy||state.smetaBusy)}</div>
  ${items.length?`<div class="pto-kpis">${[['Всего строк ВОР',items.length],['Авторазметка ГЭСН',items.length-reviewCnt],['Уточнить сметчику',reviewCnt],['ГНБ в объекте',state.vorResult?.meta?.gnbCount||11]].map(([t,n])=>`<div class="pto-kpi"><strong>${n}</strong><span>${t}</span></div>`).join('')}</div>
  <div class="pto-filter-bar">${[['all',`Все строки (${items.length})`],['review',`Требуют решения сметчика (${reviewCnt})`]].map(([id,lbl])=>`<button type="button" class="pto-button cursor-interaction ${state.smetaFilter===id?'primary':''}" data-smeta-filter="${id}">${lbl}</button>`).join('')}</div>
  <section class="pto-panel"><div class="pto-vor-table-wrap" style="max-height:520px;margin-top:0;border:0"><table class="pto-vor-table"><thead><tr><th>№</th><th>Раздел</th><th>Наименование из ВОР</th><th>Ед.</th><th>Кол-во</th><th>Группа ГЭСН</th><th>Статус</th></tr></thead><tbody>${shown.map((m,i)=>`<tr><td>${i+1}</td><td>${esc(m.section)}</td><td><strong>${esc(m.name)}</strong><div class="pto-small">${esc(m.note)}</div></td><td>${esc(m.unit)}</td><td><strong>${esc(m.qty)}</strong></td><td><code>${esc(m.gesnCode)}</code><div class="pto-small">${esc(m.gesnGroup)}</div></td><td>${m.needsReview?pill('Сметчику','amber'):pill('ОК','green')}</td></tr>`).join('')}</tbody></table></div></section>`:`<section class="pto-panel"><div class="pto-panel-body"><p class="pto-small">Нажмите <strong>«Сформировать таблицу из ВОР 18/9/1»</strong> — система разберёт реальные <code>ВОР в.д..pdf</code> и <code>ВОР н.д..pdf</code>, нормализует единицы измерения и разметит каждую позицию по группам ГЭСН для импорта в ГРАНД-Смету (финальный выбор расценок и коэффициентов остаётся за сметчиком).</p></div></section>`}`;
}

function plan(){
  const queues=[
    ['ОЧЕРЕДЬ 0 · ОБСЛЕДОВАНИЕ','Эталон 18/9/1 и правила','Реальный проект v4, ВОР в.д./н.д., книга Excel (125 вкладок), Word-акты и архив сертификатов','Карта процессов, формализованные правила выбора пар «сертификат + паспорт», список полей ИСХОДНИК','Выполнено на эталоне 18/9/1'],
    ['ОЧЕРЕДЬ 1 · MVP РАБОТАЕТ','Парсер ВОР + 88 файлов + генерация Excel/Word','ВОР в.д./н.д., архив сертификатов/паспортов, шаблоны Excel и Актов верификации №1–3','Живой разбор PDF ВОР, автоподбор пар на дату поставки, скачивание заполненных .xlsx и .docx','Готово к тестированию на встрече с ПТО'],
    ['ОЧЕРЕДЬ 2 · ЭТАП 4','Конструктор актов и журналов (без #REF!)','Заполненный ИСХОДНИК, данные ГНБ (11 шт.), акты ВИК и исполнительные схемы','Автоматический набор нужных вкладок Excel без ломки формул, черновики АОСР, ЖСв, ОЖР и АЗСО','Подтверждено на 2-м объекте с другим числом ГНБ'],
    ['ОЧЕРЕДЬ 3 · ЭТАП 2','Учёт фактических данных СМР','Данные прораба/субподрядчиков (партии материалов, сварка, фото, отклонения, геодезия)','Единая карточка факта СМР, из которой данные сразу попадают в ПТО и корректировку проекта','Снижение расхождений между стройкой и ПТО'],
    ['ОЧЕРЕДЬ 4 · ЭТАП 3','Подготовка данных для ГРАНД-Сметы','Спецификация и ВОР в.д./н.д. после СМР, внутренний справочник расценок','Нормализованные таблицы объёмов и сопоставление с расценками для загрузки в ГРАНД-Смету','Подтверждение сметчиком и проверка импорта'],
    ['ОЧЕРЕДЬ 5 · ЭТАП 1','Автоматизация проектирования (AutoCAD)','ИГИ + отрисованный план трассы, единые шаблоны слоёв/блоков и инженерные правила','Автоформирование профиля, пикетажа, спецификации, ВОР и проверка пересечений','Инженерное согласование ГИП и типовых узлов']
  ];
  return `<div class="pto-heading"><div><div class="pto-eyebrow">ДОРОЖНАЯ КАРТА ВНЕДРЕНИЯ · ООО «ПРАНА»</div><h1>Очереди внедрения (0–5) и вопросы для встречи</h1><p class="pto-subtitle">Очередь 1 уже работает в режиме MVP на вкладках «Задача ПТО» и «Архив документов»</p></div>${pill('Очередь 1 · MVP готов','green')}</div>
  <div class="pto-plan">${queues.map(([num,t,input,result,gate])=>`<section class="pto-panel"><div class="pto-plan-label">${num}</div><h2>${esc(t)}</h2><dl><dt>Что нужно</dt><dd>${esc(input)}</dd><dt>Проверяемый результат</dt><dd>${esc(result)}</dd><dt>Условие перехода</dt><dd>${esc(gate)}</dd></dl></section>`).join('')}</div>
  <div class="pto-q-section"><div class="pto-heading" style="margin-bottom:12px"><div><div class="pto-eyebrow">УРОВЕНЬ 3 · ВНЕДРЕНИЕ В КОНТУР ООО «ПРАНА»</div><h2>Локальный контур (On-Premise), Z:\ и Битрикс24</h2></div>${pill('Zero-Cloud · готово в репозитории','green')}</div>
  <div class="pto-release-grid">
    <section class="pto-panel pto-release-card"><h3>Локальный запуск без облака (onprem/)</h3><p>Контейнер Docker / Node.js 22 + Python 3 разворачивается внутри офисной сети ООО «ПРАНА» и подключает сетевой диск <code>Z:\</code> (<code>\\fileserver</code>) строго в режиме чтения — данные не покидают компанию.</p><div class="pto-code-box">cd onprem && docker compose up -d
CERT_ROOT="Z:\\Сертификаты" node onprem/sync-fileserver.mjs</div></section>
    <section class="pto-panel pto-release-card"><h3>Живой вебхук-приёмник Битрикс24</h3><p>URL для исходящего вебхука Битрикс24 (<code>ONTASKADD</code>): <code>https://prana-org.pro/api/integrations/bitrix24</code>. Принято задач: <strong>${state.b24Tasks.length}</strong>.</p><div class="pto-actions">${button(state.b24Busy?'Отправляем…':'Тест вебхука Битрикс24 (создать задачу)','test-b24','primary',state.b24Busy)}</div>${state.b24Tasks.length?`<div style="margin-top:10px">${state.b24Tasks.slice(0,3).map(t=>`<div class="pto-small" style="padding:5px 0;border-top:1px solid var(--pto-line)"><strong>${esc(t.bitrixId)}</strong> · ${esc(t.objectCode)} — ${esc(t.title)}</div>`).join('')}</div>`:''}</section>
  </div></div>
  <div class="pto-q-section"><div class="pto-heading" style="margin-bottom:12px"><div><div class="pto-eyebrow">ПОДГОТОВКА ТЗ НА ВСТРЕЧЕ</div><h2>Уточняющие вопросы для ООО «ПРАНА»</h2></div><span class="pto-pill blue" id="pto-q-status">${state.qSync==='saved'?'Ответы сохранены на сервере':'Введите ответы — сохраняются автоматически'}</span></div>
  ${pilotQuestions.map(sec=>`<section class="pto-panel" style="margin-bottom:12px"><div class="pto-sticky-label">${esc(sec.group)}</div>${sec.items.map(([qid,qtext])=>`<div class="pto-q-card"><label for="pto-q-${qid}">${esc(qtext)}</label><textarea id="pto-q-${qid}" data-q-answer="${qid}" placeholder="Зафиксируйте ответ заказчика…">${esc(state.answers[qid]||'')}</textarea></div>`).join('')}</section>`).join('')}</div>`;
}

function modal(title,body){root.querySelector('#pto-modal').innerHTML=`<div class="pto-modal-backdrop"><section class="pto-modal-dialog" role="dialog" aria-modal="true" aria-labelledby="pto-modal-title"><div class="pto-panel-head"><h2 id="pto-modal-title">${esc(title)}</h2><button type="button" class="pto-button cursor-interaction" data-action="close-modal" aria-label="Закрыть окно">×</button></div>${body}</section></div>`;root.querySelector('#pto-modal').hidden=false;root.querySelector('[data-action="close-modal"]').focus();}
function draftPreview(){const pl=buildGenerationPayload();modal('Сводка полей для записи в ИСХОДНИК',`<div class="pto-preview-sheet"><h3>Шифр: ${esc(pl.projectCode)}</h3><p><strong>Объект (D2):</strong> ${esc(pl.objectName)}</p><p><strong>Утверждение (K13):</strong> ${esc(pl.approvalText)}</p><p><strong>ГРПШ (D328/D332):</strong> ${esc(pl.grpshPassport)}</p><p><strong>Сертификаты ВД (D320):</strong> ${esc(pl.certsVd)}</p><p><strong>Сертификаты НД (D370):</strong> ${esc(pl.certsNd)}</p></div>`);}

vorInput.addEventListener('change',()=>{const f=vorInput.files?.[0];vorInput.value='';if(f)runVorParse(f);});
archUploadInput.addEventListener('change',()=>{const fs=[...(archUploadInput.files||[])];archUploadInput.value='';if(fs.length)uploadArchiveFiles(fs);});

root.addEventListener('click',e=>{
  const target=e.target.closest('button');if(!target)return;
  if(target.dataset.page){state.page=target.dataset.page;render();return;}
  if(target.dataset.tab){state.tab=target.dataset.tab;render();return;}
  if(target.dataset.doc){state.selected=target.dataset.doc;render();return;}
  if(target.dataset.openDoc){state.selected=target.dataset.openDoc;state.tab='certs';render();return;}
  if(target.dataset.archiveFilter){state.archiveFilter=target.dataset.archiveFilter;render();return;}
  if(target.dataset.smetaFilter){state.smetaFilter=target.dataset.smetaFilter;render();return;}
  if(target.dataset.toggleExtra){const id=target.dataset.toggleExtra;state.extras[id]=!state.extras[id];render();return;}
  const action=target.dataset.action;
  if(!action)return;
  if(action==='close-modal'){root.querySelector('#pto-modal').hidden=true;return;}
  if(action==='open-task'){state.page='task';render();return;}
  if(action==='project-waiting'){modal('Садовая, 12',`<p class="pto-small">Ожидается версия проекта после СМР и дата повторного согласования для постановки задачи ПТО в Битрикс24.</p>`);return;}
  if(action==='project-signing'){modal('Лесная, 4',`<p class="pto-small">Задача ПТО в Битрикс24 завершена, 2 экземпляра ИТД переданы на подпись в филиал №8.</p>`);return;}
  if(action==='go-certs'){state.tab='certs';render();return;}
  if(action==='go-pack'){state.tab='pack';render();return;}
  if(action==='go-release'){state.tab='release';render();return;}
  if(action==='parse-vor-sample'){runVorParse('both');return;}
  if(action==='upload-vor-pdf'){vorInput.click();return;}
  if(action==='run-live-match'){runLiveMatch(false);return;}
  if(action==='confirm-all-valid'){
    let cnt=0;
    docs.forEach(d=>{
      const c=d.candidates?.[state.pick[d.id]||0];
      if((c&&c.validity==='valid')||(d.materialType==='grpsh'&&d.passports?.length)){
        d.status='confirmed';state.review[d.id]=true;cnt++;
      }
    });
    render();
    notify(`Подтверждено действующих позиций: ${cnt}.`);
    return;
  }
  if(action==='confirm-cert'){const d=getDoc();if(!state.review[d.id])return;d.status='confirmed';render();notify('Выбор пары документов подтверждён.');return;}
  if(action==='upload-archive-btn'){archUploadInput.click();return;}
  if(action==='preview-draft'){draftPreview();return;}
  if(action==='download-excel'){downloadGeneratedFile('/api/pilot/generate-excel',`${state.projectCode}_ИТД_ИСХОДНИК.xlsx`,'excel');return;}
  if(action==='download-word-all'){downloadGeneratedFile('/api/pilot/generate-word?act=all','Акты_верификации_1-3_ПРАНА.zip','word-all');return;}
  if(action==='download-word-1'){downloadGeneratedFile('/api/pilot/generate-word?act=1','Акт_верификации_1_ПРАНА.docx','word-1');return;}
  if(action==='download-word-2'){downloadGeneratedFile('/api/pilot/generate-word?act=2','Акт_верификации_2_ПРАНА.docx','word-2');return;}
  if(action==='download-word-3'){downloadGeneratedFile('/api/pilot/generate-word?act=3','Акт_верификации_3_ГРПШ_ПРАНА.docx','word-3');return;}
  if(action==='load-smeta'){loadSmetaFromVor();return;}
  if(action==='export-smeta'){exportSmetaXlsx();return;}
  if(action==='test-b24'){sendTestBitrixWebhook();return;}
  if(action==='handoff'){if(!state.fullItdChecked)return;state.handed=true;render();notify('Отмечено завершение задачи ПТО и передача комплекта на подпись.');return;}
});

root.addEventListener('change',e=>{
  const t=e.target;
  if(t.dataset.tabCfg){state.tabConfig[t.dataset.tabCfg]=t.checked;render();return;}
  if(t.dataset.tabGnb){state.tabConfig.gnbCount=Number(t.value);render();return;}
  if(t.dataset.field){
    state[t.dataset.field]=t.value;
    docs.forEach(d=>{if(d.status==='confirmed')d.status='review';});
    state.review={};
    invalidate();
    render();
    notify('Дата изменена — нажмите «Подобрать по архиву», чтобы пересчитать сроки сертификатов и паспортов.');
    return;
  }
  if(t.dataset.textField){state[t.dataset.textField]=t.value;return;}
  if(t.dataset.tabGnb){state.tabConfig.gnbCount=Number(t.value);render();return;}
  if(t.dataset.check){state[t.dataset.check]=t.checked;render();return;}
  if(t.dataset.review){state.review[t.dataset.review]=t.checked;render();return;}
  if(t.dataset.candidate!==undefined){const d=getDoc();state.pick[d.id]=Number(t.dataset.candidate);state.review[d.id]=false;if(d.status==='confirmed')d.status='review';render();return;}
  if(t.dataset.passport!==undefined){const d=getDoc();state.passportPick[d.id]=Number(t.dataset.passport);render();return;}
});

root.addEventListener('input',e=>{
  const t=e.target;
  if(t.dataset.textField){state[t.dataset.textField]=t.value;return;}
  if(t.dataset.tabGnb){state.tabConfig.gnbCount=Number(t.value);render();return;}
  if(t.id==='pto-arch-search'){state.archiveQuery=t.value;render();const el=root.querySelector('#pto-arch-search');if(el){el.focus();el.setSelectionRange(el.value.length,el.value.length);}return;}
  if(t.dataset.qAnswer){state.answers[t.dataset.qAnswer]=t.value;saveQuestionnaire();}
});

root.addEventListener('keydown',e=>{if(e.key==='Escape')root.querySelector('#pto-modal').hidden=true;});
root.ptoNavigate=(page,tab)=>{if(page)state.page=page;if(tab)state.tab=tab;render();};
root.ptoSnapshot=()=>({page:state.page,tab:state.tab,selected:state.selected,project:state.projectCode,sourceDate:state.sourceDate,permissionDate:state.permissionDate,purchaseDate:state.purchaseDate,documentStates:docs.map(d=>({id:d.id,title:d.title,status:d.status}))});
loadArchiveFromServer();
loadQuestionnaire();
loadBitrixTasks();
render();
})();
