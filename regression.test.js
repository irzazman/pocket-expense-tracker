// Run with node --test regression.test.js
const test = require("node:test");
const assert = require("node:assert/strict");
const P = require("./statement-import.js");
const options = {account:"Cash", allowedAccounts:["Cash"], archivedAccounts:["Old"]};

test("CSV retains dated merchants and accounts for skipped summaries", () => {
  const csv = "Date,Description,Debit\n2025-01-01,Total Fuel,12\n2025-01-03,Opening Cafe,9\n2025-01-04,Closing Balance,450";
  const result = P.parseCSV(csv, options);
  assert.deepEqual(result.rows.map(r=>r.description), ["Total Fuel","Opening Cafe"]);
  assert.equal(result.unmatched.length,1);
});
test("conflicting directions require manual review", () => {
  for (const [column,amount] of [["Debit","10.00 CR"],["Credit","10.00 DR"],["Credit","-15.00"]]) {
    const row=P.parseCSV("Date,Description,"+column+"\n2025-01-01,Mock,"+amount,options).rows[0];
    assert.equal(row.selected,false);
    assert.match(row.warning,/conflict/i);
  }
});
test("PDF balance-only cells never become income", () => {
  const item=(str,x,y)=>({str,width:40,transform:[1,0,0,1,x,y]});
  const lines=P.textLines([item("Debit",200,60),item("Credit",300,60),item("Balance",400,60),
    item("01/03/2025",0,30),item("Mock",80,30),item("500.00 CR",400,30)],1);
  const result=P.parseStatementLines(lines,options);
  assert.equal(result.rows.some(r=>r.cents===50000||r.selected),false);
  assert.ok(result.unmatched.length||result.rows[0].warning);
});
test("CSV named unknown and archived accounts stay unselected",()=>{
  const rows=P.parseCSV("Date,Description,Account,Debit\n2025-01-01,A,Unknown,10\n2025-01-01,B,Old,11",options).rows;
  assert.deepEqual(rows.map(r=>[r.account,r.selected]),[["",false],["Old",false]]);
});
test("indexed duplicates retain exact, similar and independent account semantics",()=>{
  const r={account:"Cash",date:"2025-01-01",type:"Expense",cents:1200,description:"Cafe"};
  const index=P.duplicateIndex([r]);
  assert.equal(index.match({...r,description:"CAFÉ!"}),"Exact match");
  assert.match(index.match({...r,description:"Bar"}),/Similar/);
  assert.equal(index.match({...r,account:"Other"}),"");
  const prior={...r,type:"Refund"};
  assert.equal(index.match(prior),"");
  index.add(prior);
  assert.equal(index.match(prior),"Exact match");
});
test("lock serializes simultaneous commits and rejects stale snapshots",async()=>{
  const {createStore}=require("./ledger-store.js");
  let data=null,pending=Promise.resolve();
  const storage={getItem:()=>data,setItem:(_,s)=>{data=s}};
  const locks={request:(_,fn)=>pending=pending.then(fn,fn)};
  const a=createStore("test",storage,locks),b=createStore("test",storage,locks);
  const results=await Promise.allSettled([a.save({item:1}),b.save({item:2})]);
  assert.equal(results.filter(r=>r.status==="fulfilled").length,1);
  assert.equal(JSON.parse(data).item,1);
  assert.equal(JSON.parse(data).revision,1);
  await assert.rejects(b.save({item:3}),/another tab/i);
});
test("CSV round-trip preserves descriptions, typed rows, category and account",()=>{
  const {toCSV}=require("./app.js");
  const records=["Total Fuel","Closing Balance","=demo","'+demo","A  B"].map(description=>({
    description,date:"2025-01-03",cents:102,type:"Transfer",account:"-Mock",category:"Internal Transfer"
  }));
  const result=P.parseCSV(toCSV(records),{allowedAccounts:["-Mock"],allowedCategories:["Internal Transfer"]});
  assert.deepEqual(result.rows.map(({description,date,cents,type,account,category})=>({description,date,cents,type,account,category})),records);
});

test("cash flow uses integer sen and excludes transfers",()=>{
  const {totals}=require("./app.js");
  const t=totals([{type:"Income",cents:5000},{type:"Expense",category:"Groceries",cents:1500},
    {type:"Refund",category:"Groceries",cents:300},{type:"Transfer",cents:900}]);
  assert.equal(t.net,3800);
  assert.equal(t.transfers,1);
  assert.deepEqual(t.cats,[["Groceries",1200]]);
});
test("storage errors preserve the snapshot and never fall back to unlocked writes",async()=>{
  const {createStore}=require("./ledger-store.js");
  let raw=null,fail=true;
  const storage={getItem:()=>raw,setItem:(_,s)=>{if(fail)throw Error("full");raw=s}};
  const store=createStore("test",storage,{request:(_,run)=>run()});
  await assert.rejects(store.save({a:1}),/full/);
  assert.equal(store.read(),null);
  fail=false;
  await assert.rejects(createStore("test",storage,null).save({a:1}),/HTTPS/);
  assert.equal(raw,null);
  await store.save({a:2});
  assert.deepEqual(store.read(),{a:2,revision:1});
  raw="null";
  assert.throws(()=>createStore("test",storage,null));
});
test("backup checks schema, version and accidental changes",async()=>{
  const {encodeBackup,decodeBackup}=require("./ledger-store.js");
  const source={amount:99};
  const valid=x=>Number.isInteger(x.amount);
  const raw=await encodeBackup(source);
  assert.deepEqual((await decodeBackup(raw,valid)).data,source);
  await assert.rejects(decodeBackup(raw.replace('"amount":99','"amount":98'),valid));
  await assert.rejects(decodeBackup(raw.replace('"version":1','"version":2'),valid));
  await assert.rejects(decodeBackup(await encodeBackup({amount:"bad"}),valid));
  await assert.rejects(decodeBackup("{",valid));
});
test("ambiguous single amount and multiple amounts require review",()=>{
  const single=P.parseStatementLines(["01/03/2025 Mock 500.00 CR"],{account:"Cash",balance:true});
  assert.equal(single.rows[0].selected,false);
  const multiple=P.parseStatementLines(["01/03/2025 Mock 10.00 15.00 500.00"],{account:"Cash",balance:true});
  assert.equal(multiple.rows[0].selected,false);
});
test("old Pocket export and real debit/credit rows remain usable",()=>{
  const old=P.parseCSV("Description,Date,Amount (MYR),Type,Category,Account\nClosing Balance,2025-01-01,10,Expense,Other,Cash",options);
  assert.equal(old.rows[0].cents,1000);
  const csv=P.parseCSV("Date,Description,Debit,Credit\n2025-03-01,A,10,\n2025-03-02,B,,20",options);
  assert.deepEqual(csv.rows.map(r=>r.type),["Expense","Income"]);
});

test("duplicate queries never rescan the original list",()=>{
  let reads=0;
  const history=Array.from({length:200},(_,i)=>({
    get account(){reads++;return "Cash"},date:"2025-01-01",type:"Expense",cents:i+1,description:"Mock"
  }));
  const index=P.duplicateIndex(history);
  const initial=reads;
  for(let i=0;i<200;i++)assert.equal(index.match({
    account:"Cash",date:"2025-01-01",type:"Expense",cents:i+1,description:"Mock"
  }),"Exact match");
  assert.equal(reads,initial);
});
