import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';

const BASE = 'https://prana-org.pro';
const PRANA_DIR = path.join(os.homedir(), 'Desktop', 'прана');

async function uploadPdf(relPath, nodeId) {
  const fullPath = path.join(PRANA_DIR, relPath);
  const name = path.basename(fullPath);
  const buf = fs.readFileSync(fullPath);
  const res = await fetch(`${BASE}/api/files`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/pdf',
      'X-File-Name': encodeURIComponent(name),
      'X-Node-Id': nodeId,
    },
    body: buf,
  });
  if (!res.ok) throw new Error(`Upload failed for ${name}: HTTP ${res.status}`);
  const data = await res.json();
  console.log(`Uploaded ${name} -> ${data.doc.id} (${Math.round(data.doc.size / 1024)} KB)`);
  return data.doc;
}

async function upsertMap(id, name, state) {
  const listRes = await fetch(`${BASE}/api/maps`);
  const { maps } = await listRes.json();
  const exists = maps.some((m) => m.id === id);
  if (!exists) {
    const res = await fetch(`${BASE}/api/maps`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, name, state }),
    });
    if (!res.ok) throw new Error(`Create map ${id} failed: ${await res.text()}`);
    console.log(`Created map ${id} (${name})`);
  } else {
    await fetch(`${BASE}/api/maps/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name }),
    });
    const res = await fetch(`${BASE}/api/state?map=${encodeURIComponent(id)}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ state }),
    });
    if (!res.ok) throw new Error(`Update map ${id} failed: ${await res.text()}`);
    console.log(`Updated map ${id} (${name})`);
  }
}

const sub = (id, title, done = false) => ({ id, title, done });

async function main() {
  const vorVd = await uploadPdf('Проектная документацию по объекту/ВОР в.д..pdf', 'vor');
  const vorNd = await uploadPdf('Проектная документацию по объекту/ВОР н.д..pdf', 'vor');
  const actVer1 = await uploadPdf('Фактический комплект исполнительной документации/Акт верификации №1.pdf', 'word_acts');
  const actVer2 = await uploadPdf('Фактический комплект исполнительной документации/Акт верификации №2.pdf', 'word_acts');
  const actVer3 = await uploadPdf('Фактический комплект исполнительной документации/Акт верификации №3 ГРПШ.pdf', 'word_acts');
  const actVik = await uploadPdf('Фактический комплект исполнительной документации/Акт ВИК 18-9-1.pdf', 'word_acts');

  // Map 1: End-to-End 4 company stages + 6 automation queues
  const e2eState = {
    schema: 2,
    revision: '0.6',
    zones: [
      { id: 'z-stage1', title: 'Этап 1 · Проектирование (AutoCAD)', subtitle: 'ИГИ → трасса → профиль → ВОР и спецификация', x: 16, y: 18, w: 300, h: 520, color: 'slate' },
      { id: 'z-stage2', title: 'Этап 2 · Строительство (СМР)', subtitle: 'Монтаж, 11 ГНБ, фактические партии и корректировка v4', x: 344, y: 18, w: 300, h: 520, color: 'amber' },
      { id: 'z-stage3', title: 'Этап 3 · Осмечивание (ГРАНД-Смета)', subtitle: 'Расчёт смет по факту ВОР и спецификации', x: 672, y: 18, w: 300, h: 520, color: 'amber' },
      { id: 'z-stage4', title: 'Этап 4 · Исполнительная документация (ПТО)', subtitle: 'Приоритет пилота: Очередь 1 → Очередь 2', x: 1000, y: 18, w: 600, h: 520, color: 'green' },
    ],
    nodes: [
      {
        id: 'e2e_igi',
        title: '1.1 ИГИ и план трассы',
        description: 'Инженерно-геодезические изыскания и отрисовка трассы газопровода в AutoCAD.',
        input: 'Топосъёмка (ИГИ), ТУ, адрес участка',
        output: 'Согласованный план трассы (DWG)',
        owner: 'Проектировщик',
        truth: 'confirmed',
        queue: 'manual',
        x: 56, y: 84,
        docs: [],
        subprocesses: [
          sub('s1', 'Загрузка ИГИ в AutoCAD', true),
          sub('s2', 'Выбор трассы ВД / НД и точки ГРПШ', true),
          sub('s3', 'Первичное согласование проекта', true),
        ],
      },
      {
        id: 'e2e_cad_auto',
        title: '1.2 Профиль, расчёт, ВОР и спец.',
        description: 'Формирование продольного профиля, гидравлики (STKS), земляных работ и ВОР.',
        input: 'План трассы (DWG), параметры труб и ГНБ',
        output: 'Проект PDF/DWG, ВОР в.д./н.д., спецификация',
        owner: 'Проектировщик / ГИП',
        truth: 'confirmed',
        queue: 'q5',
        x: 56, y: 312,
        docs: [vorVd, vorNd],
        subprocesses: [
          sub('s4', 'Продольный профиль и пикетаж'),
          sub('s5', 'Расчёт земляных работ в.д. / н.д. (Excel)'),
          sub('s6', 'Гидравлический расчёт (.stks)'),
          sub('s7', 'Выгрузка ВОР и спецификации'),
        ],
      },
      {
        id: 'e2e_smr',
        title: '2.1 СМР и фиксация факта',
        description: 'Прокладка подземки/надземки ВД и НД, 11 ГНБ, монтаж ГРПШ и сварка.',
        input: 'Согласованный проект, материалы, приказы',
        output: 'Фактические объёмы, номера партий, исполнительная съёмка',
        owner: 'Прораб · ИП Шевченко · ИП Беспалов',
        truth: 'confirmed',
        queue: 'q3',
        x: 384, y: 84,
        docs: [],
        subprocesses: [
          sub('s8', 'Фиксация партий труб, фитингов и зав. № ГРПШ'),
          sub('s9', 'Данные по 11 переходам ГНБ и сварным швам'),
          sub('s10', 'Фотоотчёт и отклонения от проекта'),
        ],
      },
      {
        id: 'e2e_v4',
        title: '2.2 Корректировка v4 после СМР',
        description: 'Внесение фактических изменений в проект и повторное согласование.',
        input: 'Фактические данные после СМР',
        output: 'Папка v4 после СМР + дата повторного согласования',
        owner: 'Проектировщик',
        truth: 'confirmed',
        queue: 'manual',
        x: 384, y: 312,
        docs: [vorVd, vorNd],
        subprocesses: [
          sub('s11', 'Правка 18_9_1.dwg и выпуск PDF'),
          sub('s12', 'Обновление ВОР в.д. и ВОР н.д.'),
          sub('s13', 'Постановка задачи ПТО в Битрикс24'),
        ],
      },
      {
        id: 'e2e_smeta',
        title: '3.1 Подготовка данных и ГРАНД-Смета',
        description: 'Нормализация позиций ВОР/спецификации и составление сметы в ГРАНД-Смете.',
        input: 'Скорректированные ВОР в.д./н.д. и спецификация (v4)',
        output: 'Сметная документация в ГРАНД-Смете',
        owner: 'Инженер-сметчик',
        truth: 'confirmed',
        queue: 'q4',
        x: 712, y: 196,
        docs: [vorVd, vorNd],
        subprocesses: [
          sub('s14', 'Нормализация наименований и ед. изм.'),
          sub('s15', 'Сопоставление со справочником расценок'),
          sub('s16', 'Импорт/загрузка и проверка сметчиком'),
        ],
      },
      {
        id: 'e2e_itd_b1',
        title: '4.1 1-й блок ИТД + ИСХОДНИК',
        description: 'Подбор пар «сертификат + паспорт партии», контроль комплектности и заполнение ИСХОДНИК.',
        input: 'v4 после СМР, ВОР, архив Z:\\ (115+ файлов), даты',
        output: 'Заполненный ИСХОДНИК + Акты верификации №1–3',
        owner: 'Инженер ПТО',
        truth: 'confirmed',
        queue: 'q1',
        x: 1036, y: 84,
        docs: [actVer1, actVer2, actVer3],
        subprocesses: [
          sub('s17', 'Разбор ВОР и 5 контуров (ВД, НД, ГРПШ)'),
          sub('s18', 'Подбор пары: Сертификат ГАЗСЕРТ + Паспорт партии'),
          sub('s19', 'Заполнение листа ИСХОДНИК (373 строки)'),
          sub('s20', 'Заполнение Word: Акты верификации №1–3'),
        ],
      },
      {
        id: 'e2e_itd_b2',
        title: '4.2 Акты, журналы и схемы (2-й блок)',
        description: 'Отбор нужных вкладок из 125 листов Excel без #REF!, Акт ВИК и схемы DWG→PDF.',
        input: 'Заполненный ИСХОДНИК, данные 11 ГНБ, сварка',
        output: 'Полный комплект ИТД (2 экз. PDF + печать)',
        owner: 'Инженер ПТО',
        truth: 'confirmed',
        queue: 'q2',
        x: 1036, y: 312,
        docs: [actVik],
        subprocesses: [
          sub('s21', 'Формирование 5 стройпаспортов и АЗСО'),
          sub('s22', 'Генерация 11 комплектов ГНБ (77 листов)'),
          sub('s23', 'Журналы ЖСв1–2, ОЖР0–6 и Акт ВИК'),
          sub('s24', 'Исполнительная схема + Схема сварки'),
        ],
      },
      {
        id: 'e2e_sign',
        title: '4.3 Закрытие Битрикс24 и подпись',
        description: 'Проверка комплекта, закрытие задачи ПТО и передача на подпись в Газпром.',
        input: 'Готовый PDF + бумажный комплект (2 экз.)',
        output: 'Подписанная ИТД в инстанциях',
        owner: 'ПТО · ГИП · Заказчик',
        truth: 'confirmed',
        queue: 'manual',
        x: 1344, y: 196,
        docs: [],
        subprocesses: [
          sub('s25', 'Завершение задачи ПТО в Битрикс24'),
          sub('s26', 'Передача в филиал Газпром (г. Маркс / №8 Энгельс)'),
        ],
      },
    ],
    edges: [
      { id: 'ee1', from: 'e2e_igi', to: 'e2e_cad_auto', type: 'data', note: 'План трассы → расчёт, профиль и ВОР', status: 'agreed', truth: 'confirmed', origin: 'proposal' },
      { id: 'ee2', from: 'e2e_cad_auto', to: 'e2e_smr', type: 'order', note: 'Согласованный проект передаётся в СМР', status: 'agreed', truth: 'confirmed', origin: 'proposal' },
      { id: 'ee3', from: 'e2e_smr', to: 'e2e_v4', type: 'data', note: 'Фактические изменения и партии материалов', status: 'agreed', truth: 'confirmed', origin: 'proposal' },
      { id: 'ee4', from: 'e2e_v4', to: 'e2e_smeta', type: 'data', note: 'Скорректированные ВОР и спецификация в осмечивание', status: 'agreed', truth: 'confirmed', origin: 'proposal' },
      { id: 'ee5', from: 'e2e_v4', to: 'e2e_itd_b1', type: 'data', note: 'Дата повторного согласования → задача ПТО в Битрикс24', status: 'agreed', truth: 'confirmed', origin: 'proposal' },
      { id: 'ee6', from: 'e2e_itd_b1', to: 'e2e_itd_b2', type: 'data', note: 'Заполненный ИСХОДНИК питает формулами 125 вкладок', status: 'agreed', truth: 'confirmed', origin: 'proposal' },
      { id: 'ee7', from: 'e2e_itd_b2', to: 'e2e_sign', type: 'order', note: 'Полный комплект ИТД (1-й + 2-й блоки) готов к передаче', status: 'agreed', truth: 'confirmed', origin: 'proposal' },
    ],
    groups: [],
    comments: [],
    notes: [
      {
        id: 'n-e2e-1',
        text: 'Точка входа пилота (Очередь 1): блок 4.1 — быстрый проверяемый эффект на реальном объекте 18/9/1 без вмешательства в инженерные решения CAD.',
        color: 'green',
        x: 1344,
        y: 392,
        created: 'Эталон ООО «ПРАНА»',
      },
    ],
  };

  // Map 2: Detailed Stage 4 ITD assembly for real object 18/9/1
  const itdState = {
    schema: 2,
    revision: '0.6',
    zones: [
      { id: 'z-s1', title: '1. Старт и вход (Битрикс24 + Z:\\)', subtitle: 'Триггер сборки после v4 и повторного согласования', x: 16, y: 18, w: 300, h: 560, color: 'slate' },
      { id: 'z-s2', title: '2. Очередь 1 · ИСХОДНИК и сертификаты', subtitle: 'Автоподбор пар «сертификат + паспорт», контроль комплектности', x: 344, y: 18, w: 620, h: 560, color: 'green' },
      { id: 'z-s3', title: '3. Очередь 2 · Акты, журналы, Word и DWG', subtitle: '125 вкладок без #REF!, Акты верификации №1–3, Акт ВИК', x: 992, y: 18, w: 300, h: 560, color: 'blue' },
      { id: 'z-s4', title: '4. Выпуск и подпись', subtitle: 'PDF, печать 2 экз., закрытие Битрикс24', x: 1320, y: 18, w: 290, h: 560, color: 'amber' },
    ],
    nodes: [
      {
        id: 'itd_b24',
        title: '1. Задача ПТО в Битрикс24',
        description: 'Проектировщик фиксирует дату повторного согласования (№2666 от 30.03.2026) и ставит задачу ПТО.',
        input: 'Папка v4 после СМР на Z:\\ (\\fileserver)',
        output: 'Активная задача ПТО + ссылка на папку объекта',
        owner: 'Проектировщик',
        truth: 'confirmed',
        queue: 'manual',
        x: 56, y: 84,
        docs: [],
        subprocesses: [
          sub('i1', 'Проверка наличия v4 после СМР', true),
          sub('i2', 'Дата повторного согласования №2666', true),
          sub('i3', 'Создание задачи в Битрикс24'),
        ],
      },
      {
        id: 'itd_vor',
        title: '2. Разбор проекта и ВОР в.д./н.д.',
        description: 'Определение 5 контуров (под/над ВД, ГРПШ, под/над НД), перечня материалов и 11 ГНБ.',
        input: '18_9_1 Маркс Дорожная зу8.pdf, ВОР в.д..pdf, ВОР н.д..pdf',
        output: 'Структурированный перечень материалов и объёмов',
        owner: 'Инженер ПТО',
        truth: 'confirmed',
        queue: 'q1',
        x: 56, y: 326,
        docs: [vorVd, vorNd],
        subprocesses: [
          sub('i4', 'Подземка ВД: ПЭ100 Ø63 (248,2 м) + 6 ГНБ'),
          sub('i5', 'Подземка НД: ПЭ100 Ø160 (255,3 м) + 5 ГНБ'),
          sub('i6', 'ГРПШ-РДНК-400М зав. №051351 (ООО «Эльтон»)'),
          sub('i7', 'Надземка ВД и НД (сталь Ø57 / Ø159)'),
        ],
      },
      {
        id: 'itd_dates',
        title: '3. Контрольные даты и стороны',
        description: 'Сверка дат разрешения и закупки, реквизитов заказчика, субподрядчиков и приказов НОСТРОЙ/НОПРИЗ.',
        input: 'Разрешение на стр-во, приказы, накладные поставки',
        output: 'Блок реквизитов (строки 1–30 ИСХОДНИК)',
        owner: 'Инженер ПТО',
        truth: 'confirmed',
        queue: 'q1',
        x: 382, y: 84,
        docs: [],
        subprocesses: [
          sub('i8', 'Заказчик: ПАО «Газпром газораспределение СО»'),
          sub('i9', 'Генподрядчик: ООО «ПРАНА» (ГИП, Стройконтроль)'),
          sub('i10', 'Субподрядчики: ИП Шевченко (сварка), ИП Беспалов (ГНБ)'),
        ],
      },
      {
        id: 'itd_certs',
        title: '4. Подбор пар «Сертификат + Паспорт»',
        description: 'Поиск в архиве (1. Трубы ПЭ, 9. Фитинги ПЭ эл.св и др.) по ГОСТ, диаметру и датам.',
        input: 'Перечень из ВОР + контрольные даты + архив Z:\\',
        output: 'Подобранные пары документов + список недостающих',
        owner: 'ИИ-подбор + Инженер ПТО',
        truth: 'confirmed',
        queue: 'q1',
        x: 382, y: 326,
        docs: [],
        subprocesses: [
          sub('i11', 'Сертификат ГАЗСЕРТ/ЕАЭС (проверка срока действия)'),
          sub('i12', 'Паспорт конкретной партии (проверка даты поставки)'),
          sub('i13', 'Отлов конфликтов (напр. отвод Ø160: H.00211 vs Н.00466)'),
          sub('i14', 'Контроль паспорта ГРПШ и регуляторов'),
        ],
      },
      {
        id: 'itd_ishodnik',
        title: '5. Заполнение ИСХОДНИК (Excel)',
        description: 'Внесение реквизитов, 5 контуров, материалов и номеров сертификатов в лист ИСХОДНИК (373 строки).',
        input: 'Подтверждённые реквизиты, даты и сертификаты',
        output: 'Заполненный лист ИСХОДНИК без ошибок',
        owner: 'Инженер ПТО',
        truth: 'confirmed',
        queue: 'q1',
        x: 704, y: 204,
        docs: [],
        subprocesses: [
          sub('i15', 'Реквизиты объекта и комиссия АЗСО/АОСР'),
          sub('i16', 'Сертификаты подземка/надземка ВД, НД и ГРПШ'),
          sub('i17', 'Параметры 11 переходов ГНБ (пикетаж, длина)'),
        ],
      },
      {
        id: 'itd_excel_tabs',
        title: '6. Отбор 125 вкладок и журналы',
        description: 'Формирование нужных стройпаспортов, 11 ГНБ, АОСР, ЖСв1–2, ОЖР0–6 без поломок #REF!.',
        input: 'Заполненный ИСХОДНИК',
        output: 'Готовая книга ИТД → 18_9_1 ИТД Новая.pdf',
        owner: 'Инженер ПТО',
        truth: 'confirmed',
        queue: 'q2',
        x: 1028, y: 84,
        docs: [],
        subprocesses: [
          sub('i18', '5 строительных паспортов + АЗСО'),
          sub('i19', '11 комплектов ГНБ (77 листов)'),
          sub('i20', 'Защита от #REF! при исключении лишних вкладок'),
        ],
      },
      {
        id: 'itd_word_dwg',
        title: '7. Внешние Word-акты и DWG-схемы',
        description: 'Подготовка документов вне Excel: Акты верификации №1–3, Акт ВИК, Исполнительная и Схема сварки.',
        input: 'Реквизиты из ИСХОДНИК, DWG-схемы',
        output: 'PDF: Акты верификации №1–3, Акт ВИК, 2 схемы',
        owner: 'Инженер ПТО',
        truth: 'confirmed',
        queue: 'q1',
        x: 1028, y: 326,
        docs: [actVer1, actVer2, actVer3, actVik],
        subprocesses: [
          sub('i21', 'Акт верификации №1 и №2 (СТО Газпром 2.19-2020)'),
          sub('i22', 'Акт верификации №3 ГРПШ (зав. №051351)'),
          sub('i23', 'Акт ВИК 18-9-1 (Word → PDF)'),
          sub('i24', 'Исполнительная схема + Схема сварки (DWG → PDF)'),
        ],
      },
      {
        id: 'itd_release',
        title: '8. Выпуск PDF, печать и подпись',
        description: 'Сборка финальной папки ИТД, печать 2 экз., закрытие задачи в Битрикс24 и передача в Газпром.',
        input: 'Полный комплект ИТД (PDF + сканы 1-го блока)',
        output: 'Закрытая задача Битрикс24 + папка на подпись',
        owner: 'Инженер ПТО · ГИП',
        truth: 'confirmed',
        queue: 'manual',
        x: 1356, y: 204,
        docs: [],
        subprocesses: [
          sub('i25', 'Вывод книги Excel и актов в PDF'),
          sub('i26', 'Печать 2 экз. комплекта ИТД'),
          sub('i27', 'Закрытие задачи ПТО в Битрикс24'),
          sub('i28', 'Передача на подпись (филиал Маркс / №8 Энгельс)'),
        ],
      },
    ],
    edges: [
      { id: 'ie1', from: 'itd_b24', to: 'itd_vor', type: 'order', note: 'После задачи ПТО инженер открывает v4 после СМР', status: 'agreed', truth: 'confirmed', origin: 'proposal' },
      { id: 'ie2', from: 'itd_b24', to: 'itd_dates', type: 'data', note: 'Дата повторного согласования (№2666)', status: 'agreed', truth: 'confirmed', origin: 'proposal' },
      { id: 'ie3', from: 'itd_vor', to: 'itd_certs', type: 'data', note: 'Перечень материалов и диаметров из ВОР в.д./н.д.', status: 'agreed', truth: 'confirmed', origin: 'proposal' },
      { id: 'ie4', from: 'itd_dates', to: 'itd_certs', type: 'data', note: 'Даты разрешения и закупки фильтруют сертификаты и паспорта', status: 'agreed', truth: 'confirmed', origin: 'proposal' },
      { id: 'ie5', from: 'itd_dates', to: 'itd_ishodnik', type: 'data', note: 'Реквизиты сторон и приказы в строки 1–30', status: 'agreed', truth: 'confirmed', origin: 'proposal' },
      { id: 'ie6', from: 'itd_certs', to: 'itd_ishodnik', type: 'data', note: 'Подтверждённые номера сертификатов и паспортов', status: 'agreed', truth: 'confirmed', origin: 'proposal' },
      { id: 'ie7', from: 'itd_ishodnik', to: 'itd_excel_tabs', type: 'data', note: 'Формулы протягивают данные в 125 вкладок', status: 'agreed', truth: 'confirmed', origin: 'proposal' },
      { id: 'ie8', from: 'itd_ishodnik', to: 'itd_word_dwg', type: 'data', note: 'Единые реквизиты и сертификаты в Акты верификации №1–3', status: 'agreed', truth: 'confirmed', origin: 'proposal' },
      { id: 'ie9', from: 'itd_excel_tabs', to: 'itd_release', type: 'order', note: 'Готовая книга ИТД (18_9_1 ИТД Новая.pdf)', status: 'agreed', truth: 'confirmed', origin: 'proposal' },
      { id: 'ie10', from: 'itd_word_dwg', to: 'itd_release', type: 'order', note: 'Word-акты и DWG→PDF схемы прикладываются в комплект', status: 'agreed', truth: 'confirmed', origin: 'proposal' },
    ],
    groups: [],
    comments: [],
    notes: [
      {
        id: 'n-itd-1',
        text: 'На карточках «2. Разбор ВОР» и «7. Внешние Word-акты» прикреплены реальные PDF-образцы объекта 18/9/1 — кликните по синему значку файла на карточке, чтобы открыть.',
        color: 'blue',
        x: 704,
        y: 416,
        created: 'Эталон 18/9/1',
      },
    ],
  };

  await upsertMap('prana-e2e', 'ООО ПРАНА · Сквозной процесс (4 этапа)', e2eState);
  await upsertMap('prana-itd-1891', 'Этап 4 · Сборка ИТД (объект 18/9/1)', itdState);
  console.log('Seeding complete!');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
