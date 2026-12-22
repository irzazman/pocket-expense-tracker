// Optional browser integration checks. Use a locally installed Playwright and Chrome.
// The fresh context intercepts all requests and serves only checked-in Pocket files.
const assert=require("node:assert/strict");
const fs=require("node:fs");
const {chromium}=require(process.env.POCKET_PLAYWRIGHT||"playwright");
const url="https://pocket.test/";
const key="pocket-expense-tracker-v1";

function statementPdf(){
  const content="BT /F1 12 Tf 20 720 Td (01/03/2025 Mock Shop 20.00 DR) Tj ET";
  const objects=[
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 600 800] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>",
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",
    "<< /Length "+content.length+" >>\nstream\n"+content+"\nendstream"
  ];
  let pdf="%PDF-1.4\n",xref="xref\n0 6\n0000000000 65535 f \n";
  objects.forEach((obj,i)=>{
    xref+=String(pdf.length).padStart(10,"0")+" 00000 n \n";
    pdf+=(i+1)+" 0 obj\n"+obj+"\nendobj\n";
  });
  return Buffer.from(pdf+xref+"trailer\n<< /Root 1 0 R /Size 6 >>\nstartxref\n"+pdf.length+"\n%%EOF");
}

async function run(){
  const browser=await chromium.launch({channel:"chrome"});
  try{
    const context=await browser.newContext({viewport:{width:1366,height:900}});
    const errors=[];
    context.on("page",page=>page.on("pageerror",err=>errors.push(err.message)));
    await context.route("**/*",route=>{
      const file=new URL(route.request().url()).pathname.slice(1)||"index.html";
      const allowed=["index.html","statement-import.js","ledger-store.js","app.js","vendor/pdf.min.mjs","vendor/pdf.worker.min.mjs"];
      return allowed.includes(file)?route.fulfill({path:file,contentType:file.endsWith(".html")?"text/html":"text/javascript"}):route.abort();
    });
    const p=await context.newPage();
    p.setDefaultTimeout(6000);
    const read=()=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
    const click=async(selector,page=p)=>{
      await page.click(selector);
      await page.waitForFunction(()=>!document.body.inert);
    };
    const go=async view=>{
      await p.evaluate(id=>location.hash=id,view);
      await p.waitForSelector("#view-"+view);
    };
    const download=async selector=>{
      const [d]=await Promise.all([p.waitForEvent("download"),click(selector)]);
      return JSON.parse(fs.readFileSync(await d.path(),"utf8"));
    };
    const upload=data=>p.setInputFiles("#restore-file",{name:"fixture.json",mimeType:"application/json",buffer:Buffer.from(JSON.stringify(data))});
    const quota=()=>p.evaluate(()=>{Storage.prototype.setItem=()=>{throw new DOMException("full","QuotaExceededError")}});
    await p.goto(url);
    await click("#real-mode");
    const prior=await read();
    // Two editors share the same revision. Only one commit may succeed.
    const concurrent=await context.newPage();
    await concurrent.goto(url);
    const writers=[p,concurrent];
    await Promise.all(writers.map(page=>page.evaluate(()=>{
      window.testStore=createStore("pocket-expense-tracker-v1",localStorage,navigator.locks);
    })));
    const results=await Promise.all(writers.map((page,i)=>page.evaluate(async i=>{
      const store=window.testStore;
      try{await store.save({...store.read(),theme:i?"dark":"light"});return true}
      catch{return false}
    },i)));
    assert.equal(results.filter(Boolean).length,1);
    await concurrent.close();
    delete prior.accounts;
    delete prior.includeInvestments;
    delete prior.theme;
    prior.real=[{...prior.demo[0],description:"Synthetic salary"}];
    await p.evaluate(([k,data])=>localStorage.setItem(k,JSON.stringify(data)),[key,prior]);
    await p.reload();
    assert.equal(await p.locator(".account-card").count(),6);
    const b=await context.newPage();
    await b.goto(url);
    await click("#quick-expense");
    await p.fill("#amount","13.45");
    await p.fill("#description","Mock expense");
    await click("#tx-form .primary");
    const saved=await read();
    assert.equal(saved.real.length,2);
    await click("#demo-mode",b);
    assert.deepEqual(await read(),saved);
    assert.match(await b.textContent("#notice"),/another tab/);
    await b.close();
    await quota();
    await click("#quick-expense");
    await p.fill("#amount","4.25");
    await p.fill("#description","Unsaved item");
    await click("#tx-form .primary");
    assert(await p.isVisible("#editor"));
    assert.equal(await p.inputValue("#description"),"Unsaved item");
    await click("#cancel");
    assert(!(await p.textContent("#recent")).includes("Unsaved item"));
    await go("plan");
    await click("#new-goal");
    await p.fill("#plan-name","X".repeat(80));
    await p.fill("#plan-amount","10");
    await click("#plan-form .primary");
    assert(await p.isVisible("#plan-editor"));
    assert.deepEqual(await read(),saved);
    await click("#plan-cancel");
    await go("accounts");
    await click("#add-account");
    await p.fill("#account-name","Unsaved bank");
    await click("#account-form .primary");
    assert(await p.isVisible("#account-dialog"));
    await click("#account-cancel");
    await click("#demo-mode");
    assert.equal(await p.getAttribute("#real-mode","aria-pressed"),"true");
    await click("#view-accounts .balance-toggle input");
    assert(!(await p.isChecked("#view-accounts .balance-toggle input")));
    assert.deepEqual(await read(),saved);
    await go("plan");
    await p.reload();
    await click("#new-goal");
    await p.fill("#plan-name","X".repeat(80));
    await p.fill("#plan-amount","10");
    await click("#plan-form .primary");
    for(const width of [390,320,1366]){
      await p.setViewportSize({width,height:900});
      assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    }
    assert.equal(await p.locator("dialog:not([aria-labelledby]):not([aria-label])").count(),0);
    console.log("PASS migration, stale tab, quota rollback, dialog names and responsive goals");
    await go("accounts");
    await click("#add-investment");
    await p.fill("#account-name","Mock fund");
    await click("#account-form .primary");
    await p.fill("#balance-amount","100.05");
    await click("#balance-form .primary");
    await click("#view-accounts .balance-toggle input");
    await click('[aria-label="Archive Mock fund"]');
    await click("#confirm-account");
    await go("more");
    await click("#theme-toggle");
    const baseline=await read();
    assert.deepEqual(baseline.includeInvestments,{real:true,demo:false});
    assert.equal(baseline.accounts.real.at(-1).balance.cents,10005);
    assert(baseline.accounts.real.at(-1).archived);
    assert.deepEqual(baseline.demo,prior.demo);
    const file=await download("#backup-download");
    assert.deepEqual(file.data,baseline);
    await click("#demo-mode");
    const current=await read();
    for(const invalid of [{...file,version:42},{...file,data:{...baseline,mode:"demo"}},{...file,data:{...baseline,real:[null]}},{...file,data:{...baseline,accounts:{}}}]){
      await upload(invalid);
      await p.waitForSelector("#backup-error");
      assert.deepEqual(await read(),current);
    }
    await upload(file);
    await p.waitForSelector("#restore-dialog");
    assert(await p.isDisabled("#restore-apply"));
    await click("#restore-cancel");
    assert.deepEqual(await read(),current);
    await upload(file);
    assert.deepEqual((await download("#restore-backup")).data,current);
    await click("#restore-confirm");
    await quota();
    await click("#restore-apply");
    assert.deepEqual(await read(),current);
    assert(await p.isVisible("#restore-dialog"));
    await p.reload();
    await upload(file);
    await download("#restore-backup");
    await click("#restore-confirm");
    await click("#restore-apply");
    await p.reload();
    assert.deepEqual(await read(),{...baseline,revision:current.revision+1});
    console.log("PASS full backup, rejection, cancel, safety download, restore failure and successful replacement");
    await go("home");
    await click("#view-home [data-import]");
    await p.setInputFiles("#import-file",{name:"fiction.pdf",mimeType:"application/pdf",buffer:statementPdf()});
    await click("#import-read");
    await p.waitForSelector("#import-rows tr");
    assert.equal(await p.inputValue('[aria-label="Amount row 1"]'),"20.00");
    assert.equal(await p.inputValue('[aria-label="Type row 1"]'),"Expense");
    await click("#import-sample");
    await click("#import-read");
    assert.equal(await p.locator("#import-rows .duplicate").count(),1);
    await click("#import-confirm");
    const beforeImport=await read();
    await quota();
    await click("#import-save");
    assert.deepEqual(await read(),beforeImport);
    assert(await p.isVisible("#statement-import"));
    assert.deepEqual(errors,[]);
    console.log("PASS PDF.js reader, duplicate review and failed import rollback");
  }finally{await browser.close()}
}
run().catch(error=>{console.error(error);process.exitCode=1});
