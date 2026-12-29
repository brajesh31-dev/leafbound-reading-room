import {BOOKS,DEFAULT,createBench,allot} from "./model.mjs";
const $=id=>document.getElementById(id);
const requested=location.hash.slice(1);
const opening=Object.hasOwn(BOOKS,requested)?{...DEFAULT,order:[requested]}:DEFAULT;
const bench=createBench(opening);
let order=[];
function text(tag,value){
  const node=document.createElement(tag);
  node.textContent=value;
  return node;
}
function renderDraft(focus){
  const list=$("draft-order"),add=$("available");
  list.replaceChildren();
  add.replaceChildren();
  for(const [id,book] of Object.entries(BOOKS)){
    if(order.includes(id)) continue;
    const opt=text("option",book.title+" · "+book.pages+" pp");
    opt.value=id;
    add.append(opt);
  }
  $("add").disabled=!add.options.length;
  add.disabled=!add.options.length;
  for(const [i,id] of order.entries()){
    const row=text("li","");
    row.append(text("strong",(i+1)+". "+BOOKS[id].title));
    const controls=text("div","");
    controls.className="row-actions";
    for(const [action,label,disabled] of [
      ["up","Move earlier",i===0],["down","Move later",i===order.length-1],
      ["remove","Remove",false]
    ]){
      const b=text("button",label);
      b.type="button";
      b.dataset.action=action;
      b.dataset.id=id;
      b.setAttribute("aria-label",label+" "+BOOKS[id].title);
      b.disabled=disabled;
      controls.append(b);
    }
    row.append(controls);
    list.append(row);
  }
  $("draft-empty").hidden=!!order.length;
  $("budget-out").textContent=$("budget").value;
  $("days-out").textContent=$("days").value;
  if(focus){
    const b=[...list.querySelectorAll("button")].find(x=>
      x.dataset.id===focus.id&&x.dataset.action===focus.action&&!x.disabled);
    const other=[...list.querySelectorAll("button")].find(x=>
      x.dataset.id===focus.id&&x.dataset.action==="remove");
    (b||other||add).focus();
  }
}
function sync(){
  const s=bench.state;
  order=s.order;
  $("budget").value=String(s.budget);
  $("days").value=String(s.days);
  renderDraft();
}
function render(msg){
  const m=allot(bench.state),body=$("schedule"),remain=$("remainder");
  body.replaceChildren();
  remain.replaceChildren();
  for(const row of m.rows){
    const tr=text("tr","");
    tr.dataset.book=row.id;
    for(const value of [row.day,BOOKS[row.id].title,row.start+"–"+row.end,row.count])
      tr.append(text("td",value));
    body.append(tr);
  }
  for(const row of m.remaining){
    const item=text("li",BOOKS[row.id].title+" · pages "+row.start+"–"+row.end+
      " · "+row.count+" unallocated");
    item.dataset.book=row.id;
    remain.append(item);
  }
  $("empty-schedule").hidden=!!m.rows.length;
  $("empty-remainder").hidden=!!m.remaining.length;
  $("total").textContent=m.total;
  $("allocated").textContent=m.allocated;
  $("unallocated").textContent=m.unallocated;
  $("completed").textContent=m.completed+" / "+m.order.length;
  $("used").textContent=m.daysUsed+" / "+m.days;
  $("applied").textContent=m.budget+" pages/day";
  $("history").textContent=bench.depth;
  $("undo").disabled=!bench.depth;
  $("status").textContent=msg;
}
function changed(){
  $("budget-out").textContent=$("budget").value;
  $("days-out").textContent=$("days").value;
  $("status").textContent="Draft changed. Apply to assign pages.";
}
$("add").addEventListener("click",()=>{
  const id=$("available").value;
  if(Object.hasOwn(BOOKS,id)&&!order.includes(id)) order.push(id);
  renderDraft();
  changed();
  const next=$("add").disabled?$("budget"):$("available");
  next.focus();
});
$("draft-order").addEventListener("click",e=>{
  const button=e.target.closest("button[data-action]");
  if(!button) return;
  const {action,id}=button.dataset,i=order.indexOf(id);
  if(i<0) return;
  if(action==="remove") order.splice(i,1);
  if(action==="up"&&i>0) [order[i-1],order[i]]=[order[i],order[i-1]];
  if(action==="down"&&i<order.length-1) [order[i+1],order[i]]=[order[i],order[i+1]];
  renderDraft({id,action});
  changed();
});
$("form").addEventListener("input",changed);
$("form").addEventListener("submit",e=>{
  e.preventDefault();
  const ok=bench.apply({order,budget:$("budget").value,days:$("days").value});
  sync();
  render(ok?"Reading allotment applied.":"No change.");
});
$("undo").addEventListener("click",()=>{
  bench.undo();
  sync();
  render("Previous allotment restored.");
});
$("reset").addEventListener("click",()=>{
  bench.reset();
  sync();
  render("Opening allotment restored.");
});
sync();
render("Opening allotment.");
