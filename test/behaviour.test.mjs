import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile,mkdtemp,rm,writeFile,access} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {spawnSync} from 'node:child_process';
import {plan} from '../src/planner.mjs';
import {render} from '../src/render.mjs';

const demo = JSON.parse(await readFile(new URL('../examples/week.json',import.meta.url)));
test('calendar contains a real bottleneck even though total capacity equals demand', () => {
  const r = plan(demo);
  assert.deepEqual(r.totals,{requested:13,scheduled:12,missing:1,free:1});
  assert.deepEqual(r.tasks.filter(x => x.missing).map(x => [x.id,x.missing]),[['lab',1]]);
  assert.equal(r.schedule.at(-1).free,1);
});
test('input order cannot affect the schedule; input is not modified', () => {
  const clone = structuredClone(demo);
  assert.deepEqual(plan(demo),plan({days:[...demo.days].reverse(),tasks:[...demo.tasks].reverse()}));
  assert.deepEqual(demo,clone);
});
test('rejects duplicate ids, impossible dates, reversed windows and invalid block counts', () => {
  for (const change of [x=>x.tasks.push(x.tasks[0]),x=>x.days.push(x.days[0]),x=>x.tasks[0].release='2027-02-29',
    x=>x.tasks[0].due='2027-01-01',x=>x.tasks[0].blocks=1.5,x=>x.days[0].capacity=-1]) {
    const bad=structuredClone(demo); change(bad); assert.throws(()=>plan(bad),TypeError);
  }
});
test('no tasks, zero capacity and tasks outside the horizon have explicit outcomes', () => {
  assert.deepEqual(plan({...demo,tasks:[]}).totals,{requested:0,scheduled:0,missing:0,free:13});
  const noTime=plan({...demo,days:[{date:'2027-01-25',capacity:2},{date:'2027-02-02',capacity:0}]});
  assert.deepEqual(noTime.totals,{requested:13,scheduled:0,missing:13,free:2});
});
test('report renders task titles as plain text', () => {
  const x=structuredClone(demo); x.tasks[0].title='X < Y & Z';
  const page=render(plan(x)); assert.ok(page.includes('X &lt; Y &amp; Z')); assert.ok(!page.includes('X < Y'));
});
test('CLI round trip: two reports on valid input and nonzero exit on invalid input',async()=>{
  const tmp=await mkdtemp(join(tmpdir(),'studyload-test-'));
  try {
    const exe = new URL('../cli.mjs',import.meta.url);
    const {fileURLToPath}=await import('node:url');
    const run=(file,out)=>spawnSync(process.execPath,[fileURLToPath(exe),file,out],{encoding:'utf8'});
    const good=run(fileURLToPath(new URL('../examples/week.json',import.meta.url)),join(tmp,'out'));
    assert.equal(good.status,0,good.stderr);
    assert.deepEqual(JSON.parse(await readFile(join(tmp,'out','plan.json'),'utf8')),plan(demo));
    assert.equal(await readFile(join(tmp,'out','index.html'),'utf8'),render(plan(demo)));
    await writeFile(join(tmp,'bad.json'),'{bad');
    const bad=run(join(tmp,'bad.json'),join(tmp,'bad-out')); assert.equal(bad.status,1); assert.match(bad.stderr,/StudyLoad/);
    await assert.rejects(access(join(tmp,'bad-out','index.html')));
  } finally { await rm(tmp,{recursive:true,force:true}); }
});
