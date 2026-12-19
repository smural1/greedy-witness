'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const { runInNewContext } = require('node:vm');
const html = readFileSync(join(__dirname, 'index.html'), 'utf8');
const start = html.indexOf('<script>'), end = html.indexOf('const now=new Date()');
assert(end > start);
const { BANK, greedy, optimum, overlaps, utcDay, loadProgress, keepProgress } = runInNewContext(
  html.slice(start+8,end) + '\n({BANK,greedy,optimum,overlaps,utcDay,loadProgress,keepProgress})', {}, { timeout: 750 },
);
function earliestEnd(jobs){
  let endsAt = -Infinity, n = 0;
  for (const j of [...jobs].sort((a,b)=>a.end-b.end)) if(j.start>=endsAt){endsAt=j.end;n++;}
  return n;
}
function *subsets(jobs){
  for(let mask=1;mask<2**jobs.length;mask++)yield jobs.filter((_,i)=>Boolean(mask&(1<<i)));
}
test('every published board has a size-three minimum witness, using an independent oracle',()=>{
  for(const [rule,pool] of Object.entries(BANK)) for(const [i,{board,minWitness}] of pool.entries()){
    let shortest=Infinity;
    for(const subset of subsets(board)){
      const best=earliestEnd(subset);assert.equal(optimum(subset).length,best,`${rule} board ${i}`);
      if(greedy(subset,rule).length<best)shortest=Math.min(shortest,subset.length);
    }
    assert.equal(shortest,3,`${rule} board ${i} must have exactly a three-job witness`);
    assert.equal(shortest,minWitness);
  }
});
test('touching jobs can both be accepted and the daily key is UTC',()=>{
  const jobs=[{start:1,end:2},{start:2,end:3}];
  assert(!overlaps(...jobs));assert.equal(optimum(jobs).length,2);
  assert.equal(utcDay(new Date('2026-12-14T00:15:00+01:00')),20800);
  assert.equal(utcDay(new Date('2026-12-14T00:00:00Z')),20801);
});

test('corrupt or unavailable progress storage does not break play',()=>{
  for(const get of [()=>'{malformed',()=>'null',()=>{throw Error('disabled');}])assert.equal(Object.keys(loadProgress(get).days).length,0);
  const state=loadProgress(()=>JSON.stringify({days:{20801:{tries:4},20802:{tries:-1},nope:{tries:2}}}));
  assert.deepEqual(Object.keys(state.days),['20801']);
  keepProgress(state,20802,3,()=>{throw Error('quota');});
  assert.equal(state.days[20802].tries,3);
});
