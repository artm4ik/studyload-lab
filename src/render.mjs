const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
export function render(report) {
  const {totals:t, schedule, tasks} = report;
  const title = new Map(tasks.map(x => [x.id,x.title]));
  const days = schedule.map(d => `<tr><th scope="row">${esc(d.date)}</th><td>${d.capacity}</td><td>${d.assignments.map(a => esc(title.get(a.id))+' × '+a.blocks).join('<br>') || 'Нет назначений'}</td><td>${d.free}</td></tr>`).join('\n');
  const missing = tasks.filter(x => x.missing).map(x => `<li><strong>${esc(x.title)}</strong>: не хватает ${x.missing} бл. до ${esc(x.due)} включительно.</li>`).join('');
  return `<!doctype html><html lang="ru"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>StudyLoad · План учебной нагрузки</title>
<style>body{font:1rem/1.6 system-ui,sans-serif;max-width:62rem;padding:1.5rem;margin:auto;color:#17283f}h1{line-height:1.1}table{width:100%;border-collapse:collapse}td,th{padding:.5rem;text-align:left;border-bottom:1px solid #ccd5de;vertical-align:top}caption{text-align:left;font-weight:bold}.scroll{overflow:auto}.summary{padding:1rem;border-left:4px solid #27624a;background:#edf5ee}</style>
<main><p>StudyLoad / отчёт</p><h1>План учебной нагрузки</h1>
<p class="summary">Распределено <b>${t.scheduled} из ${t.requested}</b> блоков. Дефицит: <b>${t.missing}</b>. Свободно: <b>${t.free}</b>. Один блок = 30 минут.</p>
<h2>Что не помещается до срока</h2>${missing ? '<ul>'+missing+'</ul>' : '<p>Все задачи помещаются в календарь.</p>'}
<p>Свободное время за пределами окна задачи не устраняет её дефицит. Увеличьте доступность внутри окна или пересмотрите срок.</p>
<div class="scroll"><table><caption>Назначения по дням (блоки)</caption><thead><tr><th>Дата</th><th>Доступно</th><th>Задачи</th><th>Свободно</th></tr></thead><tbody>${days}</tbody></table></div></main></html>\n`;
}
