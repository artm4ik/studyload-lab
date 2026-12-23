import {readFile} from 'node:fs/promises';
const r=JSON.parse(await readFile(process.argv[2],'utf8'));
const clean=s=>s.replace(/[|\r\n]/g,' ').replace(/</g,'&lt;').replace(/>/g,'&gt;');
console.log('# StudyLoad: результат расчёта\n');
console.log(`Единица: ${r.blockMinutes} мин. Запрошено: **${r.totals.requested}**, распределено: **${r.totals.scheduled}**, дефицит: **${r.totals.missing}**, свободно: **${r.totals.free}**.\n`);
console.log('| Задача | Срок | Запланировано | Не хватает |\n|---|---|---:|---:|');
for(const t of r.tasks) console.log(`| ${clean(t.title)} | ${t.due} | ${t.scheduled} | ${t.missing} |`);
console.log('\nПодробный календарь доступен в артефакте **studyload-week**: index.html и plan.json.');
