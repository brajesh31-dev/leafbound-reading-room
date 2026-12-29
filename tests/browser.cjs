const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const http=require("node:http");
const {chromium}=require("playwright");
const root=path.resolve(__dirname,"../site");
const prefix="/leafbound-reading-room/";
const files=fs.readdirSync(root,{recursive:true});
const known=new Set(files.filter(f=>fs.statSync(path.join(root,f)).isFile()));
const mime={".html":"text/html",".mjs":"text/javascript",".css":"text/css",
  ".svg":"image/svg+xml",".xml":"application/xml",".txt":"text/plain"};
const server=http.createServer((req,res)=>{
  const u=new URL(req.url,"http://localhost");
  let file=u.pathname===prefix?"index.html":
    u.pathname.startsWith(prefix)?u.pathname.slice(prefix.length):"";
  const ok=known.has(file);
  if(!ok) file="404.html";
  res.writeHead(ok?200:404,{"Content-Type":mime[path.extname(file)]||"text/plain"});
  res.end(fs.readFileSync(path.join(root,file)));
});
async function fit(page,width,motion) {
  const f=await page.evaluate(()=>{
    const offenders=[...document.querySelectorAll("body *")].filter(e=>{
      const r=e.getBoundingClientRect();
      return r.width>0&&r.height>0&&r.right>innerWidth+.5;
    }).slice(0,10).map(e=>({tag:e.tagName,id:e.id,
      right:Math.round(e.getBoundingClientRect().right)}));
    return {ok:document.documentElement.scrollWidth<=innerWidth,
      viewport:innerWidth,scroll:document.documentElement.scrollWidth,offenders};
  });
  assert.equal(f.ok,true,"Viewport "+width+" "+motion+" "+JSON.stringify(f));
}
async function journey(browser,url,width,motion) {
  const ctx=await browser.newContext({
    viewport:{width,height:850},hasTouch:width<=390,reducedMotion:motion
  });
  const page=await ctx.newPage(),errors=[];
  page.on("pageerror",e=>errors.push(e.message));
  const routes=["","catalogue.html","studio.html","privacy.html",
    "book-fold.html","book-room.html","book-tide.html","book-mark.html","book-orbit.html"];
  for(const route of routes) {
    assert.equal((await page.goto(url+route)).status(),200);
    assert.equal(await page.locator("main h1").count(),1);
    await fit(page,width,motion);
    for(const img of await page.locator("main img").all()){
      await img.waitFor({state:"visible"});
      assert.ok(await img.evaluate(x=>x.complete&&x.naturalWidth>0));
    }
  }
  assert.equal((await page.goto(url+"bench.html")).status(),200);
  const l=id=>page.locator("#"+id),read=id=>l(id).textContent();
  await l("schedule").locator("tr").first().waitFor({state:"visible"});
  const rows=()=>l("schedule").locator("tr").evaluateAll(es=>es.map(e=>
    [e.dataset.book,...[...e.cells].map(c=>c.textContent)]));
  async function totals(total,allocated,unallocated,completed,used){
    assert.deepEqual(await Promise.all(["total","allocated","unallocated","completed","used"]
      .map(read)),[total,allocated,unallocated,completed,used].map(String));
  }
  await totals(57,48,9,"2 / 3","4 / 4");
  const opening=[
    ["fold","1","Paper folds","1–11","11"],["room","1","A Room of Squares","1–1","1"],
    ["room","2","A Room of Squares","2–13","12"],["room","3","A Room of Squares","14–19","6"],
    ["tide","3","Blue Margins","1–6","6"],["tide","4","Blue Margins","7–18","12"]
  ];
  assert.deepEqual(await rows(),opening);
  assert.equal(await l("remainder").locator("li").textContent(),"Blue Margins · pages 19–27 · 9 unallocated");
  const scroll=await l("table-scroll").evaluate(e=>({w:e.clientWidth,s:e.scrollWidth}));
  if(width<=390){
    assert.ok(scroll.s>scroll.w);
    await l("table-scroll").evaluate(e=>{e.scrollLeft=e.scrollWidth;});
    assert.ok(await l("table-scroll").evaluate(e=>e.scrollLeft>0));
    await l("table-scroll").evaluate(e=>{e.scrollLeft=0;});
  }else assert.ok(scroll.s>=scroll.w);
  await fit(page,width,motion);
  await page.getByRole("button",{name:"Move earlier Blue Margins"}).focus();
  await page.keyboard.press("Enter");
  assert.deepEqual(await l("draft-order").locator("li strong").allTextContents(),
    ["1. Paper folds","2. Blue Margins","3. A Room of Squares"]);
  await page.getByRole("button",{name:"Move later Blue Margins"}).click();
  assert.deepEqual(await l("draft-order").locator("li strong").allTextContents(),
    ["1. Paper folds","2. A Room of Squares","3. Blue Margins"]);
  await page.getByRole("button",{name:"Move earlier Blue Margins"}).click();
  await l("available").selectOption("mark");
  await l("add").click();
  assert.equal(await l("available").locator('option[value="mark"]').count(),0);
  await l("budget").focus();
  await page.keyboard.press("Home");
  await l("days").focus();
  await page.keyboard.press("Home");
  assert.deepEqual(await rows(),opening);
  const apply=page.getByRole("button",{name:"Apply allotment"});
  if(width<=390) await apply.tap(); else await apply.click();
  await totals(65,4,61,"0 / 4","1 / 1");
  assert.deepEqual(await rows(),[["fold","1","Paper folds","1–4","4"]]);
  assert.deepEqual(await l("remainder").locator("li").allTextContents(),[
    "Paper folds · pages 5–11 · 7 unallocated","Blue Margins · pages 1–27 · 27 unallocated",
    "A Room of Squares · pages 1–19 · 19 unallocated","Red Register · pages 1–8 · 8 unallocated"
  ]);
  for(const title of ["Paper folds","Blue Margins","A Room of Squares","Red Register"])
    await page.getByRole("button",{name:"Remove "+title}).click();
  await apply.click();
  await totals(0,0,0,"0 / 0","0 / 1");
  assert.deepEqual(await rows(),[]);
  assert.ok(await l("empty-schedule").isVisible());
  await l("undo").click();
  await totals(65,4,61,"0 / 4","1 / 1");
  await l("reset").click();
  await totals(57,48,9,"2 / 3","4 / 4");
  assert.deepEqual(await rows(),opening);
  assert.ok(await l("undo").isDisabled());
  await fit(page,width,motion);
  await page.goto(url+"book-orbit.html");
  await page.getByRole("link",{name:"Allot The Quiet Orbit ↗"}).click();
  await page.waitForURL("**/bench.html#orbit");
  await l("schedule").locator("tr").first().waitFor({state:"visible"});
  assert.deepEqual(await rows(),[
    ["orbit","1","The Quiet Orbit","1–12","12"],["orbit","2","The Quiet Orbit","13–16","4"]
  ]);
  await totals(16,16,0,"1 / 1","2 / 4");
  await l("budget").focus();
  await page.keyboard.press("End");
  await l("days").focus();
  await page.keyboard.press("End");
  await apply.click();
  await totals(16,16,0,"1 / 1","1 / 14");
  assert.deepEqual(await rows(),[["orbit","1","The Quiet Orbit","1–16","16"]]);
  assert.ok(await l("empty-remainder").isVisible());
  await fit(page,width,motion);
  assert.equal((await page.goto(url+"absent")).status(),404);
  assert.deepEqual(errors,[]);
  await ctx.close();
}
(async()=>{
  assert.ok(process.env.CHROMIUM_PATH);
  await new Promise(r=>server.listen(0,"127.0.0.1",r));
  const browser=await chromium.launch({
    executablePath:process.env.CHROMIUM_PATH,headless:true,args:["--no-sandbox"]
  });
  try {
    const url="http://127.0.0.1:"+server.address().port+prefix;
    for(const width of [1280,768,390,320]) {
      for(const motion of ["reduce","no-preference"]) await journey(browser,url,width,motion);
    }
  } finally {
    await browser.close();
    server.close();
  }
})().catch(e=>{console.error(e);server.close();process.exitCode=1;});
