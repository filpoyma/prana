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
  qSync:'idle',
  cad:{
    diameter:'63',
    wall:'5.8',
    defaultDepth:1.5,
    points:[
      {x:16,y:76,groundZ:22.4,pipeZ:20.9},
      {x:54,y:72,groundZ:22.7,pipeZ:21.2},
      {x:94,y:58,groundZ:23.1,pipeZ:21.5},
      {x:132,y:56,groundZ:23.4,pipeZ:21.9},
      {x:172,y:40,groundZ:23.0,pipeZ:21.5},
      {x:208,y:42,groundZ:22.6,pipeZ:21.1},
      {x:246,y:26,groundZ:22.2,pipeZ:20.7}
    ],
    segments:[
      {method:'gnb',gnbExtraDepth:1.2},
      {method:'gnb',gnbExtraDepth:1.3},
      {method:'trench',gnbExtraDepth:1.1},
      {method:'gnb',gnbExtraDepth:1.4},
      {method:'trench',gnbExtraDepth:1.1},
      {method:'gnb',gnbExtraDepth:1.2}
    ]
  },
  smr:null,
  smrSync:'idle',
  smrUploadBusy:false,
  accounting:null,
  accSync:'idle'
};

const defaultCadTemplate=()=>JSON.parse(JSON.stringify(state.cad));

const smrPhotoInput=document.createElement('input');
smrPhotoInput.type='file';
smrPhotoInput.accept='image/*,.pdf';
smrPhotoInput.multiple=true;
smrPhotoInput.hidden=true;
root.appendChild(smrPhotoInput);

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
      if(state.page==='archive'||state.page==='task'||state.page==='dashboard')render();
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
      if(state.page==='plan'||state.page==='dashboard')render();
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
      if(state.page==='plan'||state.page==='dashboard')render();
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

function fmtPk(m){
  const hm=Math.floor(m/100);
  const rem=(m-hm*100).toFixed(1).padStart(4,'0');
  return `ПК${hm}+${rem}`;
}

function computeCadMetrics(){
  const pts=state.cad.points;
  const segs=state.cad.segments;
  const pks=[0];
  let totalLen=0,gnbLen=0,trenchLen=0,gnbCount=0;
  const segStats=[];
  for(let i=0;i<pts.length-1;i++){
    const dx=pts[i+1].x-pts[i].x;
    const dy=pts[i+1].y-pts[i].y;
    const len=Math.hypot(dx,dy);
    totalLen+=len;
    pks.push(totalLen);
    const seg=segs[i]||{method:'trench',gnbExtraDepth:1.2};
    if(seg.method==='gnb'){gnbLen+=len;gnbCount++;}
    else trenchLen+=len;
    segStats.push({index:i,len,method:seg.method,gnbExtraDepth:seg.gnbExtraDepth||1.2});
  }
  let elbows=0;
  for(let i=1;i<pts.length-1;i++){
    const v1x=pts[i].x-pts[i-1].x,v1y=pts[i].y-pts[i-1].y;
    const v2x=pts[i+1].x-pts[i].x,v2y=pts[i+1].y-pts[i].y;
    const m1=Math.hypot(v1x,v1y),m2=Math.hypot(v2x,v2y);
    if(m1>0.1&&m2>0.1){
      const cosA=Math.max(-1,Math.min(1,(v1x*v2x+v1y*v2y)/(m1*m2)));
      const deg=Math.acos(cosA)*180/Math.PI;
      if(deg>14)elbows++;
    }
  }
  const avgDepth=pts.reduce((s,p)=>s+(p.groundZ-p.pipeZ),0)/Math.max(1,pts.length);
  const trenchExcav=trenchLen*0.85*avgDepth;
  const pitExcav=gnbCount*2*3.5;
  const totalExcav=trenchExcav+pitExcav;
  const mechExcav=totalExcav*0.85;
  const manualExcav=totalExcav*0.15;
  const sandVol=trenchLen*0.8*0.35;
  const backfillVol=Math.max(0,totalExcav-sandVol);
  const cableLen=totalLen*1.03;
  const tapeLen=trenchLen*1.05;
  const couplings=Math.max(2,Math.ceil(totalLen/12)+gnbCount*2);
  const warnings=[];
  pts.forEach((p,idx)=>{
    const d=p.groundZ-p.pipeZ;
    if(d<0.8)warnings.push(`Т${idx+1}: глубина ${d.toFixed(2)} м меньше нормативной 0,8 м (СП 62.13330).`);
  });
  const dLabel=`Ø${state.cad.diameter}×${state.cad.wall}`;
  const r1=v=>Math.round(v*10)/10;
  const vorRows=[
    {section:'Земляные работы (авто из профиля)',num:'1',name:`Разработка грунта экскаватором в траншее и котлованах ГНБ (${gnbCount} шт.)`,unit:'м³',qty:String(r1(mechExcav))},
    {section:'Земляные работы (авто из профиля)',num:'2',name:'Доработка грунта вручную с зачисткой дна траншеи',unit:'м³',qty:String(r1(manualExcav))},
    {section:'Земляные работы (авто из профиля)',num:'3',name:'Устройство песчаных слоев и засыпка траншеи песком',unit:'м³',qty:String(r1(sandVol))},
    {section:'Земляные работы (авто из профиля)',num:'4',name:'Обратная засыпка траншей и котлованов местным грунтом',unit:'м³',qty:String(r1(backfillVol))},
    ...(gnbCount?[{section:'Монтаж газопровода (авто из плана)',num:'5',name:`Прокладка трубы ПЭ100 SDR11 ${dLabel} методом ГНБ (${gnbCount} переходов)`,unit:'м',qty:String(r1(gnbLen))}]:[]),
    ...(trenchLen>0.1?[{section:'Монтаж газопровода (авто из плана)',num:'6',name:`Монтаж трубы ПЭ100 SDR11 ${dLabel} открытым способом в траншее`,unit:'м',qty:String(r1(trenchLen))}]:[]),
    {section:'Фасонные части и сварка',num:'7',name:`Отвод электросварной ПЭ100 ${dLabel} на углах поворота трассы`,unit:'шт',qty:String(Math.max(1,elbows))},
    {section:'Фасонные части и сварка',num:'8',name:`Сварка стыков ПЭ100 (муфты ЗН Ø${state.cad.diameter})`,unit:'шт',qty:String(couplings)},
    {section:'Защита и обозначение трассы',num:'9',name:'Укладка сигнальной ленты ЛСГ «ОГНЕОПАСНО ГАЗ»',unit:'м',qty:String(r1(tapeLen))},
    {section:'Защита и обозначение трассы',num:'10',name:'Прокладка провода-спутника ПуВнг(А)-LS 1×4',unit:'м',qty:String(r1(cableLen))},
    {section:'Испытания',num:'11',name:`Очистка полости и пневматическое испытание газопровода ${dLabel}`,unit:'м',qty:String(r1(totalLen))}
  ];
  return {pks,segStats,totalLen:r1(totalLen),gnbLen:r1(gnbLen),trenchLen:r1(trenchLen),gnbCount,elbows:Math.max(1,elbows),couplings,cableLen:r1(cableLen),tapeLen:r1(tapeLen),mechExcav:r1(mechExcav),manualExcav:r1(manualExcav),sandVol:r1(sandVol),backfillVol:r1(backfillVol),warnings,vorRows};
}

async function exportCadDxf(){
  state.genBusy='dxf';
  render();
  try{
    const res=await fetch('/api/pilot/export-dxf',{
      method:'POST',
      headers:{'Content-Type':'application/json'},
      body:JSON.stringify({
        projectCode:state.projectCode,
        diameter:state.cad.diameter,
        wall:state.cad.wall,
        points:state.cad.points,
        segments:state.cad.segments
      })
    });
    if(!res.ok)throw new Error('HTTP '+res.status);
    const blob=await res.blob();
    const url=URL.createObjectURL(blob);
    const a=document.createElement('a');
    a.href=url;
    a.download=`${state.projectCode}_Трасса_и_профиль.dxf`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(()=>URL.revokeObjectURL(url),4000);
    notify(`Чертёж AutoCAD (.dxf) сформирован и скачан (${Math.round(blob.size/1024)} КБ) — план трассы + продольный профиль с таблицей пикетажа.`);
  }catch(err){
    notify('Не удалось сформировать .dxf: '+err.message);
  }finally{
    state.genBusy='';
    render();
  }
}

async function sendCadToSmeta(){
  const m=computeCadMetrics();
  state.vorResult={
    ok:true,
    meta:{code:state.projectCode,gnbCount:m.gnbCount,files:['Авто-ВОР из плана трассы (AutoCAD DXF)']},
    rowCount:m.vorRows.length,
    rows:m.vorRows,
    materials:[]
  };
  state.page='smeta';
  render();
  await loadSmetaFromVor();
}

async function sendCadToPto(){
  const m=computeCadMetrics();
  state.tabConfig.gnbCount=Math.min(11,m.gnbCount);
  const d=state.cad.diameter;
  const w=state.cad.wall;
  docs=[
    {id:`pipe_pe_${d}`,materialType:'pipe_pe',diameter:d,title:`Труба ПЭ100 SDR11 · Ø${d} × ${w}`,desc:`Из CAD-плана: ${m.totalLen} м (ГНБ ${m.gnbLen} м / ${m.gnbCount} шт. + траншея ${m.trenchLen} м)`,status:'review',candidates:[],passports:[]},
    {id:`elbow_pe_${d}`,materialType:'elbow_pe',diameter:d,title:`Отвод эл./св. ПЭ100 · Ø${d}`,desc:`Из CAD-плана: ${m.elbows} шт. на поворотах трассы`,status:'review',candidates:[],passports:[]},
    {id:'cable_puvng',materialType:'cable',diameter:'',title:'Кабель ПуВнг(А)-LS 1×4 450/750В',desc:`Провод-спутник из CAD-плана: ${m.cableLen} м`,status:'review',candidates:[],passports:[]},
    defaultDocs[3],
    defaultDocs[5]
  ];
  state.selected=docs[0].id;
  state.pick={};state.passportPick={};state.review={};
  state.page='task';state.tab='certs';
  render();
  await runLiveMatch(false);
  notify(`Спецификация из CAD-плана (${m.totalLen} м, ${m.gnbCount} ГНБ) передана в ПТО — выполнен автоподбор сертификатов.`);
}

let smrSaveTimer=null;
async function loadSmrFromServer(){
  try{
    const res=await fetch('/api/smr',{cache:'no-store'});
    if(!res.ok)return;
    const data=await res.json();
    if(data.ok&&data.smr){
      state.smr=data.smr;
      state.smrSync='saved';
      if(state.page==='smr'||state.page==='dashboard')render();
    }
  }catch{}
}

function scheduleSmrSave(){
  if(!state.smr)return;
  state.smrSync='saving';
  const badge=root.querySelector('#pto-smr-status');
  if(badge)badge.textContent='Сохраняем…';
  clearTimeout(smrSaveTimer);
  smrSaveTimer=setTimeout(async()=>{
    try{
      const res=await fetch('/api/smr',{
        method:'PUT',
        headers:{'Content-Type':'application/json'},
        body:JSON.stringify({smr:state.smr})
      });
      if(res.ok){
        const data=await res.json();
        if(data.smr)state.smr=data.smr;
        state.smrSync='saved';
        const b=root.querySelector('#pto-smr-status');
        if(b)b.textContent='Сохранено на сервере';
      }
    }catch{
      state.smrSync='error';
    }
  },400);
}

async function uploadSmrPhotos(files){
  if(!files.length||!state.smr)return;
  state.smrUploadBusy=true;
  render();
  try{
    let added=0;
    for(const file of files){
      const res=await fetch('/api/files',{
        method:'POST',
        headers:{
          'Content-Type':file.type||'application/octet-stream',
          'X-File-Name':encodeURIComponent(file.name)
        },
        body:file
      });
      const data=await res.json();
      if(res.ok&&data.file){
        state.smr.photos=state.smr.photos||[];
        state.smr.photos.unshift({
          id:data.file.id,
          name:data.file.name,
          url:data.file.url,
          mime:data.file.mime||file.type||'',
          size:data.file.size||file.size,
          uploadedAt:data.file.uploadedAt||new Date().toISOString()
        });
        added++;
      }
    }
    if(added){
      scheduleSmrSave();
      notify(`Загружено материалов со стройки: ${added}.`);
    }
  }catch(err){
    notify('Ошибка загрузки фото/накладной: '+err.message);
  }finally{
    state.smrUploadBusy=false;
    render();
  }
}

function sendSmrToPto(){
  if(!state.smr)return;
  if(state.smr.deliveryDate)state.purchaseDate=state.smr.deliveryDate;
  if(state.smr.grpshSerial)state.grpshSerial=state.smr.grpshSerial;
  const doneGnb=(state.smr.gnbCrossings||[]).filter(g=>g.done).length;
  if(doneGnb>0)state.tabConfig.gnbCount=Math.min(11,doneGnb);
  invalidate();
  state.page='task';
  state.tab='source';
  render();
  notify(`Факт СМР передан в «Задача ПТО»: поставка ${fmt(state.purchaseDate)}, ГРПШ зав. №${state.grpshSerial}, выполнено ГНБ: ${doneGnb}.`);
}

let accSaveTimer=null;
const fmtRub=n=>new Intl.NumberFormat('ru-RU').format(Math.round(Number(n)||0))+' ₽';

async function loadAccountingFromServer(){
  try{
    const res=await fetch('/api/accounting',{cache:'no-store'});
    if(!res.ok)return;
    const data=await res.json();
    if(data.ok&&data.accounting){
      state.accounting=data.accounting;
      state.accSync='saved';
      if(state.page==='accounting'||state.page==='dashboard')render();
    }
  }catch{}
}

function scheduleAccountingSave(){
  if(!state.accounting)return;
  state.accSync='saving';
  const b=root.querySelector('#pto-acc-status');
  if(b)b.textContent='Сохраняем…';
  clearTimeout(accSaveTimer);
  accSaveTimer=setTimeout(async()=>{
    try{
      const res=await fetch('/api/accounting',{
        method:'PUT',
        headers:{'Content-Type':'application/json'},
        body:JSON.stringify({accounting:state.accounting})
      });
      if(res.ok){
        const data=await res.json();
        if(data.accounting)state.accounting=data.accounting;
        state.accSync='saved';
        const el=root.querySelector('#pto-acc-status');
        if(el)el.textContent='Сохранено на сервере';
      }
    }catch{state.accSync='error';}
  },400);
}

async function exportAccountingXlsx(){
  if(!state.accounting)await loadAccountingFromServer();
  if(!state.accounting)return;
  state.genBusy='accounting';
  render();
  try{
    const res=await fetch('/api/pilot/export-accounting',{
      method:'POST',
      headers:{'Content-Type':'application/json'},
      body:JSON.stringify({accounting:state.accounting,projectCode:state.projectCode})
    });
    if(!res.ok)throw new Error('HTTP '+res.status);
    const blob=await res.blob();
    const url=URL.createObjectURL(blob);
    const a=document.createElement('a');
    a.href=url;
    a.download=`${state.projectCode}_Бухгалтерия_1С_реестр.xlsx`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(()=>URL.revokeObjectURL(url),4000);
    notify(`Реестр для 1С:Бухгалтерии скачан (${Math.round(blob.size/1024)} КБ).`);
  }catch(err){
    notify('Не удалось выгрузить .xlsx для 1С: '+err.message);
  }finally{
    state.genBusy='';
    render();
  }
}

function render(){
  root.querySelectorAll('[data-page]').forEach(b=>{b.classList.toggle('is-active',b.dataset.page===state.page);b.setAttribute('aria-current',b.dataset.page===state.page?'page':'false');});
  root.querySelector('#pto-breadcrumb').textContent=state.page==='task'?`Объекты / ${state.projectCode} (Очереди 1–2)`:{dashboard:`ООО «ПРАНА» / Дашборд · Все этапы (${state.projectCode})`,projects:'ООО «ПРАНА» / Объекты',cad:`Очередь 5 · Проектирование AutoCAD (${state.projectCode})`,smr:`Очередь 3 · Факт СМР (${state.projectCode})`,accounting:`Бухгалтерия · КС-2/КС-3, УПД и 1С (${state.projectCode})`,archive:`Сетевой архив / ${state.archiveItems.length||'88'} файлов`,smeta:`Очередь 4 · ГРАНД-Смета (${state.projectCode})`,plan:'ООО «ПРАНА» / Очереди 0–5 и Локальный контур',logic:'ООО «ПРАНА» / Карта процесса',reviews:'ООО «ПРАНА» / Обсуждение'}[state.page];
  main.innerHTML=state.page==='dashboard'?dashboard():state.page==='task'?task():state.page==='projects'?projects():state.page==='cad'?cad():state.page==='smr'?smr():state.page==='accounting'?accounting():state.page==='archive'?archive():state.page==='smeta'?smeta():state.page==='logic'?(root.ptoRenderLogic?root.ptoRenderLogic():''):state.page==='reviews'?(root.ptoRenderReviews?root.ptoRenderReviews():''):plan();
  root.dispatchEvent(new CustomEvent('pto:render',{detail:{page:state.page,tab:state.tab}}));
  if(typeof lucide!=='undefined')lucide.createIcons({attrs:{width:16,height:16}});
}

function dashboard(){
  const cadM=computeCadMetrics();
  const s=state.smr;
  const gnbs=s?.gnbCrossings||[];
  const smrDone=gnbs.filter(g=>g.done).length;
  const smrTotal=gnbs.length||11;
  const smrPct=Math.round((smrDone/Math.max(1,smrTotal))*100);
  const smrMeters=Math.round(gnbs.filter(g=>g.done).reduce((a,g)=>a+Number(g.length||0),0)*10)/10;
  const smrPhotos=s?.photos?.length||0;
  const smetaCount=state.smetaItems.length;
  const smetaRev=state.smetaItems.filter(x=>x.needsReview).length;
  const est=estimateVisibleTabs();
  const itdPct=Math.round((packCount()/totalPackItems())*100);
  const archCount=state.archiveItems.length||88;
  const answeredQ=Object.values(state.answers||{}).filter(v=>String(v||'').trim()).length;

  return `<div class="pto-heading"><div><div class="pto-eyebrow">ЕДИНЫЙ ДАШБОРД · ООО «ПРАНА» · ВСЕ 4 ЭТАПА</div><h1>${esc(state.projectCode)} · г. Маркс, ул. Дорожная, з/у 8</h1><p class="pto-subtitle">Сквозное управление газопроводом от плана трассы в AutoCAD до выпуска комплекта ИТД (125 вкладок Excel + Акты верификации Word).</p></div><div class="pto-actions" style="margin:0">${pill('Полный цикл · Очереди 0–5','green')}<button type="button" class="pto-button primary cursor-interaction" data-dash-map="prana-e2e">Открыть карту 4 этапов →</button></div></div>

  <div class="pto-kpis">${[
    ['Этап 1 · Трасса CAD',`${cadM.totalLen} м (${cadM.gnbCount} ГНБ)`],
    ['Этап 2 · Факт СМР',`${smrDone} / ${smrTotal} ГНБ · ${smrPhotos} фото`],
    ['Этап 3 · ГРАНД-Смета',smetaCount?`${smetaCount} поз. ВОР`:'75 поз. ВОР (готов)'],
    ['Этап 4 · ИТД ПТО',`${packCount()} / ${totalPackItems()} · ${est.visible}/125 вкл.`]
  ].map(([t,n])=>`<div class="pto-kpi"><strong>${n}</strong><span>${t}</span></div>`).join('')}</div>

  <div class="pto-dash-flow">
    <section class="pto-stage-card" data-stage="1">
      <div class="pto-stage-head">
        <div class="pto-stage-top"><span class="pto-stage-num">Этап 1 · Очередь 5</span>${pill('AutoCAD DXF','blue')}</div>
        <h2 class="pto-stage-title">Проектирование</h2>
        <div class="pto-stage-sub">ИГИ → план трассы → автопрофиль, расчёт земляных работ и ВОР</div>
      </div>
      <div class="pto-stage-body">
        <div class="pto-stage-metrics">
          <div class="pto-stage-metric"><span>Длина трассы</span><strong>${cadM.totalLen} м</strong></div>
          <div class="pto-stage-metric"><span>Диаметр</span><strong>ПЭ Ø${esc(state.cad.diameter)}×${esc(state.cad.wall)}</strong></div>
          <div class="pto-stage-metric"><span>ГНБ / Траншея</span><strong>${cadM.gnbCount} шт. / ${cadM.trenchLen} м</strong></div>
          <div class="pto-stage-metric"><span>Выемка грунта</span><strong>${(cadM.mechExcav+cadM.manualExcav).toFixed(1)} м³</strong></div>
        </div>
        <div class="pto-small">План и продольный профиль готовы к выгрузке</div>
        <div class="pto-progress"><div style="width:100%"></div></div>
      </div>
      <div class="pto-stage-foot">
        <button type="button" class="pto-button primary cursor-interaction" data-page="cad">Открыть CAD →</button>
        ${button(state.genBusy==='dxf'?'DXF…':'Скачать .dxf','cad-export-dxf','',!!state.genBusy)}
        ${button('ВОР → Смета','cad-to-smeta')}
      </div>
    </section>

    <section class="pto-stage-card" data-stage="2">
      <div class="pto-stage-head">
        <div class="pto-stage-top"><span class="pto-stage-num">Этап 2 · Очередь 3</span>${pill(`${smrPct}% ГНБ`,smrPct===100?'green':'amber')}</div>
        <h2 class="pto-stage-title">Строительство (СМР)</h2>
        <div class="pto-stage-sub">Фактические партии, 11 ГНБ, сварка, фотофиксация и отклонения для v4</div>
      </div>
      <div class="pto-stage-body">
        <div class="pto-stage-metrics">
          <div class="pto-stage-metric"><span>Проколы ГНБ</span><strong>${smrDone} из ${smrTotal} (${smrMeters} м)</strong></div>
          <div class="pto-stage-metric"><span>Стыки ЗН / встык</span><strong>${s?.jointsZn||28} / ${s?.jointsButt||14}</strong></div>
          <div class="pto-stage-metric"><span>Зав. № ГРПШ</span><strong>№${esc(s?.grpshSerial||state.grpshSerial)}</strong></div>
          <div class="pto-stage-metric"><span>Дата поставки</span><strong>${fmt(s?.deliveryDate||state.purchaseDate)}</strong></div>
        </div>
        <div class="pto-small">Выполнение проколов ГНБ: ${smrDone} из ${smrTotal}</div>
        <div class="pto-progress"><div style="width:${smrPct}%"></div></div>
      </div>
      <div class="pto-stage-foot">
        <button type="button" class="pto-button primary cursor-interaction" data-page="smr">Открыть СМР →</button>
        ${button('Факт → в ПТО','smr-to-pto')}
      </div>
    </section>

    <section class="pto-stage-card" data-stage="3">
      <div class="pto-stage-head">
        <div class="pto-stage-top"><span class="pto-stage-num">Этап 3 · Очередь 4</span>${pill(smetaCount?`${smetaCount} строк`:'Готово к разбору',smetaCount?'green':'blue')}</div>
        <h2 class="pto-stage-title">ГРАНД-Смета</h2>
        <div class="pto-stage-sub">Нормализация ВОР в.д. + н.д., авторазметка ГЭСН и выгрузка .xlsx</div>
      </div>
      <div class="pto-stage-body">
        <div class="pto-stage-metrics">
          <div class="pto-stage-metric"><span>Строк ВОР</span><strong>${smetaCount||75} позиций</strong></div>
          <div class="pto-stage-metric"><span>Авторазметка ГЭСН</span><strong>${smetaCount?smetaCount-smetaRev:'По клику'}</strong></div>
          <div class="pto-stage-metric"><span>Сметчику</span><strong>${smetaCount?smetaRev:'Контроль расценок'}</strong></div>
          <div class="pto-stage-metric"><span>Формат импорта</span><strong>Excel .xlsx</strong></div>
        </div>
        <div class="pto-small">${smetaCount?'Таблица нормализована и готова к экспорту':'Нажмите «Открыть Смету» или скачайте .xlsx'}</div>
        <div class="pto-progress"><div style="width:${smetaCount?100:50}%"></div></div>
      </div>
      <div class="pto-stage-foot">
        <button type="button" class="pto-button primary cursor-interaction" data-page="smeta">Открыть Смету →</button>
        ${button(state.genBusy==='smeta'?'XLSX…':'Скачать .xlsx','export-smeta','',!!state.genBusy)}
      </div>
    </section>

    <section class="pto-stage-card" data-stage="4">
      <div class="pto-stage-head">
        <div class="pto-stage-top"><span class="pto-stage-num">Этап 4 · Очереди 1–2</span>${pill('Приоритет · MVP','green')}</div>
        <h2 class="pto-stage-title">Исполнительная (ИТД)</h2>
        <div class="pto-stage-sub">Парсер ВОР, архив ${archCount} файлов, 125 вкладок ИСХОДНИК и Акты №1–3</div>
      </div>
      <div class="pto-stage-body">
        <div class="pto-stage-metrics">
          <div class="pto-stage-metric"><span>Комплектность</span><strong>${packCount()} из ${totalPackItems()}</strong></div>
          <div class="pto-stage-metric"><span>Вкладки Excel</span><strong>${est.visible} из 125 (0 #REF!)</strong></div>
          <div class="pto-stage-metric"><span>Архив Z:\\</span><strong>${archCount} файлов</strong></div>
          <div class="pto-stage-metric"><span>Акты Word</span><strong>№1, №2, №3 ГРПШ</strong></div>
        </div>
        <div class="pto-small">Готовность комплекта ИТД: ${itdPct}%</div>
        <div class="pto-progress"><div style="width:${itdPct}%"></div></div>
      </div>
      <div class="pto-stage-foot">
        <button type="button" class="pto-button primary cursor-interaction" data-page="task">Открыть ПТО →</button>
        ${button(state.genBusy==='excel'?'XLS…':'Excel (.xlsx)','download-excel','',!!state.genBusy)}
        ${button(state.genBusy==='word-all'?'ZIP…':'Акты (.zip)','download-word-all','',!!state.genBusy)}
      </div>
    </section>
  </div>

  <div class="pto-split">
    <section class="pto-panel">
      <div class="pto-panel-head"><h2>Визуальные карты процесса (онлайн-холст)</h2>${pill('6 карт · SSE синхронизация','blue')}</div>
      <div class="pto-dash-maps-row">
        <div><div class="pto-row-title">Все 4 этапа (сквозной процесс)</div><div class="pto-row-desc">Вся компания от ИГИ до подписи ИТД на одной схеме</div></div>
        <button type="button" class="pto-button primary cursor-interaction" data-dash-map="prana-e2e">Открыть →</button>
      </div>
      <div class="pto-dash-maps-row">
        <div><div class="pto-row-title">Этап 1 · Проектирование (AutoCAD)</div><div class="pto-row-desc">ИГИ → трасса → профиль → STKS → ВОР → согласование</div></div>
        <button type="button" class="pto-button cursor-interaction" data-dash-map="prana-stage1-cad">Открыть →</button>
      </div>
      <div class="pto-dash-maps-row">
        <div><div class="pto-row-title">Этап 2 · Строительство (СМР)</div><div class="pto-row-desc">Поставка, 11 ГНБ, монтаж/сварка, съёмка и правка v4</div></div>
        <button type="button" class="pto-button cursor-interaction" data-dash-map="prana-stage2-smr">Открыть →</button>
      </div>
      <div class="pto-dash-maps-row">
        <div><div class="pto-row-title">Этап 3 · Осмечивание (ГРАНД-Смета)</div><div class="pto-row-desc">Нормализация ВОР, ГЭСН, конъюнктурный анализ и .gsfx</div></div>
        <button type="button" class="pto-button cursor-interaction" data-dash-map="prana-stage3-smeta">Открыть →</button>
      </div>
      <div class="pto-dash-maps-row">
        <div><div class="pto-row-title">Этап 4 · Сборка ИТД (объект 18/9/1)</div><div class="pto-row-desc">Детальная схема ПТО с PDF, 125 вкладками и Актами №1–3</div></div>
        <button type="button" class="pto-button cursor-interaction" data-dash-map="prana-itd-1891">Открыть →</button>
      </div>
      <div class="pto-dash-maps-row">
        <div><div class="pto-row-title">Этап 5 · Бухгалтерия и закрытие (КС-2/КС-3, УПД, 1С)</div><div class="pto-row-desc">УПД поставщиков, акты субподрядчиков, ЭДО и выгрузка в 1С</div></div>
        <button type="button" class="pto-button cursor-interaction" data-dash-map="prana-stage5-accounting">Открыть →</button>
      </div>
    </section>

    <section class="pto-panel">
      <div class="pto-panel-head"><h2>Контур ООО «ПРАНА» и финансы</h2>${pill('Zero-Cloud · On-Premise','green')}</div>
      <div class="pto-dash-maps-row">
        <div><div class="pto-row-title">Бухгалтерия · КС-2/КС-3, УПД и 1С</div><div class="pto-row-desc">${state.accounting?`Договор ${fmtRub(state.accounting.contractSum)} · УПД: ${(state.accounting.updItems||[]).length} · Субподряд: ${(state.accounting.subcontractors||[]).length}`:'Закрывающие акты, взаиморасчёты и выгрузка в 1С'}</div></div>
        <button type="button" class="pto-button primary cursor-interaction" data-page="accounting">Бухгалтерия →</button>
      </div>
      <div class="pto-dash-maps-row">
        <div><div class="pto-row-title">Живой архив сертификатов и паспортов</div><div class="pto-row-desc">Проиндексировано ${archCount} реальных файлов + загрузка новых PDF</div></div>
        <button type="button" class="pto-button cursor-interaction" data-page="archive">Архив →</button>
      </div>
      <div class="pto-dash-maps-row">
        <div><div class="pto-row-title">Локальный контур Z:\\ и вебхук Битрикс24</div><div class="pto-row-desc">Docker + синхронизация <code>\\fileserver</code> · принято задач Битрикс24: ${state.b24Tasks.length}</div></div>
        <button type="button" class="pto-button cursor-interaction" data-page="plan">План и ТЗ →</button>
      </div>
      <div class="pto-dash-maps-row">
        <div><div class="pto-row-title">Опросник для встречи и портфель объектов</div><div class="pto-row-desc">Заполнено ответов ТЗ: ${answeredQ} из 9 · объектов в списке: 3</div></div>
        <button type="button" class="pto-button cursor-interaction" data-page="projects">Объекты →</button>
      </div>
    </section>
  </div>`;
}

function renderCadPlanSvg(m){
  const pts=state.cad.points;
  const segs=state.cad.segments;
  const W=560,H=270,pad=24;
  const toSvgX=x=>pad+(x/260)*(W-pad*2);
  const toSvgY=y=>H-pad-(y/100)*(H-pad*2);
  let grid='';
  for(let gx=0;gx<=260;gx+=20){
    const sx=toSvgX(gx);
    grid+=`<line x1="${sx.toFixed(1)}" y1="${pad}" x2="${sx.toFixed(1)}" y2="${H-pad}" stroke="currentColor" stroke-opacity="0.09" stroke-width="1"/>`;
  }
  for(let gy=0;gy<=100;gy+=20){
    const sy=toSvgY(gy);
    grid+=`<line x1="${pad}" y1="${sy.toFixed(1)}" x2="${W-pad}" y2="${sy.toFixed(1)}" stroke="currentColor" stroke-opacity="0.09" stroke-width="1"/>`;
  }
  let lines='';
  for(let i=0;i<pts.length-1;i++){
    const x1=toSvgX(pts[i].x),y1=toSvgY(pts[i].y);
    const x2=toSvgX(pts[i+1].x),y2=toSvgY(pts[i+1].y);
    const isGnb=(segs[i]?.method==='gnb');
    const col=isGnb?'#d97706':'#2563eb';
    const mx=(x1+x2)/2,my=(y1+y2)/2;
    lines+=`<g class="pto-cad-seg-hit" data-cad-seg="${i}">
      <line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="transparent" stroke-width="16"/>
      <line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${col}" stroke-width="3.2" ${isGnb?'stroke-dasharray="7 4"':''} stroke-linecap="round"/>
      <rect x="${(mx-32).toFixed(1)}" y="${(my-18).toFixed(1)}" width="64" height="16" rx="4" fill="var(--pto-surface)" stroke="${col}" stroke-width="1"/>
      <text x="${mx.toFixed(1)}" y="${(my-7).toFixed(1)}" text-anchor="middle" font-size="9.5" font-weight="600" fill="${col}">${isGnb?'ГНБ':'Тр.'} ${m.segStats[i].len.toFixed(1)} м</text>
    </g>`;
  }
  let verts='';
  pts.forEach((p,i)=>{
    const cx=toSvgX(p.x),cy=toSvgY(p.y);
    verts+=`<g>
      <circle class="pto-cad-vertex" data-cad-vertex="${i}" cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="7.5" fill="#2563eb" stroke="#ffffff" stroke-width="2.2"/>
      <text x="${cx.toFixed(1)}" y="${(cy+20).toFixed(1)}" text-anchor="middle" font-size="9.5" font-weight="600" fill="var(--pto-ink)">Т${i+1}</text>
    </g>`;
  });
  return `<svg id="pto-cad-plan-svg" class="pto-cad-svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Интерактивный план трассы газопровода">
    ${grid}
    <text x="${pad}" y="15" font-size="10" fill="var(--pto-muted)">Сетка 20×20 м · Перетащите вершины Т1–Т${pts.length} или нажмите на участок для смены ГНБ / Траншея</text>
    ${lines}
    ${verts}
  </svg>`;
}

function renderCadProfileSvg(m){
  const pts=state.cad.points;
  const segs=state.cad.segments;
  const W=560,H=240,left=68,right=20,top=22,plotH=118;
  const totalL=Math.max(10,m.totalLen);
  const zs=[];
  pts.forEach(p=>{zs.push(p.groundZ,p.pipeZ);});
  const minZ=Math.min(...zs)-1.8;
  const maxZ=Math.max(...zs)+0.6;
  const toX=pk=>left+(pk/totalL)*(W-left-right);
  const toY=z=>top+((maxZ-z)/(maxZ-minZ))*plotH;

  const groundPts=pts.map((p,i)=>`${toX(m.pks[i]).toFixed(1)},${toY(p.groundZ).toFixed(1)}`).join(' ');
  const groundArea=`${left},${top+plotH} ${groundPts} ${toX(m.pks[pts.length-1]).toFixed(1)},${top+plotH}`;

  let pipeSvg='';
  for(let i=0;i<pts.length-1;i++){
    const pk1=m.pks[i],pk2=m.pks[i+1];
    const z1=pts[i].pipeZ,z2=pts[i+1].pipeZ;
    const isGnb=segs[i]?.method==='gnb';
    if(isGnb){
      const sag=segs[i]?.gnbExtraDepth||1.2;
      const dParts=[];
      for(let st=0;st<=8;st++){
        const t=st/8;
        const pk=pk1+(pk2-pk1)*t;
        const z=z1+(z2-z1)*t-4*sag*t*(1-t);
        dParts.push(`${st===0?'M':'L'}${toX(pk).toFixed(1)},${toY(z).toFixed(1)}`);
      }
      pipeSvg+=`<path d="${dParts.join(' ')}" fill="none" stroke="#d97706" stroke-width="2.8" stroke-dasharray="5 3"/>`;
    }else{
      pipeSvg+=`<line x1="${toX(pk1).toFixed(1)}" y1="${toY(z1).toFixed(1)}" x2="${toX(pk2).toFixed(1)}" y2="${toY(z2).toFixed(1)}" stroke="#2563eb" stroke-width="2.8"/>`;
    }
  }

  const bandY=top+plotH+6;
  const rowH=21;
  const labels=['Земля, м','Труба, м','Глубина','Пикетаж'];
  let tableSvg='';
  labels.forEach((lbl,ri)=>{
    const y=bandY+ri*rowH;
    tableSvg+=`<line x1="6" y1="${y}" x2="${W-right}" y2="${y}" stroke="currentColor" stroke-opacity="0.18"/>
      <text x="10" y="${y+14}" font-size="9" font-weight="600" fill="var(--pto-muted)">${lbl}</text>`;
  });
  tableSvg+=`<line x1="6" y1="${bandY+4*rowH}" x2="${W-right}" y2="${bandY+4*rowH}" stroke="currentColor" stroke-opacity="0.18"/>`;

  let vLines='';
  pts.forEach((p,i)=>{
    const x=toX(m.pks[i]);
    const depth=(p.groundZ-p.pipeZ).toFixed(2);
    vLines+=`<line x1="${x.toFixed(1)}" y1="${toY(p.groundZ).toFixed(1)}" x2="${x.toFixed(1)}" y2="${bandY+4*rowH}" stroke="currentColor" stroke-opacity="0.16" stroke-dasharray="2 2"/>
      <circle cx="${x.toFixed(1)}" cy="${toY(p.pipeZ).toFixed(1)}" r="3" fill="#2563eb"/>
      <text x="${x.toFixed(1)}" y="${bandY+14}" text-anchor="middle" font-size="8.5" fill="var(--pto-ink)">${p.groundZ.toFixed(1)}</text>
      <text x="${x.toFixed(1)}" y="${bandY+rowH+14}" text-anchor="middle" font-size="8.5" fill="#2563eb">${p.pipeZ.toFixed(1)}</text>
      <text x="${x.toFixed(1)}" y="${bandY+2*rowH+14}" text-anchor="middle" font-size="8.5" fill="var(--pto-muted)">${depth}</text>
      <text x="${x.toFixed(1)}" y="${bandY+3*rowH+14}" text-anchor="middle" font-size="8" font-weight="600" fill="var(--pto-ink)">${fmtPk(m.pks[i]).replace('ПК','')}</text>`;
  });

  return `<svg class="pto-profile-svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Автоматический продольный профиль газопровода">
    <text x="${left}" y="13" font-size="9.5" fill="var(--pto-muted)">Продольный профиль (автопересчёт) · Земля (зел.) / Труба ПЭ100 Ø${esc(state.cad.diameter)}×${esc(state.cad.wall)} / ГНБ (оранж.)</text>
    <polygon points="${groundArea}" fill="#16a34a" fill-opacity="0.08"/>
    <polyline points="${groundPts}" fill="none" stroke="#16a34a" stroke-width="2"/>
    ${vLines}
    ${pipeSvg}
    ${tableSvg}
  </svg>`;
}

function cad(){
  const m=computeCadMetrics();
  return `<div class="pto-heading"><div><div class="pto-eyebrow">ОЧЕРЕДЬ 5 · ЭТАП 1 · АВТОМАТИЗАЦИЯ ПРОЕКТИРОВАНИЯ (AUTOCAD)</div><h1>План трассы → автопрофиль, расчёт ВОР и экспорт DXF</h1><p class="pto-subtitle">Редактируйте план газопровода прямо в браузере — система мгновенно пересчитывает продольный профиль, земляные работы, спецификацию и формирует настоящий чертёж <code>.dxf</code> для AutoCAD / Civil 3D.</p></div>${pill(`Длина: ${m.totalLen} м · ГНБ: ${m.gnbCount}`,'blue')}</div>
  <div class="pto-cad-toolbar">
    <select class="pto-cad-select" data-cad-diam="1" aria-label="Диаметр трубы">
      <option value="63:5.8" ${state.cad.diameter==='63'?'selected':''}>ПЭ100 SDR11 Ø63 × 5,8 (ВД)</option>
      <option value="110:10.0" ${state.cad.diameter==='110'?'selected':''}>ПЭ100 SDR11 Ø110 × 10,0</option>
      <option value="160:14.6" ${state.cad.diameter==='160'?'selected':''}>ПЭ100 SDR11 Ø160 × 14,6 (НД)</option>
    </select>
    <label class="pto-small" style="display:inline-flex;align-items:center;gap:6px">Заложение: <strong id="pto-cad-depth-val">${state.cad.defaultDepth.toFixed(1)} м</strong><input type="range" min="0.8" max="2.5" step="0.1" value="${state.cad.defaultDepth}" data-cad-depth="1" style="width:90px;accent-color:var(--pto-blue)"></label>
    ${button('＋ Добавить поворот','cad-add-pt')}
    ${button('Сбросить 18/9/1','cad-reset')}
    ${button(state.genBusy==='dxf'?'Генерируем .dxf…':'Скачать чертёж AutoCAD (.dxf)','cad-export-dxf','primary',!!state.genBusy)}
  </div>
  ${m.warnings.length?`<div class="pto-callout amber" style="margin-bottom:12px">${m.warnings.map(esc).join('<br>')}</div>`:''}
  <div class="pto-kpis">${[['Общая длина, м',m.totalLen],['Проколы ГНБ',`${m.gnbCount} (${m.gnbLen} м)`],['Траншея, м',m.trenchLen],['Выемка грунта, м³',(m.mechExcav+m.manualExcav).toFixed(1)]].map(([t,n])=>`<div class="pto-kpi"><strong>${n}</strong><span>${t}</span></div>`).join('')}</div>
  <div class="pto-split">
    <section class="pto-panel">
      <div class="pto-panel-head"><h2>1. План трассы (перетащите точки Т1–Т${state.cad.points.length})</h2>${pill('Интерактивный','blue')}</div>
      <div class="pto-panel-body">
        <div class="pto-cad-canvas-wrap">${renderCadPlanSvg(m)}</div>
        <div class="pto-cad-seg-list">${m.segStats.map(s=>`<button type="button" class="pto-cad-seg-btn cursor-interaction" data-cad-seg="${s.index}" data-method="${s.method}">Т${s.index+1}–Т${s.index+2}: <strong>${s.method==='gnb'?'ГНБ':'Траншея'}</strong> (${s.len.toFixed(1)} м)</button>`).join('')}</div>
        <div class="pto-cad-hint">Нажмите на любую плашку участка или на линию на плане, чтобы переключить способ прокладки <strong>ГНБ ↔ Открытая траншея</strong>.</div>
      </div>
    </section>
    <section class="pto-panel">
      <div class="pto-panel-head"><h2>2. Автоматический продольный профиль</h2>${pill('М 1:1000 / 1:200','green')}</div>
      <div class="pto-panel-body">
        <div class="pto-cad-canvas-wrap">${renderCadProfileSvg(m)}</div>
        <div class="pto-cad-hint">Пикетаж (ПК), отметки земли/трубы, параболы проколов ГНБ и таблица профиля выгружаются на отдельные слои <code>TRASSA_PLAN</code>, <code>GNB_PLAN</code>, <code>PROFIL_PIPE</code>, <code>PROFIL_GROUND</code> в <code>.dxf</code>.</div>
      </div>
    </section>
  </div>
  <section class="pto-panel" style="margin-top:16px">
    <div class="pto-panel-head"><div><h2>3. Авто-ВОР и спецификация материалов (${m.vorRows.length} позиций)</h2><div class="pto-small">Пересчитывается автоматически при любом движении трассы · готов к передаче в смету и ПТО</div></div><div class="pto-actions" style="margin:0">${button('Передать ВОР в ГРАНД-Смету →','cad-to-smeta','primary')}${button('Передать в ПТО (сертификаты) →','cad-to-pto')}</div></div>
    <div class="pto-vor-table-wrap" style="max-height:300px;margin-top:0;border:0"><table class="pto-vor-table"><thead><tr><th>№</th><th>Раздел</th><th>Наименование работы / материала</th><th>Ед.</th><th>Кол-во</th></tr></thead><tbody>${m.vorRows.map(r=>`<tr><td>${esc(r.num)}</td><td>${esc(r.section)}</td><td><strong>${esc(r.name)}</strong></td><td>${esc(r.unit)}</td><td><strong>${esc(r.qty)}</strong></td></tr>`).join('')}</tbody></table></div>
  </section>`;
}

function smr(){
  const s=state.smr;
  if(!s)return `<div class="pto-panel"><div class="pto-panel-body"><p class="pto-small">Загружаем карточку факта СМР с сервера…</p></div></div>`;
  const gnbs=s.gnbCrossings||[];
  const doneCnt=gnbs.filter(g=>g.done).length;
  const doneMeters=Math.round(gnbs.filter(g=>g.done).reduce((a,g)=>a+Number(g.length||0),0)*10)/10;
  const totalMeters=Math.round(gnbs.reduce((a,g)=>a+Number(g.length||0),0)*10)/10;
  const photos=s.photos||[];
  return `<div class="pto-heading"><div><div class="pto-eyebrow">ОЧЕРЕДЬ 3 · ЭТАП 2 · СТРОИТЕЛЬСТВО И МОНТАЖ (СМР)</div><h1>Карточка факта СМР · ${esc(s.objectCode||state.projectCode)}</h1><p class="pto-subtitle">Единая форма для прораба и субподрядчиков: фактические партии труб, заводские номера ГРПШ, прогресс 11 проколов ГНБ, отклонения и фотофиксация со стройки.</p></div><span class="pto-pill green" id="pto-smr-status">${state.smrSync==='saving'?'Сохраняем…':'Сохранено на сервере'}</span></div>
  <div class="pto-kpis">${[['Выполнено ГНБ',`${doneCnt} / ${gnbs.length}`],['Протянуто ГНБ, м',`${doneMeters} / ${totalMeters}`],['Стыков ЗН / встык',`${s.jointsZn||0} / ${s.jointsButt||0}`],['Фото и накладных',photos.length]].map(([t,n])=>`<div class="pto-kpi"><strong>${n}</strong><span>${t}</span></div>`).join('')}</div>
  <div class="pto-split">
    <section class="pto-panel">
      <div class="pto-panel-head"><h2>Субподрядчики, партии материалов и сварка</h2>${pill('Автосохранение','blue')}</div>
      <div class="pto-panel-body">
        <div class="pto-form-grid">
          <label class="pto-field">Производитель работ (прораб)<input type="text" data-smr-field="foreman" value="${esc(s.foreman)}"></label>
          <label class="pto-field">Дата фактической поставки<input type="date" data-smr-field="deliveryDate" value="${esc(s.deliveryDate)}"></label>
          <label class="pto-field">Субподрядчик по сварке<input type="text" data-smr-field="weldingSub" value="${esc(s.weldingSub)}"></label>
          <label class="pto-field">Субподрядчик ГНБ<input type="text" data-smr-field="gnbSub" value="${esc(s.gnbSub)}"></label>
          <label class="pto-field">Партия трубы ПЭ Ø63<input type="text" data-smr-field="pe63Batch" value="${esc(s.pe63Batch)}"></label>
          <label class="pto-field">Партия трубы ПЭ Ø160<input type="text" data-smr-field="pe160Batch" value="${esc(s.pe160Batch)}"></label>
          <label class="pto-field">Зав. № ГРПШ (факт монтажа)<input type="text" data-smr-field="grpshSerial" value="${esc(s.grpshSerial)}"></label>
          <label class="pto-field">Регуляторы РДНК-400М<input type="text" data-smr-field="grpshRegulators" value="${esc(s.grpshRegulators)}"></label>
          <label class="pto-field">Стыки ПЭ с ЗН (шт.)<input type="number" data-smr-num="jointsZn" value="${Number(s.jointsZn||0)}"></label>
          <label class="pto-field">Стыки ПЭ встык (шт.)<input type="number" data-smr-num="jointsButt" value="${Number(s.jointsButt||0)}"></label>
          <label class="pto-field">Стыки стальные (шт.)<input type="number" data-smr-num="jointsSteel" value="${Number(s.jointsSteel||0)}"></label>
          <label class="pto-field">Стыки с РК / ВИК (шт.)<input type="number" data-smr-num="jointsRk" value="${Number(s.jointsRk||0)}"></label>
        </div>
        <label class="pto-field" style="margin-top:12px">Отклонения от проекта (для корректировки v4 после СМР)<textarea class="pto-textarea" data-smr-field="deviations">${esc(s.deviations)}</textarea></label>
      </div>
    </section>
    <section class="pto-panel">
      <div class="pto-panel-head"><h2>Контроль 11 переходов ГНБ (ИП Беспалов М.Н.)</h2>${pill(`${doneCnt} из ${gnbs.length}`,doneCnt===gnbs.length?'green':'amber')}</div>
      <div class="pto-panel-body">
        <div class="pto-progress" style="margin-bottom:12px" role="progressbar" aria-valuenow="${doneCnt}" aria-valuemin="0" aria-valuemax="${gnbs.length}"><div style="width:${gnbs.length?doneCnt/gnbs.length*100:0}%"></div></div>
        <div class="pto-smr-gnb-list">${gnbs.map((g,i)=>`<div class="pto-smr-gnb-row"><label><input type="checkbox" data-smr-gnb="${i}" ${g.done?'checked':''}><span><strong>${esc(g.label)}</strong></span></label><span>${pill(g.line,g.line==='ВД'?'blue':'amber')} <span class="pto-small">${g.length} м · h=${g.depth} м</span></span></div>`).join('')}</div>
      </div>
    </section>
  </div>
  <section class="pto-panel" style="margin-top:16px">
    <div class="pto-panel-head"><div><h2>Фотофиксация скрытых работ, бирки партий и накладные</h2><div class="pto-small">Файлы сохраняются на сервере и привязываются к объекту 18/9/1</div></div>${button(state.smrUploadBusy?'Загружаем…':'＋ Загрузить фото / накладную','smr-upload-photo','primary',state.smrUploadBusy)}</div>
    <div class="pto-panel-body">
      ${photos.length?`<div class="pto-photo-grid">${photos.map((ph,i)=>{const isImg=/^image\//i.test(ph.mime||'')||/\.(png|jpe?g|webp|gif)$/i.test(ph.name||'');return `<div class="pto-photo-card">${isImg?`<a href="${esc(ph.url)}" target="_blank" rel="noopener"><img class="pto-photo-thumb" src="${esc(ph.url)}" alt="${esc(ph.name)}"></a>`:`<a class="pto-photo-thumb" href="${esc(ph.url)}" target="_blank" rel="noopener">PDF / Файл ↗</a>`}<div class="pto-photo-meta"><a class="pto-photo-name" href="${esc(ph.url)}" target="_blank" rel="noopener" title="${esc(ph.name)}">${esc(ph.name)}</a><button type="button" class="pto-button ghost cursor-interaction" style="padding:2px 6px;min-height:22px" data-smr-del-photo="${i}" aria-label="Удалить файл">×</button></div></div>`;}).join('')}</div>`:`<div class="pto-small">Пока нет загруженных фото. Прикрепите фото траншеи, бирку бухты ПЭ, паспорт ГРПШ или накладную поставки — они сразу сохранятся на сервере.</div>`}
    </div>
  </section>
  <div class="pto-bottom"><span class="pto-small">Передача обновит дату поставки, зав. № ГРПШ и число переходов ГНБ в «Задача ПТО»</span>${button('Передать факт СМР в «Задача ПТО» →','smr-to-pto','primary')}</div>`;
}

function accounting(){
  const a=state.accounting;
  if(!a)return `<div class="pto-panel"><div class="pto-panel-body"><p class="pto-small">Загружаем данные бухгалтерии с сервера…</p></div></div>`;
  const upds=a.updItems||[];
  const subs=a.subcontractors||[];
  const updSum=upds.reduce((s,x)=>s+(Number(x.amount)||0),0);
  const subSum=subs.reduce((s,x)=>s+(Number(x.amount)||0),0);
  const totalCost=updSum+subSum;
  const contractSum=Number(a.contractSum)||0;
  const paidCustomer=Number(a.paidFromCustomer)||0;
  const margin=contractSum-totalCost;
  return `<div class="pto-heading"><div><div class="pto-eyebrow">БУХГАЛТЕРИЯ И ФИНАНСЫ · ООО «ПРАНА» · 1С / ЭДО</div><h1>Закрытие объекта ${esc(a.objectCode||state.projectCode)}</h1><p class="pto-subtitle">Контроль КС-2/КС-3 с заказчиком, входящие УПД поставщиков (даты для подбора паспортов в ПТО), расчёты с субподрядчиками и выгрузка в 1С.</p></div><div class="pto-actions" style="margin:0"><span class="pto-pill green" id="pto-acc-status">${state.accSync==='saving'?'Сохраняем…':'Сохранено на сервере'}</span>${button(state.genBusy==='accounting'?'Формируем .xlsx…':'Выгрузить для 1С (.xlsx)','export-accounting','primary',!!state.genBusy)}</div></div>

  <div class="pto-kpis">${[
    ['Договор с заказчиком',fmtRub(contractSum)],
    ['Поступило от заказчика',fmtRub(paidCustomer)],
    ['Затраты (УПД + субподряд)',fmtRub(totalCost)],
    ['Расчётная маржа объекта',fmtRub(margin)]
  ].map(([t,n])=>`<div class="pto-kpi"><strong>${n}</strong><span>${t}</span></div>`).join('')}</div>

  <div class="pto-split">
    <section class="pto-panel">
      <div class="pto-panel-head"><h2>Закрытие с заказчиком (КС-2, КС-3, ЭДО)</h2>${pill(esc(a.ksStatus||'В работе'),'blue')}</div>
      <div class="pto-panel-body">
        <div class="pto-form-grid">
          <label class="pto-field">Заказчик<input type="text" data-acc-field="customer" value="${esc(a.customer)}"></label>
          <label class="pto-field">Договор<input type="text" data-acc-field="contractNum" value="${esc(a.contractNum)}"></label>
          <label class="pto-field">Сумма договора (₽)<input type="number" data-acc-num="contractSum" value="${contractSum}"></label>
          <label class="pto-field">Получено (аванс / оплата, ₽)<input type="number" data-acc-num="paidFromCustomer" value="${paidCustomer}"></label>
          <label class="pto-field">Дата КС-2 / КС-3<input type="date" data-acc-field="ksDate" value="${esc(a.ksDate)}"></label>
          <label class="pto-field">Статус КС-2 / КС-3<select data-acc-field="ksStatus">${['Черновик','Подготовлены КС-2 / КС-3','Отправлены в ЭДО','Подписаны заказчиком','Оплачены полностью'].map(v=>`<option value="${v}" ${a.ksStatus===v?'selected':''}>${v}</option>`).join('')}</select></label>
          <label class="pto-field">Статус ЭДО (СБИС / Диадок)<select data-acc-field="edoStatus">${['Ожидает подписи ИТД','Отправлено в ЭДО','Подписано ЭЦП','Проведено в 1С'].map(v=>`<option value="${v}" ${a.edoStatus===v?'selected':''}>${v}</option>`).join('')}</select></label>
          <label class="pto-field">Учётная система<input type="text" data-acc-field="accountingSystem" value="${esc(a.accountingSystem)}"></label>
        </div>
        <label class="pto-field" style="margin-top:12px">Комментарий бухгалтерии<textarea class="pto-textarea" data-acc-field="notes">${esc(a.notes)}</textarea></label>
      </div>
    </section>

    <section class="pto-panel">
      <div class="pto-panel-head"><h2>Субподрядчики и акты выполненных работ</h2>${pill(fmtRub(subSum),'amber')}</div>
      <div class="pto-panel-body">
        <div class="pto-smr-gnb-list">${subs.map((sc,i)=>`<div class="pto-smr-gnb-row" style="flex-direction:column;align-items:stretch;gap:6px">
          <div style="display:flex;justify-content:space-between;gap:8px;align-items:center">
            <div><strong>${esc(sc.name)}</strong><div class="pto-small">${esc(sc.work)} · ${esc(sc.actNum)} от ${fmt(sc.actDate)}</div></div>
            <strong>${fmtRub(sc.amount)}</strong>
          </div>
          <div style="display:flex;gap:14px;flex-wrap:wrap;font-size:11.5px">
            <label style="flex:0 0 auto"><input type="checkbox" data-acc-sub="${i}:actSigned" ${sc.actSigned?'checked':''}> Акт подписан</label>
            <label style="flex:0 0 auto"><input type="checkbox" data-acc-sub="${i}:paid" ${sc.paid?'checked':''}> Оплачено (сч. 60)</label>
            ${sc.paid?pill('Оплачено','green'):sc.actSigned?pill('К оплате','amber'):pill('В работе','blue')}
          </div>
        </div>`).join('')}</div>
      </div>
    </section>
  </div>

  <section class="pto-panel" style="margin-top:16px">
    <div class="pto-panel-head"><div><h2>Входящие УПД поставщиков (источник дат закупки для ПТО)</h2><div class="pto-small">Нажмите «Дата → в ПТО», чтобы сразу подобрать паспорта партий и сертификаты на дату УПД</div></div>${pill(fmtRub(updSum),'blue')}</div>
    <div class="pto-vor-table-wrap" style="max-height:360px;margin-top:0;border:0">
      <table class="pto-vor-table">
        <thead><tr><th>Документ</th><th>Дата</th><th>Поставщик и материалы</th><th>Сумма</th><th>Оплата</th><th>Связь с ПТО</th></tr></thead>
        <tbody>${upds.map((u,i)=>`<tr>
          <td><strong>${esc(u.docNum)}</strong></td>
          <td>${fmt(u.date)}</td>
          <td><strong>${esc(u.supplier)}</strong><div class="pto-small">${esc(u.material)}</div></td>
          <td><strong>${fmtRub(u.amount)}</strong></td>
          <td><label style="display:inline-flex;align-items:center;gap:5px;cursor:pointer"><input type="checkbox" data-acc-upd-paid="${i}" ${u.paid?'checked':''}>${u.paid?pill('Оплачен','green'):pill('К оплате','amber')}</label></td>
          <td><button type="button" class="pto-button ghost cursor-interaction" style="padding:4px 8px;font-size:11px" data-acc-sync-date="${esc(u.date)}">Дата → в ПТО</button></td>
        </tr>`).join('')}</tbody>
      </table>
    </div>
    <div class="pto-panel-body" style="border-top:1px solid var(--pto-line)">
      <div class="pto-form-grid" style="grid-template-columns:1.2fr .8fr .8fr 1.6fr .8fr auto;align-items:end">
        <label class="pto-field">Поставщик<input type="text" id="pto-upd-sup" placeholder="ООО «Полипластик»"></label>
        <label class="pto-field">№ УПД<input type="text" id="pto-upd-num" placeholder="УПД №501"></label>
        <label class="pto-field">Дата<input type="date" id="pto-upd-date" value="${state.purchaseDate}"></label>
        <label class="pto-field">Материалы<input type="text" id="pto-upd-mat" placeholder="Трубы / фитинги / арматура"></label>
        <label class="pto-field">Сумма, ₽<input type="number" id="pto-upd-amt" placeholder="50000"></label>
        ${button('＋ Добавить УПД','acc-add-upd','primary')}
      </div>
    </div>
  </section>

  <div class="pto-bottom"><span class="pto-small">Синхронизировано с Этапом 3 (Смета) и Этапом 4 (ИТД ПТО)</span><div class="pto-actions" style="margin:0"><button type="button" class="pto-button cursor-interaction" data-dash-map="prana-stage5-accounting">Открыть карту Бухгалтерии →</button>${button(state.genBusy==='accounting'?'Формируем .xlsx…':'Выгрузить для 1С (.xlsx)','export-accounting','primary',!!state.genBusy)}</div></div>`;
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
smrPhotoInput.addEventListener('change',()=>{const fs=[...(smrPhotoInput.files||[])];smrPhotoInput.value='';if(fs.length)uploadSmrPhotos(fs);});

// Interactive CAD vertex drag & segment toggle on SVG plan
let cadDragIdx=-1;
main.addEventListener('pointerdown',e=>{
  if(state.page!=='cad')return;
  const v=e.target.closest('[data-cad-vertex]');
  if(v){
    cadDragIdx=Number(v.dataset.cadVertex);
    main.setPointerCapture(e.pointerId);
    e.preventDefault();
    return;
  }
  const seg=e.target.closest('g[data-cad-seg]');
  if(seg){
    const idx=Number(seg.dataset.cadSeg);
    if(state.cad.segments[idx]){
      state.cad.segments[idx].method=state.cad.segments[idx].method==='gnb'?'trench':'gnb';
      render();
    }
  }
});
main.addEventListener('pointermove',e=>{
  if(cadDragIdx<0||state.page!=='cad')return;
  const svg=main.querySelector('#pto-cad-plan-svg');
  if(!svg)return;
  const rect=svg.getBoundingClientRect();
  if(!rect.width||!rect.height)return;
  const W=560,H=270,pad=24;
  const sx=(e.clientX-rect.left)/rect.width*W;
  const sy=(e.clientY-rect.top)/rect.height*H;
  const x=Math.max(4,Math.min(256,((sx-pad)/(W-pad*2))*260));
  const y=Math.max(4,Math.min(96,((H-pad-sy)/(H-pad*2))*100));
  const pt=state.cad.points[cadDragIdx];
  if(pt){
    pt.x=Math.round(x*10)/10;
    pt.y=Math.round(y*10)/10;
    render();
  }
});
main.addEventListener('pointerup',()=>{cadDragIdx=-1;});
main.addEventListener('pointercancel',()=>{cadDragIdx=-1;});

root.addEventListener('click',e=>{
  const target=e.target.closest('button');if(!target)return;
  if(target.dataset.dashMap){
    const mapId=target.dataset.dashMap;
    if(typeof root.rvOpenMap==='function')root.rvOpenMap(mapId);
    else{state.page='logic';render();}
    return;
  }
  if(target.dataset.page){state.page=target.dataset.page;if(state.page==='smr'&&!state.smr)loadSmrFromServer();if(state.page==='accounting'&&!state.accounting)loadAccountingFromServer();render();return;}
  if(target.dataset.accSyncDate){
    state.purchaseDate=target.dataset.accSyncDate;
    invalidate();
    state.page='task';
    state.tab='certs';
    render();
    runLiveMatch(false);
    notify(`Дата УПД (${fmt(state.purchaseDate)}) передана в «Задача ПТО» — запущен переподбор сертификатов и паспортов.`);
    return;
  }
  if(target.dataset.cadSeg!==undefined){
    const idx=Number(target.dataset.cadSeg);
    if(state.cad.segments[idx]){
      state.cad.segments[idx].method=state.cad.segments[idx].method==='gnb'?'trench':'gnb';
      render();
    }
    return;
  }
  if(target.dataset.smrDelPhoto!==undefined&&state.smr){
    const idx=Number(target.dataset.smrDelPhoto);
    state.smr.photos.splice(idx,1);
    scheduleSmrSave();
    render();
    return;
  }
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
  if(action==='cad-export-dxf'){exportCadDxf();return;}
  if(action==='cad-to-smeta'){sendCadToSmeta();return;}
  if(action==='cad-to-pto'){sendCadToPto();return;}
  if(action==='cad-add-pt'){
    const pts=state.cad.points;
    const last=pts[pts.length-1];
    const nx=Math.min(254,last.x+16);
    const ny=Math.max(12,Math.min(88,last.y+(pts.length%2?-14:14)));
    const gz=Math.round((last.groundZ+(pts.length%2?-0.3:0.2))*10)/10;
    pts.push({x:nx,y:ny,groundZ:gz,pipeZ:Math.round((gz-state.cad.defaultDepth)*10)/10});
    state.cad.segments.push({method:'trench',gnbExtraDepth:1.2});
    render();
    return;
  }
  if(action==='cad-reset'){state.cad=defaultCadTemplate();render();notify('План трассы сброшен к эталону 18/9/1.');return;}
  if(action==='smr-upload-photo'){smrPhotoInput.click();return;}
  if(action==='smr-to-pto'){sendSmrToPto();return;}
  if(action==='export-accounting'){exportAccountingXlsx();return;}
  if(action==='acc-add-upd'&&state.accounting){
    const sup=root.querySelector('#pto-upd-sup')?.value.trim();
    const num=root.querySelector('#pto-upd-num')?.value.trim()||'УПД б/н';
    const dt=root.querySelector('#pto-upd-date')?.value||state.purchaseDate;
    const mat=root.querySelector('#pto-upd-mat')?.value.trim()||'Материалы по объекту';
    const amt=Number(root.querySelector('#pto-upd-amt')?.value)||0;
    if(!sup){notify('Укажите поставщика для добавления УПД.');return;}
    state.accounting.updItems=state.accounting.updItems||[];
    state.accounting.updItems.unshift({id:'u-'+Date.now().toString(36),supplier:sup,docNum:num,date:dt,material:mat,amount:amt,paid:false});
    scheduleAccountingSave();
    render();
    notify(`Добавлен ${num} (${sup}) на ${fmtRub(amt)}.`);
    return;
  }
  if(action==='test-b24'){sendTestBitrixWebhook();return;}
  if(action==='handoff'){if(!state.fullItdChecked)return;state.handed=true;render();notify('Отмечено завершение задачи ПТО и передача комплекта на подпись.');return;}
});

root.addEventListener('change',e=>{
  const t=e.target;
  if(t.dataset.cadDiam){
    const [d,w]=t.value.split(':');
    state.cad.diameter=d;state.cad.wall=w;
    render();
    return;
  }
  if(t.dataset.cadDepth){
    const d=Number(t.value);
    state.cad.defaultDepth=d;
    state.cad.points.forEach(p=>{p.pipeZ=Math.round((p.groundZ-d)*100)/100;});
    render();
    return;
  }
  if(t.dataset.smrGnb!==undefined&&state.smr){
    const idx=Number(t.dataset.smrGnb);
    if(state.smr.gnbCrossings?.[idx]){
      state.smr.gnbCrossings[idx].done=t.checked;
      scheduleSmrSave();
      render();
    }
    return;
  }
  if(t.dataset.accField&&state.accounting){state.accounting[t.dataset.accField]=t.value;scheduleAccountingSave();render();return;}
  if(t.dataset.accSub&&state.accounting){
    const [idx,key]=t.dataset.accSub.split(':');
    if(state.accounting.subcontractors?.[Number(idx)]){
      state.accounting.subcontractors[Number(idx)][key]=t.checked;
      scheduleAccountingSave();
      render();
    }
    return;
  }
  if(t.dataset.accUpdPaid!==undefined&&state.accounting){
    const idx=Number(t.dataset.accUpdPaid);
    if(state.accounting.updItems?.[idx]){
      state.accounting.updItems[idx].paid=t.checked;
      scheduleAccountingSave();
      render();
    }
    return;
  }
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
  if(t.dataset.cadDepth){
    const d=Number(t.value);
    const lbl=root.querySelector('#pto-cad-depth-val');
    if(lbl)lbl.textContent=`${d.toFixed(1)} м`;
    return;
  }
  if(t.dataset.smrField&&state.smr){state.smr[t.dataset.smrField]=t.value;scheduleSmrSave();return;}
  if(t.dataset.smrNum&&state.smr){state.smr[t.dataset.smrNum]=Number(t.value)||0;scheduleSmrSave();return;}
  if(t.dataset.accField&&state.accounting){state.accounting[t.dataset.accField]=t.value;scheduleAccountingSave();return;}
  if(t.dataset.accNum&&state.accounting){state.accounting[t.dataset.accNum]=Number(t.value)||0;scheduleAccountingSave();return;}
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
loadSmrFromServer();
loadAccountingFromServer();
render();
})();
