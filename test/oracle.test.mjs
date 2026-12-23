import test from 'node:test';
import assert from 'node:assert/strict';
import {plan} from '../src/planner.mjs';

// Enumerate legal assignments for tiny instances. Unlike the planner, this
// algorithm does not sort by deadline; it explores all tasks plus leaving a slot unused.
function oracle(input) {
  const slots=input.days.flatMap(d=>Array(d.capacity).fill(d.date));
  const memo=new Map();
  function visit(i,left) {
    if (i===slots.length) return 0;
    const key=i+':'+left.join(',');
    if (memo.has(key)) return memo.get(key);
    let best=visit(i+1,left);
    for(let j=0;j<input.tasks.length;j++) {
      const t=input.tasks[j];
      if(!left[j] || slots[i]<t.release || slots[i]>t.due) continue;
      const next=[...left]; next[j]--;
      best=Math.max(best,1+visit(i+1,next));
    }
    memo.set(key,best); return best;
  }
  return visit(0,input.tasks.map(t=>t.blocks));
}

test('240 seeded tiny calendars: optimality vs exhaustive search and all feasibility constraints',()=>{
  let state=202701; const rnd=n=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return Math.floor(state/4294967296*n);};
  const dt=i=>'2027-04-0'+(i+1);
  for(let trial=0;trial<240;trial++) {
    const days=Array.from({length:3},(_,i)=>({date:dt(i),capacity:rnd(3)}));
    const tasks=Array.from({length:1+rnd(4)},(_,j)=>{
      const a=rnd(3), b=a+rnd(3-a); return {id:'t'+j,title:'Task '+j,release:dt(a),due:dt(b),blocks:1+rnd(3)};
    });
    const input={days,tasks}, r=plan(input);
    assert.equal(r.totals.scheduled,oracle(input),'counterexample '+JSON.stringify(input));
    const used=new Map(tasks.map(t=>[t.id,0]));
    for(const d of r.schedule) {
      let total=0;
      for(const a of d.assignments) {
        const t=tasks.find(t=>t.id===a.id); assert.ok(t && t.release<=d.date && d.date<=t.due);
        assert.ok(Number.isInteger(a.blocks) && a.blocks>0); total+=a.blocks;
        used.set(t.id,used.get(t.id)+a.blocks);
      }
      assert.ok(total<=d.capacity);assert.equal(d.free,d.capacity-total);
    }
    for(const t of r.tasks) {assert.equal(t.scheduled,used.get(t.id));assert.equal(t.missing,t.blocks-t.scheduled);assert.ok(t.missing>=0);}
  }
});
