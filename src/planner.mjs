// The unit is one divisible, 30-minute study block. Dates are inclusive.
function check(ok, message) { if (!ok) throw new TypeError(message); }

function date(s, where) {
  check(typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s), where + ': expected YYYY-MM-DD');
  const d = new Date(s + 'T00:00:00Z');
  check(Number.isFinite(d.getTime()) && d.toISOString().slice(0, 10) === s, where + ': invalid calendar date');
  return s;
}

function blocks(n, min, where) {
  check(Number.isSafeInteger(n) && n >= min && n <= 1000000, where + ': invalid number of blocks');
  return n;
}
const cmp = (a, b) => a < b ? -1 : a > b ? 1 : 0;

export function plan(input) {
  check(input && Array.isArray(input.days) && input.days.length && Array.isArray(input.tasks), 'Expected nonempty days and a tasks array');
  const days = input.days.map(d => {
    check(d && typeof d === 'object', 'Invalid day');
    return {date: date(d.date, 'day'), capacity: blocks(d.capacity, 0, 'capacity')};
  }).sort((a,b) => cmp(a.date,b.date));
  check(new Set(days.map(d => d.date)).size === days.length, 'Duplicate calendar day');
  const tasks = input.tasks.map(t => {
    check(t && typeof t.id === 'string' && /^[a-z0-9][a-z0-9_-]{0,39}$/.test(t.id), 'Task id must be a short slug');
    check(typeof t.title === 'string' && t.title.trim() && t.title.length <= 160, 'Invalid task title');
    const release = date(t.release, t.id), due = date(t.due, t.id);
    check(release <= due, t.id + ': deadline before release');
    return {id:t.id, title:t.title.trim(), release, due, blocks:blocks(t.blocks, 1, t.id)};
  }).sort((a,b) => cmp(a.due,b.due) || cmp(a.id,b.id));
  check(new Set(tasks.map(t => t.id)).size === tasks.length, 'Duplicate task id');

  const left = new Map(tasks.map(t => [t.id,t.blocks]));
  const schedule = days.map(({date,capacity}) => {
    let free = capacity;
    const assignments = [];
    for (const t of tasks) {
      if (!free) break;
      if (t.release > date || date > t.due || !left.get(t.id)) continue;
      const used = Math.min(free, left.get(t.id));
      left.set(t.id, left.get(t.id)-used);
      free -= used;
      assignments.push({id:t.id, blocks:used});
    }
    return {date, capacity, free, assignments};
  });
  const resultTasks = tasks.map(t => ({...t, scheduled:t.blocks-left.get(t.id), missing:left.get(t.id)}));
  const sum = (list,key) => list.reduce((n,x) => n+x[key],0);
  return {version:1, blockMinutes:30,
    totals:{requested:sum(resultTasks,'blocks'), scheduled:sum(resultTasks,'scheduled'), missing:sum(resultTasks,'missing'), free:sum(schedule,'free')},
    schedule, tasks:resultTasks};
}
