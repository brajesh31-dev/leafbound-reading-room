import test from "node:test";
import assert from "node:assert/strict";
import {BOOKS,DEFAULT,normalize,allot,createBench} from "../site/model.mjs";
function* orders(prefix=[],rest=Object.keys(BOOKS)){
  yield prefix;
  for(const id of rest) yield* orders([...prefix,id],rest.filter(x=>x!==id));
}
function oracle(order,budget,days){
  const tokens=order.flatMap(id=>Array.from({length:BOOKS[id].pages},(_,i)=>[id,i+1]));
  const covered=tokens.slice(0,budget*days),rest=tokens.slice(budget*days);
  const rows=[],remaining=[];
  function group(list,target,day){
    for(const [id,page] of list){
      const last=target[target.length-1];
      if(last&&last.id===id&&last.day===day){
        last.end=page;
        last.count++;
      }else{
        const row={id,start:page,end:page,count:1};
        if(day!==undefined) row.day=day;
        target.push(row);
      }
    }
  }
  for(let i=0;i<covered.length;i+=budget) group(covered.slice(i,i+budget),rows,i/budget+1);
  group(rest,remaining,undefined);
  return {rows,remaining,total:tokens.length,allocated:covered.length,
    unallocated:rest.length,completed:order.filter(id=>
      covered.some(([book,p])=>book===id&&p===BOOKS[id].pages)).length,
    daysUsed:Math.ceil(covered.length/budget)};
}
test("independent complete subset/permutation and budget/day oracle",()=>{
  let cases=0;
  for(const order of orders())
  for(let budget=4;budget<=30;budget++)
  for(let days=1;days<=14;days++){
    const actual=allot({order,budget,days}),expected=oracle(order,budget,days);
    for(const key of Object.keys(expected)) assert.deepEqual(actual[key],expected[key]);
    assert.equal(actual.allocated+actual.unallocated,actual.total);
    cases++;
  }
  assert.equal(cases,123228);
});
test("exact defaults, normalization, empty and transactions",()=>{
  const m=allot(DEFAULT);
  assert.equal(m.total,57);
  assert.equal(m.allocated,48);
  assert.equal(m.unallocated,9);
  assert.equal(m.completed,2);
  assert.deepEqual(normalize({order:["fold","fold","not-real","room"],budget:99,days:-1}),
    {order:["fold","room"],budget:30,days:1});
  assert.equal(allot({order:[],budget:4,days:1}).rows.length,0);
  const b=createBench();
  assert.equal(b.apply(DEFAULT),false);
  const next=b.state;
  next.order.reverse();
  assert.deepEqual(b.state.order,DEFAULT.order);
  assert.ok(b.apply(next));
  assert.ok(b.undo());
  assert.deepEqual(b.state,DEFAULT);
  for(let i=0;i<40;i++) b.apply({...DEFAULT,budget:4+i%27});
  assert.equal(b.depth,32);
  b.reset();
  assert.deepEqual(b.state,DEFAULT);
  assert.equal(b.depth,0);
});
