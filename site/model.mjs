export const BOOKS=Object.freeze({
  fold:Object.freeze({title:"Paper folds",pages:11}),
  room:Object.freeze({title:"A Room of Squares",pages:19}),
  tide:Object.freeze({title:"Blue Margins",pages:27}),
  mark:Object.freeze({title:"Red Register",pages:8}),
  orbit:Object.freeze({title:"The Quiet Orbit",pages:16})
});
export const DEFAULT=Object.freeze({order:Object.freeze(["fold","room","tide"]),budget:12,days:4});
const bound=(v,min,max,fallback)=>{
  const n=Number(v);
  return Number.isFinite(n)?Math.min(max,Math.max(min,Math.round(n))):fallback;
};
export function normalize(s={}){
  const input=Array.isArray(s.order)?s.order:DEFAULT.order;
  return {
    order:[...new Set(input.filter(id=>Object.hasOwn(BOOKS,id)))],
    budget:bound(s.budget,4,30,12),days:bound(s.days,1,14,4)
  };
}
export function allot(raw){
  const s=normalize(raw),rows=[],remaining=[];
  const total=s.order.reduce((sum,id)=>sum+BOOKS[id].pages,0);
  let index=0,page=1,allocated=0,completed=0;
  for(let day=1;day<=s.days&&index<s.order.length;day++){
    let left=s.budget;
    while(left>0&&index<s.order.length){
      const id=s.order[index],end=Math.min(BOOKS[id].pages,page+left-1);
      const count=end-page+1;
      rows.push({day,id,start:page,end,count});
      left-=count;
      allocated+=count;
      page=end+1;
      if(page>BOOKS[id].pages){
        completed++;
        page=1;
        index++;
      }
    }
  }
  for(let i=index;i<s.order.length;i++){
    const id=s.order[i],start=i===index?page:1,end=BOOKS[id].pages;
    remaining.push({id,start,end,count:end-start+1});
  }
  return {...s,rows,remaining,total,allocated,completed,unallocated:total-allocated,
    daysUsed:rows.length?rows[rows.length-1].day:0};
}
export function createBench(input=DEFAULT){
  let state=normalize(input),history=[];
  return Object.freeze({
    get state(){return {...state,order:[...state.order]};},
    get depth(){return history.length;},
    apply(draft){
      const next=normalize(draft);
      if(JSON.stringify(next)===JSON.stringify(state)) return false;
      history.push(state);
      if(history.length>32) history.shift();
      state=next;
      return true;
    },
    undo(){
      if(!history.length) return false;
      state=history.pop();
      return true;
    },
    reset(){state=normalize(input);history=[];}
  });
}
