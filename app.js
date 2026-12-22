"use strict";
const TYPES=["Expense","Income","Transfer","Refund"];

const defaults=()=>[
  {"name":"CIMB","kind":"Bank account","color":"Ruby","archived":false},
  {"name":"Maybank","kind":"Bank account","color":"Gold","archived":false},
  {"name":"Cash","kind":"Cash","color":"Forest","archived":false},
  {"name":"Credit Card","kind":"Credit card","color":"Slate","archived":false},
  {"name":"E-Wallet","kind":"Digital wallet","color":"Ocean","archived":false},
  {"name":"Other","kind":"Other account","color":"Plum","archived":false}
];
const ACCOUNTS=defaults().map(a=>a.name);
const CATEGORIES=["Food & Drink","Groceries","Transport","Housing","Bills & Utilities","Shopping","Subscriptions","Health","Entertainment","Travel","Education","Family & Gifts","Salary","Interest","Internal Transfer","Other"];
const COLORS=["#cb3048","#e6a23a","#456995","#886bb5","#388d7c","#e88465","#6485c1","#9d9da9"];
const KEY="pocket-expense-tracker-v1";
const money=n=>new Intl.NumberFormat("en-MY",{style:"currency",currency:"MYR",currencyDisplay:"narrowSymbol"}).format(n/100);
function dateLocal(d=new Date()){return [d.getFullYear(),String(d.getMonth()+1).padStart(2,"0"),String(d.getDate()).padStart(2,"0")].join("-")}
function totals(list){const cats=new Map();let income=0,spend=0,transfers=0;for(const r of list){if(r.type==="Income")income+=r.cents;else if(r.type==="Transfer")transfers++;else{const amount=r.type==="Refund"?-r.cents:r.cents;spend+=amount;cats.set(r.category,(cats.get(r.category)||0)+amount)}}return {income,spend,net:income-spend,transfers,count:list.length,cats:[...cats].sort((a,b)=>b[1]-a[1]),rate:income>0?(income-spend)/income*100:null}}
function valid(r){return validRecord(r,ACCOUNTS)}
function validRecord(r,names){if(!r||typeof r.id!=="string"||typeof r.description!=="string"||!r.description.trim()||r.description.length>100||typeof r.date!=="string"||!/^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(r.date)||!Number.isSafeInteger(r.cents)||r.cents<=0||r.cents>99999999999||!TYPES.includes(r.type)||!names.includes(r.account)||!CATEGORIES.includes(r.category))return false;const d=new Date(r.date+"T00:00:00Z");return !Number.isNaN(d.valueOf())&&d.toISOString().slice(0,10)===r.date}
function csvCell(v){let s=String(v);if(/^(?:'|[\s]*[=+\-@\t\r])/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"'}
function toCSV(list){return [["Description","Date","Amount (MYR)","Type","Category","Account","Pocket CSV v1"],...list.map(r=>[r.description,r.date,(r.cents/100).toFixed(2),r.type,r.category,r.account,"1"])].map(row=>row.map(csvCell).join(",")).join("\r\n")}
function seed(){const d=new Date(),m=dateLocal(d).slice(0,7),day=d.getDate();return [
["Demo salary",1,320000,"Income","Salary","Maybank"],["Demo rent",2,85000,"Expense","Housing","Maybank"],["Demo groceries",3,13240,"Expense","Groceries","CIMB"],["Demo lunch",4,1750,"Expense","Food & Drink","Cash"],["Demo petrol",5,6500,"Expense","Transport","CIMB"],["Demo streaming",6,2990,"Expense","Subscriptions","Credit Card"],["Demo internet",7,8900,"Expense","Bills & Utilities","Maybank"],["Demo clothes",8,14000,"Expense","Shopping","Credit Card"],["Demo refund",9,2000,"Refund","Shopping","Credit Card"],["Demo savings transfer",10,50000,"Transfer","Internal Transfer","Maybank"],["Demo cafe",11,2350,"Expense","Food & Drink","E-Wallet"],["Demo groceries",12,12160,"Expense","Groceries","Maybank"]].map(([description,i,cents,type,category,account],j)=>({id:"demo-"+j,description,date:m+"-"+String(Math.min(i,day)).padStart(2,"0"),cents,type,category,account}))}
if(typeof module!=="undefined"&&module.exports){module.exports={totals,valid,seed,toCSV,dateLocal};}else{
const ICONS={"home":"<path d='M3 10.5 12 3l9 7.5V21h-6v-7H9v7H3z'/>","transactions":"<path d='M4 6h16M4 12h16M4 18h16'/><path d='M7 3v6m10 0v6m-7 0v6'/>","plus":"<path d='M12 5v14M5 12h14'/>","plan":"<path d='M5 21V4m0 1c5-5 9 4 15-1v11c-6 5-10-4-15 1'/>","more":"<circle cx='5' cy='12' r='1'/><circle cx='12' cy='12' r='1'/><circle cx='19' cy='12' r='1'/>","user":"<circle cx='12' cy='8' r='4'/><path d='M4 21c0-5 3-8 8-8s8 3 8 8'/>","calendar":"<rect x='3' y='5' width='18' height='16' rx='3'/><path d='M7 3v4m10-4v4M3 10h18'/>","arrow":"<path d='M5 12h14m-6-6 6 6-6 6'/>","out":"<path d='M6 18 18 6M6 6h12v12'/>","in":"<path d='M18 6 6 18M6 6v12h12'/>","transfer":"<path d='M3 7h17l-4-4m4 4-4 4M21 17H4l4-4m-4 4 4 4'/>","chart":"<path d='M4 20V10m8 10V4m8 16v-8'/>","bank":"<path d='M3 9 12 3l9 6H3zm2 2v7m5-7v7m4-7v7m5-7v7M3 21h18'/>","card":"<rect x='3' y='5' width='18' height='14' rx='3'/><path d='M3 10h18M7 15h4'/>","wallet":"<rect x='3' y='5' width='18' height='14' rx='3'/><path d='M3 9h18m-5 5h3'/>","edit":"<path d='m4 20 4-1L20 7l-3-3L5 16zM14 7l3 3'/>","trash":"<path d='M4 6h16m-14 0 1 15h10l1-15M9 6V3h6v3M10 10v7m4-7v7'/>","download":"<path d='M12 3v12m-5-5 5 5 5-5M4 17v4h16v-4'/>","moon":"<path d='M21 13A9 9 0 1 1 11 3a7 7 0 0 0 10 10z'/>","close":"<path d='m6 6 12 12M18 6 6 18'/>"};
const swatches={
  Ruby:"#e32d46",Gold:"#edb322",Forest:"#308859",Slate:"#545965",Ocean:"#326ed2",Plum:"#8154ab",
  Tangerine:"#fa7622",Rose:"#ed5297",Olive:"#869822",Mint:"#30c995",Teal:"#058a91",Sky:"#54c7ef",
  Indigo:"#463bd2",Cocoa:"#965435"
};
const isInvestment=a=>a.kind==="Investment";
const customColor=color=>typeof color==="string"&&/^#[0-9a-f]{6}$/i.test(color);
const accountIcons={
  "Bank account": "bank",
  "Cash": "wallet",
  "Credit card": "card",
  "Digital wallet": "wallet",
  "Other account": "wallet",
  "Investment": "reports"
};
const $=id=>document.getElementById(id);
function mk(tag,text,cls){const e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(cls)e.className=cls;return e}
function icon(n){const s=document.createElementNS("http://www.w3.org/2000/svg","svg");s.setAttribute("class","icon");s.setAttribute("viewBox","0 0 24 24");s.setAttribute("aria-hidden","true");s.innerHTML=ICONS[n]||ICONS.more;return s}
function fillOptions(el,items){for(const v of items){const o=mk("option",v);o.value=v;el.append(o)}}
const ESC={ "Food & Drink":"🍜","Groceries":"🛒","Transport":"🚗","Housing":"⌂","Bills & Utilities":"⚡","Shopping":"🛍","Subscriptions":"▣","Health":"✚","Entertainment":"♫","Travel":"✈","Education":"▤","Family & Gifts":"♡","Salary":"↓","Interest":"↘","Internal Transfer":"⇄","Other":"•"};
const idNew=()=>typeof crypto.randomUUID==="function"?crypto.randomUUID():Date.now().toString(36)+Math.random().toString(36).slice(2);
const validCents=(v,zero=false)=>Number.isSafeInteger(v)&&v>=(zero?0:1)&&v<=99999999999;
const freshPlan=()=>({demo:{budgets:[{category:"Groceries",cents:40000},{category:"Food & Drink",cents:25000},{category:"Transport",cents:20000}],goals:[{id:"demo-goal",name:"Emergency fund",target:1000000,saved:320000}]},real:{budgets:[],goals:[]}});
function validPlan(p){return p&&["demo","real"].every(m=>p[m]&&Array.isArray(p[m].budgets)&&Array.isArray(p[m].goals)&&p[m].budgets.every(b=>b&&CATEGORIES.includes(b.category)&&validCents(b.cents))&&p[m].goals.every(g=>g&&typeof g.id==="string"&&typeof g.name==="string"&&g.name.trim()&&g.name.length<=80&&validCents(g.target)&&validCents(g.saved,true)))}
const palette=Object.keys(swatches);
const kinds=Object.keys(accountIcons);

const freshAccounts=()=>({demo:defaults(),real:defaults()});
const nameKey=name=>name.normalize("NFKC").toLowerCase();
function validBalance(b){
  if(b==null)return true;
  if(typeof b.date!=="string"||!Number.isSafeInteger(b.cents)||Math.abs(b.cents)>99999999999||!/^\d{4}-\d{2}-\d{2}$/.test(b.date))return false;
  const date=new Date(b.date+"T00:00:00Z");
  return Number.isFinite(date.valueOf())&&date.toISOString().slice(0,10)===b.date;
}
function validLedger(rows,accounts){
  if(!Array.isArray(rows)||!Array.isArray(accounts))return false;
  const keys=new Set();
  for(const a of accounts){
    if(!a||typeof a.name!=="string"||!a.name||a.name.trim()!==a.name||a.name.length>40||
       !kinds.includes(a.kind)||(!palette.includes(a.color)&&!customColor(a.color))||!validBalance(a.balance)||typeof a.archived!=="boolean"||
       keys.has(nameKey(a.name)))return false;
    keys.add(nameKey(a.name));
  }
  const names=accounts.map(a=>a.name);
  return rows.every(r=>validRecord(r,names));
}
const accounts=()=>state.accounts[state.mode];
const activeNames=()=>accounts().filter(a=>!a.archived).map(a=>a.name);
function accountStyle(a){
  const color=swatches[a.color]||a.color;
  // Darken only as needed to keep white text above 4.5:1, even on custom colors.
  const channels=color.slice(1).match(/../g).map(hex=>parseInt(hex,16));
  let shade=0;
  for(;shade<0.54;shade+=0.05){
    const [r,g,b]=channels.map(n=>{
      const x=n*(1-shade)/255;
      return x<=0.04045?x/12.92:((x+0.055)/1.055)**2.4;
    });
    if(0.2126*r+0.7152*g+0.0722*b<0.175)break;
  }
  const gradient="linear-gradient(125deg,rgba(0,0,0,"+shade+"),rgba(0,0,0,"+(shade+0.32)+"))";
  return [gradient+","+color,a.kind,accountIcons[a.kind]];
}
const defaultInclusion=()=>({demo:false,real:false});
let legacyTheme="light";
try{if(localStorage.getItem("pocket-theme")==="dark")legacyTheme="dark"}catch{}
let state={theme:legacyTheme,includeInvestments:defaultInclusion(),accounts:freshAccounts(),mode:"demo",demo:seed(),real:[],plan:freshPlan()},period=dateLocal().slice(0,7),walletAccount="CIMB",editId=null,deleteId=null,planEdit=null,planDelete=null;
function warn(message){
  const notice=$("notice");
  notice.hidden=false;
  notice.textContent=message;
  if(message.includes("another tab")){
    const reload=mk("button","Reload latest data","btn light small");
    reload.onclick=()=>location.reload();
    notice.append(" ",reload);
  }
}
const modes=["demo","real"];
const unique=(items,field)=>new Set(items.map(x=>x[field])).size===items.length;
function validData(data){
  return !!data && typeof data==="object" && !("storageBlocked" in data) && modes.includes(data.mode) &&
    ["light","dark"].includes(data.theme) && validPlan(data.plan) &&
    (data.revision===undefined||Number.isSafeInteger(data.revision)&&data.revision>=0) &&
    modes.every(m=>{
      const p=data.plan[m];
      return typeof data.includeInvestments?.[m]==="boolean" &&
        validLedger(data[m],data.accounts?.[m]) && data[m].every(r=>r.id.trim()) &&
        unique(data[m],"id") && unique(p.budgets,"category") &&
        p.goals.every(g=>g.id.trim()) && unique(p.goals,"id");
    });
}
let store,busy=false;
const conflict="Changes in another tab. Copy unsaved input, then reload this page to continue.";
function checkFresh(){
  try{if(store?.stale())warn(conflict)}catch{warn("Cannot check browser storage. Reload before saving.")}
}
window.addEventListener("storage",e=>{if(!e.key||e.key===KEY)checkFresh()});
window.addEventListener("pageshow",checkFresh);
try{
  store=createStore(KEY,localStorage,navigator.locks);
  const saved=store.read();
  if(saved!==null){
    if(saved.accounts===undefined)saved.accounts=freshAccounts();
    if(saved.includeInvestments===undefined)saved.includeInvestments=defaultInclusion();
    if(saved.plan===undefined)saved.plan=freshPlan();
    if(saved.theme===undefined)saved.theme=state.theme;
    if(!validData(saved))throw Error("Invalid saved data");
    state=saved;
  }
}catch{
  store=null;
  warn("Cannot read saved data. Saving and replacement are disabled to protect your original data.");
}
function saveWarning(message){
  warn(message);
  const dialog=document.querySelector("dialog[open]");
  if(dialog){
    let error=dialog.querySelector(".save-warning");
    if(!error){
      error=mk("p","","formerr save-warning");
      error.setAttribute("role","alert");
      dialog.append(error);
      dialog.addEventListener("close",()=>error.remove(),{once:true});
    }
    error.textContent=message;
    error.scrollIntoView({block:"nearest"});
  }
}
async function commit(changes){
  if(busy)return false;
  if(!store){saveWarning("Storage unavailable. No changes saved.");return false}
  busy=true;
  const dialog=document.querySelector("dialog[open]");
  document.body.inert=true;
  if(dialog)dialog.inert=true;
  try{
    const next={...state,...changes};
    if(!validData(next))throw Error("Invalid records");
    state=await store.save(next);
    $("notice").hidden=true;
    document.querySelectorAll(".save-warning").forEach(el=>el.remove());
    return true;
  }catch(error){
    const message=error.message||"";
    saveWarning(message.includes("another tab")?conflict:message.startsWith("Open Pocket")?message:
      "Could not save. Data is unchanged. Check browser storage and try again.");
    return false;
  }finally{
    document.body.inert=false;
    if(dialog)dialog.inert=false;
    busy=false;
  }
}
document.addEventListener("cancel",e=>{if(busy)e.preventDefault()},true);




function list(){return state[state.mode]}
function plan(){return state.plan[state.mode]}
fillOptions($("category"),CATEGORIES);fillOptions($("plan-cat"),CATEGORIES.filter(c=>!["Salary","Interest","Internal Transfer"].includes(c)));
function monthLabel(m){return new Intl.DateTimeFormat("en-MY",{month:"long",year:"numeric",timeZone:"UTC"}).format(new Date(m+"-01T00:00:00Z"))}
function periods(){const months=[...new Set([dateLocal().slice(0,7),...list().map(r=>r.date.slice(0,7)),...(period!=="all"?[period]:[])])].sort().reverse();$("period").replaceChildren();for(const m of [...months,"all"]){let o=mk("option",m==="all"?"All time":monthLabel(m));o.value=m;$("period").append(o)}$("period").value=period}
function periodRows(){return list().filter(r=>period==="all"||r.date.startsWith(period))}
const sortRows=rows=>[...rows].sort((a,b)=>b.date.localeCompare(a.date)||a.description.localeCompare(b.description));
function shown(){const q=$("search").value.trim().toLowerCase(),t=$("type-filter").value,a=$("account-filter").value;return sortRows(periodRows().filter(r=>(!t||r.type===t)&&(!a||r.account===a)&&(!q||[r.description,r.category,r.account].some(v=>v.toLowerCase().includes(q)))))}
function showView(id,scroll=true){if(!["home","transactions","accounts","reports","plan","more"].includes(id))id="home";for(const view of document.querySelectorAll(".view"))view.hidden=view.id!=="view-"+id;for(const nav of document.querySelectorAll("[data-nav]")){const active=nav.dataset.nav===id||(nav.closest(".bottom-nav")&&["accounts","reports"].includes(id)&&nav.dataset.nav==="more");nav.classList.toggle("active",active);if(active)nav.setAttribute("aria-current","page");else nav.removeAttribute("aria-current")}$("page-title").textContent={home:"Home",transactions:"Transactions",accounts:"Accounts",reports:"Analytics",plan:"Goals & Budgets",more:"More"}[id];if(scroll)window.scrollTo(0,0)}
function go(id){if(location.hash==="#"+id)showView(id);else location.hash=id}
window.addEventListener("hashchange",()=>showView(location.hash.slice(1)));
document.querySelectorAll("[data-go]").forEach(b=>b.onclick=()=>go(b.dataset.go));
function renderWallet(){
  const names=accounts().filter(a=>!a.archived&&!isInvestment(a)).map(a=>a.name);
  if(!names.includes(walletAccount))walletAccount=names[0]||"";
  $("wallet-card").hidden=!walletAccount;
  if(!walletAccount){
    $("wallet-tabs").replaceChildren(mk("small","Add or restore an account in Accounts."));
    return;
  }
  const current=accounts().find(a=>a.name===walletAccount);
  $("wallet-recorded").textContent="Recorded balance: "+recorded(current);
  $("wallet-card").onclick=()=>editBalance(current);
  const [bg,kind,ico]=accountStyle(current);const card=$("wallet-card"),t=totals(periodRows().filter(r=>r.account===walletAccount));card.style.background=bg;$("wallet-name").textContent=walletAccount;$("wallet-kind").textContent=kind;card.querySelector(".bank-icon").replaceChildren(icon(ico));$("wallet-net").textContent=money(t.net);$("wallet-income").textContent=money(t.income);$("wallet-spend").textContent=money(t.spend);
const tabs=$("wallet-tabs");tabs.replaceChildren();for(const account of names){const btn=mk("button",account);btn.type="button";btn.setAttribute("aria-pressed",account===walletAccount);btn.onclick=()=>{walletAccount=account;renderWallet();tabs.querySelector('[aria-pressed="true"]').focus();};tabs.append(btn)}}
function historyFor(name,allTime=false){
  if(allTime){period="all";render()}
  $("search").value="";
  $("type-filter").value="";
  $("account-filter").value=name;
  renderTable();
  go("transactions");
}
function accountOptions(select,current,includeArchived=false){
  select.replaceChildren();
  if(includeArchived)select.add(new Option("All accounts",""));
  for(const a of accounts()){
    if(!a.archived||includeArchived||a.name===current)
      select.add(new Option(a.name+(isInvestment(a)?" (investment)":"")+(a.archived?" (archived)":""),a.name));
  }
  select.value=Array.from(select.options).some(o=>o.value===current)?current:"";
}
const recorded=a=>a.balance?money(a.balance.cents):"Not set";
const valueLabel=a=>isInvestment(a)?"Market value":"Recorded balance";
function editBalance(a){
  const dialog=$("balance-dialog"),amount=$("balance-amount"),date=$("balance-date");
  $("balance-title").textContent=a.name;
  $("amount-label").textContent=valueLabel(a)+" (RM)";
  $("balance-hint").textContent=a.kind==="Credit card"?"Enter money owed as a negative amount, e.g. -150.00. Use a positive amount for credit in your favor.":
    isInvestment(a)?"Enter the current market value from your own records.":"Use a negative amount for money owed.";
  $("balance-error").hidden=true;
  amount.value=a.balance?(a.balance.cents/100).toFixed(2):"";
  date.max=dateLocal();
  date.value=a.balance?.date||date.max;
  $("close-balance").onclick=()=>dialog.close();
  $("balance-history").onclick=()=>{dialog.close();historyFor(a.name,true)};
  $("balance-form").onsubmit=async e=>{
    e.preventDefault();
    const balance=amount.value===""?null:{cents:Math.round(amount.valueAsNumber*100),date:date.value};
    if(validBalance(balance)&&await saveAccounts(accounts().map(x=>x===a?{...a,balance}:x)))dialog.close();
    else $("balance-error").hidden=false;
  };
  dialog.showModal();
  amount.focus();
  amount.select();
}
function balanceBlock(title,items){
  const known=items.filter(a=>a.balance);
  const sum=known.reduce((n,a)=>n+a.balance.cents,0);
  const block=mk("div"),missing=items.length-known.length;
  block.append(mk("b",title),mk("strong",known.length?money(sum):"Not set"));
  block.append(mk("small",!items.length?"No active accounts":missing?
    (known.length?"Partial · ":"")+missing+" of "+items.length+" unset":"All values entered"));
  return block;
}
function renderBalances(){
  const active=accounts().filter(a=>!a.archived),regular=active.filter(a=>!isInvestment(a));
  const investments=active.filter(isInvestment),mode=state.mode,include=state.includeInvestments[mode];
  for(const panel of document.querySelectorAll(".record-summary")){
    const label=mk("label",undefined,"balance-toggle"),input=mk("input");
    input.type="checkbox";
    input.checked=include;
    input.onchange=async()=>{
      const desired=input.checked;
      input.checked=include;
      await commit({includeInvestments:{...state.includeInvestments,[mode]:desired}});

      renderBalances();
    };
    label.append(input,"Include investments in total");
    const investmentBlock=balanceBlock("Investment value",investments);
    if(panel.closest("#view-home")){
      const link=mk("button","Manage investments");
      link.id="investment-link";
      link.onclick=()=>{go("accounts");window.addEventListener("hashchange",()=>$("investment-head").scrollIntoView({block:"center"}),{once:true})};
      investmentBlock.append(link);
    }
    panel.replaceChildren(balanceBlock("Total recorded balance",include?active:regular),
      balanceBlock("Regular accounts",regular),investmentBlock,label);
    label.append(mk("small","Manual values ignore the period filter"));
  }
}
function renderAccounts(){
  accountOptions($("account-filter"),$("account-filter").value,true);
  renderBalances();
  const investments=$("investment-cards");
  investments.replaceChildren();
  const box=$("account-cards"),archived=$("archived-list");
  box.replaceChildren();
  archived.replaceChildren();
  for(const a of accounts()){
    const account=a.name;
    const used=!!a.balance||list().some(r=>r.account===account);
    const action=mk("button",used?"Archive":"Remove","btn light small");
    action.setAttribute("aria-label",action.textContent+" "+account);
    action.onclick=()=>confirmAccount(a,used);
    if(a.archived){
      const row=mk("div",undefined,"settings-row");
      const history=mk("button",account+(isInvestment(a)?" (investment)":""),"link-btn"),restore=mk("button","Restore","btn light small");
      history.onclick=()=>historyFor(account,true);
      restore.onclick=()=>saveAccounts(accounts().map(x=>x===a?{...x,archived:false}:x),account);
      row.append(history,restore);
      if(!used)row.append(action);
      archived.append(row);
      continue;
    }
    const [bg,kind,ico]=accountStyle(a);
    const c=mk("button",undefined,"account-card"),head=mk("div",undefined,"card-header");
    const mark=mk("div",undefined,"bank-icon"),desc=mk("div"),val=mk("div");
    c.style.background=bg;
    mark.append(icon(ico));
    desc.append(mk("b",account),mk("small",kind));
    head.append(mark,desc);
    val.append(mk("small",valueLabel(a)),mk("strong",recorded(a)));
    c.append(head,val,mk("small",a.balance?"As of "+a.balance.date:"Tap to set value"));
    if(!isInvestment(a)){
      const t=totals(periodRows().filter(r=>r.account===account));
      c.append(mk("small","Period net flow: "+money(t.net)));
    }
    c.setAttribute("aria-label","Edit "+account+" balance");
    c.onclick=()=>editBalance(a);
    const item=mk("div",undefined,"account-item");
    item.append(c,action);
    (isInvestment(a)?investments:box).append(item);
  }
  $("no-accounts").hidden=!!box.childElementCount;
  $("archived-panel").hidden=!archived.childElementCount;
}
async function saveAccounts(next,selected){
  if(!await commit({accounts:{...state.accounts,[state.mode]:next}}))return false;


  if(selected)walletAccount=selected;
  render();
  return true;
}
function confirmAccount(a,used){
  const dialog=$("account-confirm"),verb=used?"Archive":"Remove";
  $("account-question").textContent=verb+" account?";
  $("account-confirm-text").textContent=a.name+(used?
    " will be excluded from totals, new transactions and imports. You can restore it with its recorded value and history anytime.":
    " has no transactions. This will permanently remove it from this ledger.");
  $("confirm-account").textContent=verb;
  $("confirm-account").onclick=async()=>{
    if(!await saveAccounts(used?accounts().map(x=>x===a?{...x,archived:true}:x):accounts().filter(x=>x!==a)))return;
    dialog.close();
  };
  dialog.showModal();
}
$("keep-account").onclick=()=>$("account-confirm").close();
fillOptions($("account-kind"),kinds);
let colorChosen=false;
function selectColor(color,manual=true){
  colorChosen=manual;
  $("color-name").textContent=color;
  for(const input of $("swatches").children)input.checked=input.value===color;
}
for(const color of palette){
  const input=mk("input");
  input.type="radio";
  input.name="swatch";
  input.value=input.title=color;
  input.setAttribute("aria-label",color);
  input.style.background=swatches[color];
  input.onchange=()=>selectColor(color);
  $("swatches").append(input);
}
$("custom-color").oninput=e=>selectColor(e.target.value);
$("custom-color").onclick=e=>selectColor(e.target.value);
function defaultColor(kind){return defaults().find(a=>a.kind===kind)?.color||"Teal"}
$("account-kind").onchange=e=>{if(!colorChosen)selectColor(defaultColor(e.target.value),false)};
$("add-investment").onclick=()=>{
  $("add-account").click();
  $("account-kind").value="Investment";
  selectColor("Teal",false);
};
$("account-cancel").onclick=()=>$("account-dialog").close();
$("add-account").onclick=()=>{
  $("account-form").reset();
  selectColor(defaultColor($("account-kind").value),false);
  $("account-error").hidden=true;
  $("account-ledger").textContent=state.mode==="demo"?"Demo ledger · fictional accounts only":"My ledger · saved on this device";
  $("account-dialog").showModal();
  $("account-name").focus();
};
$("account-form").onsubmit=async e=>{
  e.preventDefault();
  const name=$("account-name").value.trim().replace(/\s+/g," "),kind=$("account-kind").value;
  const error=$("account-error");
  if(!name||accounts().some(a=>nameKey(a.name)===nameKey(name))){
    error.textContent=name?"That name is already in use. Check archived accounts too.":"Enter an account name.";
    error.hidden=false;
    $("account-name").focus();
    return;
  }
  const color=$("color-name").textContent;
  const account={name,kind,color,archived:false};
  if(await saveAccounts([...accounts(),account],isInvestment(account)?null:name)){
    $("account-dialog").close();
    if(isInvestment(account))editBalance(account);
  }
  else{error.textContent="Could not save this account on this device.";error.hidden=false}
};
function txRow(r,compact=false){const row=mk("div",undefined,"tx-row"),category=mk("div",ESC[r.category]||"•","category-icon"),main=mk("div",undefined,"tx-main"),value=mk("div",undefined,"tx-value"),sign=r.type==="Expense"?"−":r.type==="Income"||r.type==="Refund"?"+":"";
main.append(mk("b",r.description),mk("small",r.category+" · "+r.account+(compact?" · "+r.date:"")));value.append(mk("b",sign+money(r.cents),r.type==="Expense"?"negative":r.type==="Transfer"?"":"positive"),mk("small",r.type));row.append(category,main,value);const edit=mk("button");edit.append(icon("edit"));edit.setAttribute("aria-label","Edit "+r.description);edit.onclick=()=>openEditor(r);row.append(edit);if(!compact){const del=mk("button");del.append(icon("trash"));del.setAttribute("aria-label","Delete "+r.description);del.onclick=()=>{deleteId=r.id;$("delete-text").textContent="Delete ‘"+r.description+"’ from this ledger?";$("remove-dialog").showModal()};row.append(del)}return row}
function renderTable(){const rows=shown(),r=$("rows");r.replaceChildren();$("rowcount").textContent=rows.length+" of "+periodRows().length+" records";$("empty").hidden=rows.length>0;let previous=null;for(const item of rows){if(item.date!==previous){r.append(mk("div",item.date,"date-group"));previous=item.date}r.append(txRow(item))}}
function renderRecent(){const recent=$("recent");recent.replaceChildren();const rows=sortRows(periodRows()).slice(0,7);if(!rows.length)recent.append(mk("p","No activity yet. Add your first transaction.","empty"));else rows.forEach(r=>recent.append(txRow(r,true)))}
function renderReports(ts){const cats=ts.cats.filter(c=>c[1]!==0),positive=cats.filter(c=>c[1]>0).reduce((s,c)=>s+c[1],0),max=Math.max(1,...cats.map(c=>Math.abs(c[1]))),ch=$("chart"),segments=[];let cursor=0;ch.replaceChildren();if(!cats.length)ch.append(mk("div","No spending in this period.","empty"));
cats.forEach(([name,amount],i)=>{const color=amount<0?"#92929e":COLORS[i%COLORS.length];if(amount>0&&positive){const next=cursor+amount/positive*100;segments.push(color+" "+cursor+"% "+next+"%");cursor=next}const row=mk("div",undefined,"bar-row"),nm=mk("span",undefined,"bar-name"),dot=mk("span",undefined,"bar-dot"),track=mk("div",undefined,"bar-track"),fill=mk("div",undefined,"bar-fill");dot.style.background=color;nm.append(dot,mk("span",name));fill.style.width=(Math.abs(amount)/max*100)+"%";fill.style.background=color;track.append(fill);row.append(nm,track,mk("span",money(amount),"num"));ch.append(row)});
$("donut").style.background=segments.length?"conic-gradient("+segments.join(",")+")":"";$("donut").setAttribute("aria-label","Positive category spending distribution; negative categories excluded from ring");
$("donut-total").textContent=money(ts.spend);$("report-income").textContent=money(ts.income);$("report-spend").textContent=money(ts.spend);$("report-net").textContent=money(ts.net);$("report-rate").textContent=ts.rate===null?"—":ts.rate.toFixed(0)+"%";$("topcat").textContent=ts.cats.find(c=>c[1]>0)?.[0]||"—";$("transfers").textContent=ts.transfers;$("report-count").textContent=ts.count}
function planRow(name,caption,pct,edit,remove){const row=mk("div",undefined,"plan-row"),head=mk("div",undefined,"section-head"),actions=mk("div",undefined,"plan-actions"),e=mk("button","Edit"),d=mk("button","Remove"),progress=mk("div",undefined,"progress"),bar=mk("div");e.onclick=edit;d.onclick=remove;e.setAttribute("aria-label","Edit "+name);d.setAttribute("aria-label","Remove "+name);actions.append(e,d);head.append(mk("b",name),actions);bar.style.width=Math.max(0,Math.min(100,pct))+"%";if(pct>100)bar.classList.add("over");progress.append(bar);row.append(head,mk("small",caption),progress);return row}
function renderPlan(){const b=$("budget-list"),g=$("goal-list"),m=period==="all"?dateLocal().slice(0,7):period,spent=totals(list().filter(r=>r.date.startsWith(m))).cats;$("budget-period").textContent="Showing "+monthLabel(m)+(period==="all"?" (current month)":"");b.replaceChildren();g.replaceChildren();if(!plan().budgets.length)b.append(mk("div","No budgets yet. Set a category limit.","empty"));if(!plan().goals.length)g.append(mk("div","No goals yet. Start with something you're saving for.","empty"));
for(const item of plan().budgets){const n=spent.find(x=>x[0]===item.category)?.[1]||0;b.append(planRow(item.category,money(n)+" of "+money(item.cents)+" · "+(n>item.cents?money(n-item.cents)+" over":money(item.cents-n)+" left"),n/item.cents*100,()=>openPlan("budget",item),()=>removePlan("budget",item)))}
for(const item of plan().goals){g.append(planRow(item.name,money(item.saved)+" of "+money(item.target)+" · "+Math.round(item.saved/item.target*100)+"%",item.saved/item.target*100,()=>openPlan("goal",item),()=>removePlan("goal",item)))}}
function render(){periods();$("demo-mode").setAttribute("aria-pressed",state.mode==="demo");$("real-mode").setAttribute("aria-pressed",state.mode==="real");$("banner").replaceChildren(mk("span","","dot"),mk("span",state.mode==="demo"?"Demo · fictional records":"My ledger · local only"));const t=totals(periodRows());$("net").textContent=money(t.net);$("hero-text").textContent=t.net<0?"Spending exceeded income in this period.":"Income less net spending";$("home-period").textContent=period==="all"?"All time":monthLabel(period);$("income").textContent=money(t.income);$("expense").textContent=money(t.spend);$("count").textContent=t.count;$("rate").textContent=t.rate===null?"—":t.rate.toFixed(0)+"%";$("ratebar").style.width=Math.max(0,Math.min(100,t.rate??0))+"%";$("ratetext").textContent=t.rate===null?"Add income to calculate.":t.rate<0?"Spending exceeds income.":"Share of income left after spending.";renderWallet();renderAccounts();renderRecent();renderTable();renderReports(t);renderPlan()}
function resetView(){period=dateLocal().slice(0,7);walletAccount="CIMB";$("search").value="";$("type-filter").value="";$("account-filter").value="";render()}
async function switchMode(mode){
  if(await commit({mode}))resetView();
}
$("demo-mode").onclick=()=>switchMode("demo");$("real-mode").onclick=()=>switchMode("real");$("period").onchange=e=>{period=e.target.value;render()};for(const id of ["search","type-filter","account-filter"])$(id).addEventListener(id==="search"?"input":"change",renderTable);
function suggestedCategory(t){return t==="Income"?"Salary":t==="Transfer"?"Internal Transfer":t==="Refund"?"Other":"Food & Drink"}
$("type").onchange=e=>{$("category").value=suggestedCategory(e.target.value)};
function openEditor(r,type="Expense"){if($("quick-dialog").open)$("quick-dialog").close();if(!r&&!activeNames().length){go("accounts");$("add-account").click();return}editId=r?.id??null;$("dialog-title").textContent=r?"Edit transaction":"Add "+type.toLowerCase();$("dialog-hint").textContent=state.mode==="demo"?"Editing fictional demo data.":"Stored locally in your personal ledger.";$("description").value=r?.description??"";$("date").value=r?.date??dateLocal();$("amount").value=r?(r.cents/100).toFixed(2):"";$("type").value=r?.type??type;accountOptions($("account"),r?.account??(walletAccount||activeNames()[0]));$("category").value=r?.category??suggestedCategory(type);$("formerr").hidden=true;$("editor").showModal();$("amount").focus()}
for(const id of ["add","mobile-add"])$(id).onclick=()=>$("quick-dialog").showModal();$("close-quick").onclick=()=>$("quick-dialog").close();for(const t of TYPES){const lower=t.toLowerCase();if($("quick-"+lower))$("quick-"+lower).onclick=()=>openEditor(null,t);$("modal-"+lower).onclick=()=>openEditor(null,t)}$("quick-reports").onclick=()=>go("reports");$("cancel").onclick=$("cancel-bottom").onclick=()=>$("editor").close();
$("tx-form").onsubmit=async e=>{e.preventDefault();const r={id:editId??idNew(),description:$("description").value.trim(),date:$("date").value,cents:Math.round(Number($("amount").value)*100),type:$("type").value,account:$("account").value,category:$("category").value};if(!validRecord(r,activeNames().concat(list().find(x=>x.id===editId)?.account??[]))){$("formerr").textContent="Check the date, description and positive amount.";$("formerr").hidden=false;return}
  const rows=editId?list().map(x=>x.id===editId?r:x):[...list(),r];
  if(!await commit({[state.mode]:rows}))return;
  period=period==="all"?"all":r.date.slice(0,7);
  $("editor").close();
  render();
};
$("remove-dialog").addEventListener("close",async()=>{
  const id=deleteId;
  deleteId=null;
  const remove=$("remove-dialog").returnValue==="delete";
  $("remove-dialog").returnValue="";
  if(remove&&id&&await commit({[state.mode]:list().filter(r=>r.id!==id)}))render();
});
function exportRows(rows,suffix){const blob=new Blob(["\uFEFF"+toCSV(rows)],{type:"text/csv;charset=utf-8"}),url=URL.createObjectURL(blob),a=mk("a");a.href=url;a.download="pocket-"+state.mode+"-"+suffix+".csv";document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000)}
$("export").onclick=()=>exportRows(shown(),period);$("report-export").onclick=()=>exportRows(sortRows(periodRows()),period);$("all-export").onclick=()=>exportRows(sortRows(list()),"all");
function openPlan(kind,item){planEdit={kind,item};const budget=kind==="budget";$("plan-title").textContent=(item?"Edit ":"Add ")+(budget?"budget":"goal");$("plan-cat-label").hidden=!budget;$("plan-cat").disabled=!budget;$("plan-name-label").hidden=budget;$("plan-name").disabled=budget;$("plan-saved-label").hidden=budget;$("plan-saved").disabled=budget;$("plan-amount-text").textContent=budget?"Monthly limit (RM)":"Target (RM)";$("plan-cat").value=item?.category??"Groceries";$("plan-name").value=item?.name??"";$("plan-amount").value=item?((budget?item.cents:item.target)/100).toFixed(2):"";$("plan-saved").value=item&&!budget?(item.saved/100).toFixed(2):"0.00";$("plan-err").hidden=true;$("plan-editor").showModal()}
$("new-budget").onclick=()=>openPlan("budget");$("new-goal").onclick=()=>openPlan("goal");$("plan-cancel").onclick=()=>$("plan-editor").close();
$("plan-form").onsubmit=async e=>{e.preventDefault();if(!planEdit)return;const {kind,item}=planEdit,budget=kind==="budget",cents=Math.round(Number($("plan-amount").value)*100),saved=Math.round(Number($("plan-saved").value)*100),name=$("plan-name").value.trim(),cat=$("plan-cat").value;let err="";if(!validCents(cents))err="Enter a positive amount.";else if(budget){if(!CATEGORIES.includes(cat))err="Choose a category.";else if(plan().budgets.some(b=>b.category===cat&&b!==item))err="A budget already exists for this category."}else if(!name||name.length>80||!validCents(saved,true))err="Enter a goal name and a valid saved amount.";if(err){$("plan-err").textContent=err;$("plan-err").hidden=false;return}
  const key=budget?"budgets":"goals",items=plan()[key];
  const next=budget?{category:cat,cents}:{id:item?.id??idNew(),name,target:cents,saved};
  const updated=item?items.map(x=>x===item?next:x):[...items,next];
  if(!await savePlan(key,updated))return;
  $("plan-editor").close();
  renderPlan();
};
function savePlan(key,items){
  return commit({plan:{...state.plan,[state.mode]:{...plan(),[key]:items}}});
}
function removePlan(kind,item){planDelete={kind,item};$("plan-remove-title").textContent="Remove "+(kind==="budget"?item.category:item.name)+"?";$("plan-remove").showModal()}
$("plan-remove").addEventListener("close",async()=>{
  const target=planDelete;
  planDelete=null;
  const remove=$("plan-remove").returnValue==="delete";
  $("plan-remove").returnValue="";
  if(remove&&target){
    const key=target.kind==="budget"?"budgets":"goals";
    if(await savePlan(key,plan()[key].filter(x=>x!==target.item)))renderPlan();
  }
});
function applyTheme(theme){document.documentElement.dataset.theme=theme;const btn=$("theme-toggle");btn.replaceChildren(icon("moon"),document.createTextNode(theme==="dark"?" Light mode":" Dark mode"));}
applyTheme(state.theme);
$("theme-toggle").onclick=async()=>{
  const theme=state.theme==="dark"?"light":"dark";
  if(await commit({theme}))applyTheme(theme);
};
async function downloadBackup(){
  if(busy||!store||store.stale())throw Error("Reload Pocket to download the latest saved data.");
  const blob=new Blob([await encodeBackup(state)],{type:"application/json"});
  const url=URL.createObjectURL(blob),link=mk("a");
  link.href=url;
  link.download="pocket-both-ledgers-"+new Date().toISOString().replace(/[:.]/g,"-")+".json";
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(()=>URL.revokeObjectURL(url),60000);
}
$("backup-download").onclick=async()=>{
  try{await downloadBackup()}catch{warn("Backup unavailable. Reload and check browser storage.")}
};
let pendingRestore=null;
const restoreDialog=$("restore-dialog");
restoreDialog.addEventListener("close",()=>{pendingRestore=null});
$("restore-cancel").onclick=()=>restoreDialog.close();
$("restore-file").onchange=async e=>{
  const file=e.target.files[0];
  e.target.value="";
  if(!file)return;
  e.target.disabled=true;
  $("backup-error").hidden=true;
  try{
    if(!store||file.size>32*1024*1024)throw Error();
    const backup=await decodeBackup(await file.text(),validData);
    pendingRestore=backup.data;
    $("restore-summary").textContent="Created "+new Date(backup.createdAt).toLocaleString()+" · "+
      modes.map(m=>(m==="real"?"My ledger":"Demo")+": "+pendingRestore[m].length+" transactions, "+
        pendingRestore.accounts[m].length+" accounts, "+pendingRestore.plan[m].budgets.length+" budgets, "+
        pendingRestore.plan[m].goals.length+" goals").join(" · ")+". Theme: "+pendingRestore.theme+".";
    $("restore-confirm").checked=false;
    $("restore-confirm").disabled=true;
    $("restore-apply").disabled=true;
    restoreDialog.showModal();
  }catch{
    pendingRestore=null;
    $("backup-error").hidden=false;
  }finally{e.target.disabled=false}
};
$("restore-backup").onclick=async()=>{
  try{
    const target=pendingRestore;
    await downloadBackup();
    if(target!==pendingRestore||!restoreDialog.open)return;
    $("restore-confirm").disabled=false;
  }catch{saveWarning("Could not download current data. Reload Pocket and try again.")}
};
$("restore-confirm").onchange=e=>$("restore-apply").disabled=!e.target.checked;
$("restore-apply").onclick=async()=>{
  if(!pendingRestore||$("restore-confirm").disabled||!$("restore-confirm").checked)return;
  if(await commit(pendingRestore)){
    restoreDialog.close();
    applyTheme(state.theme);
    resetView();
    go("home");
    warn("Both ledgers and preferences restored.");
  }
};

/* Statement import uses local file bytes and never uploads a document. */
const ip=$("statement-import");
let importRows=[],importMode=null,importBusy=false,importRun=0;
function importError(msg){$("import-error").textContent=msg||"";$("import-error").hidden=!msg}
function importInfo(msg){$("import-info").textContent=msg||""}
function importOpts(){return {account:$("import-account").value,year:$("import-year").value,positive:$("import-positive").value,balance:$("import-balance").checked,allowedAccounts:activeNames(),archivedAccounts:accounts().filter(a=>a.archived).map(a=>a.name),allowedCategories:CATEGORIES}}

function lockImportInputs(locked){for(const id of ["import-account","import-year","import-positive","import-file","import-password","import-paste","import-balance"])$(id).disabled=locked}
function resetImportPreview(){importRows=[];ledgerIndex=null;duplicateLabels=[];$("import-rows").replaceChildren();$("import-review").hidden=true;$("import-confirm").checked=false;$("import-save").disabled=true}
function openImport(){if(!activeNames().length){go("accounts");$("add-account").click();return}accountOptions($("import-account"),walletAccount);importRun++;importMode=state.mode;importBusy=false;lockImportInputs(false);resetImportPreview();$("import-ledger").textContent=state.mode==="demo"?"Demo ledger: keep examples fictional":"My ledger";$("import-account").value=walletAccount||activeNames()[0];$("import-year").value=new Date().getFullYear();$("import-positive").value="";$("import-file").value="";$("import-password").value="";$("import-password-label").hidden=true;$("import-paste").value="";$("import-balance").checked=true;$("import-read").disabled=false;$("import-sample").disabled=false;importError("");importInfo("Select a file or try the fictional example.");ip.showModal()}
for(const btn of document.querySelectorAll("[data-import]"))btn.onclick=openImport;
$("import-close").onclick=()=>ip.close();
ip.addEventListener("close",()=>{importRun++;importBusy=false;lockImportInputs(false);resetImportPreview();$("import-file").value="";$("import-password").value="";$("import-paste").value="";importInfo("");importError("");importMode=null});
$("import-file").onchange=()=>{const f=$("import-file").files[0];if(f)$("import-paste").value="";$("import-password-label").hidden=!f||!/\.pdf$/i.test(f.name);$("import-password").value="";resetImportPreview();importError("");importInfo(f?"Ready to read "+f.name:"Select a statement.")};
for(const id of ["import-account","import-year","import-positive","import-balance","import-paste","import-password"])$(id).addEventListener(id==="import-paste"?"input":"change",()=>{if(id==="import-paste"&&$("import-paste").value.trim()){$("import-file").value="";$("import-password").value="";$("import-password-label").hidden=true}if(importRows.length){resetImportPreview();importInfo("Options changed. Read the statement again to update your preview.")}});
$("import-sample").onclick=()=>{if(importBusy)return;const y=$("import-year").value||new Date().getFullYear(),m=String(new Date().getMonth()+1).padStart(2,"0");$("import-file").value="";$("import-password").value="";$("import-password-label").hidden=true;$("import-paste-details").open=true;$("import-paste").value="Date,Description,Debit,Credit\n01/"+m+"/"+y+",QA Fictional grocery store,32.50,\n02/"+m+"/"+y+",QA Fictional salary,,3000.00\n03/"+m+"/"+y+",QA Fictional coffee,12.80,\n03/"+m+"/"+y+",QA Fictional coffee,12.80,\n04/"+m+"/"+y+",QA Fictional transfer,100.00,\n";resetImportPreview();importInfo("Fictional example loaded. Click Read & preview.");importError("")};
async function pdfExtract(file,password,opts,progress){const pdfjs=await import("./vendor/pdf.min.mjs");pdfjs.GlobalWorkerOptions.workerSrc=new URL("./vendor/pdf.worker.min.mjs",location.href).href;
let task=pdfjs.getDocument({data:new Uint8Array(await file.arrayBuffer()),password:password||undefined,disableFontFace:true,isEvalSupported:false,useWasm:false,useWorkerFetch:false,verbosity:0});let doc;try{doc=await task.promise;if(doc.numPages>120)throw Error("This PDF has more than 120 pages. Split it into smaller statements.");const lines=[];for(let n=1;n<=doc.numPages;n++){progress("Reading PDF page "+n+" of "+doc.numPages+"…");let page=await doc.getPage(n),tc=await page.getTextContent();lines.push(...PocketImport.textLines(tc.items,n));page.cleanup()}if(!lines.length)throw Error("No selectable text found in this PDF. Scanned/image statements need OCR or a text/CSV export.");return PocketImport.parseStatementLines(lines,opts)}finally{try{await task.destroy()}catch{}}}
function parseText(raw,opts){const first=raw.trim().split(/\r?\n/).slice(0,6).join(" ");let seemsCSV=/\b(?:date|tarikh)\b/i.test(first)&&/[,;\t]/.test(first);if(seemsCSV){try{return PocketImport.parseCSV(raw,opts)}catch(e){if(/date[,;\t]/i.test(first))throw e}}return PocketImport.parseStatementLines(raw.split(/\r?\n/),opts)}
function importAccounts(r){return r.archivedAccount?[...activeNames(),r.archivedAccount]:activeNames()}
function rowValid(r){return validRecord({id:"preview",description:r.description.trim(),date:r.date,cents:r.cents,type:r.type,account:r.account,category:r.category},importAccounts(r))}
let ledgerIndex=null,duplicateLabels=[];
function indexPreview(){
  const index=PocketImport.duplicateIndex([],ledgerIndex);
  duplicateLabels=importRows.map(row=>{
    if(!rowValid(row))return "";
    const label=index.match(row);
    index.add(row);
    return label;
  });
}
function duplicateAt(i){return duplicateLabels[i]||""}
function initializeRows(rows){ledgerIndex=PocketImport.duplicateIndex(list());importRows=rows;indexPreview();for(let i=0;i<rows.length;i++){if(!rowValid(rows[i])||duplicateAt(i))rows[i].selected=false}renderImportRows();$("import-review").hidden=false;$("import-confirm").checked=false;updateImportSummary()}
function inputCell(tr,r,field,config,index){const td=mk("td"),el=mk(config.tag||"input");if(config.options){if(config.blank){let o=mk("option",config.blank);o.value="";el.append(o)}fillOptions(el,config.options);el.value=r[field]}else{el.type=config.type||"text";if(field==="cents"){el.value=r.cents?(r.cents/100).toFixed(2):"";el.step=".01";el.min=".01";el.max="999999999.99";el.inputMode="decimal"}else{el.value=r[field];if(field==="description"){el.maxLength=100;el.className="desc"}}}el.setAttribute("aria-label",config.label+" row "+(index+1));el.addEventListener("change",()=>{r[field]=field==="cents"?Math.round(Number(el.value)*100):el.value;if(field==="type"&&r.type){r.category=PocketImport.categoryValue(r.description,r.type);const select=tr.querySelector("select[aria-label^=\"Category row\"]");if(select)select.value=r.category}$("import-confirm").checked=false;indexPreview();refreshImportStatuses();updateImportSummary()});td.append(el);tr.append(td)}
function renderImportRows(){const body=$("import-rows");body.replaceChildren();importRows.forEach((r,index)=>{const tr=mk("tr"),td=mk("td"),check=mk("input");check.type="checkbox";check.checked=!!r.selected;check.setAttribute("aria-label","Include row "+(index+1));check.onchange=()=>{r.selected=check.checked;$("import-confirm").checked=false;updateImportSummary()};td.append(check);tr.append(td);
inputCell(tr,r,"date",{type:"date",label:"Date"},index);inputCell(tr,r,"description",{label:"Description"},index);inputCell(tr,r,"cents",{type:"number",label:"Amount"},index);inputCell(tr,r,"type",{tag:"select",options:TYPES,blank:"Choose",label:"Type"},index);inputCell(tr,r,"category",{tag:"select",options:CATEGORIES,blank:"Choose",label:"Category"},index);inputCell(tr,r,"account",{tag:"select",options:importAccounts(r),blank:"Choose",label:"Account"},index);
const dup=duplicateAt(index);if(dup)tr.classList.add("duplicate");let status=[!rowValid(r)?"Incomplete or invalid":"",dup?dup+" (potential duplicate)":"",r.warning,r.source].filter(Boolean).join(" · ");tr.append(mk("td",status||"Ready","imp-status"+(!rowValid(r)||dup||r.warning?" warn":"")));body.append(tr)})}
function refreshImportStatuses(){for(const [index,tr] of Array.from($("import-rows").children).entries()){const r=importRows[index],dup=duplicateAt(index),status=tr.querySelector(".imp-status");tr.classList.toggle("duplicate",!!dup);status.classList.toggle("warn",!rowValid(r)||!!dup||!!r.warning);status.textContent=[!rowValid(r)?"Incomplete or invalid":"",dup?dup+" (potential duplicate)":"",r.warning,r.source].filter(Boolean).join(" · ")||"Ready"}}
function updateImportSummary(){const selected=importRows.filter(r=>r.selected),good=selected.filter(rowValid),bad=selected.length-good.length,dupes=importRows.filter((_,i)=>duplicateAt(i)).length,t=totals(good);$("import-summary").replaceChildren(...[importRows.length+" detected",selected.length+" selected",dupes+" potential duplicate(s)",bad+" invalid selected","Income "+money(t.income),"Net spending "+money(t.spend),t.transfers+" transfers"].map(s=>mk("span",s)));$("import-save").disabled=importBusy||!selected.length||bad>0||!$("import-confirm").checked||state.mode!==importMode}
$("import-confirm").onchange=updateImportSummary;
$("import-select").onclick=()=>{importRows.forEach((r,i)=>r.selected=rowValid(r)&&!r.warning&&!duplicateAt(i));$("import-confirm").checked=false;renderImportRows();updateImportSummary()};
$("import-clear").onclick=()=>{importRows.forEach(r=>r.selected=false);$("import-confirm").checked=false;renderImportRows();updateImportSummary()};
$("import-add-row").onclick=()=>{if(importRows.length>=1500){importError("Maximum 1,500 rows per import.");return}importRows.push(PocketImport.makeRow({date:dateLocal(),description:"",cents:0,type:"",account:$("import-account").value,source:"Manual row"}));$("import-confirm").checked=false;indexPreview();renderImportRows();updateImportSummary()};
$("import-read").onclick=async()=>{if(importBusy)return;const f=$("import-file").files[0],text=$("import-paste").value,opts=importOpts();if(!f&&!text.trim()){importError("Choose a statement file or paste its transaction text.");return}if(f&&f.size>20*1024*1024){importError("File exceeds 20 MB. Split your statement into smaller files.");return}if(!/^\d{4}$/.test(opts.year)||+opts.year<1900||+opts.year>2100){importError("Enter a valid statement year.");return}
const token=++importRun;importBusy=true;lockImportInputs(true);$("import-read").disabled=true;$("import-sample").disabled=true;resetImportPreview();importError("");importInfo("Reading on this device…");const progress=msg=>{if(token===importRun)importInfo(msg)};
try{let result;if(f&&/\.pdf$/i.test(f.name)){result=await pdfExtract(f,$("import-password").value,opts,progress)}else if(f){const raw=await f.text();result=/\.(csv|tsv)$/i.test(f.name)?PocketImport.parseCSV(raw,opts):parseText(raw,opts)}else result=parseText(text,opts);if(token!==importRun)return;initializeRows(result.rows);if(!result.rows.length)importError("No transactions recognized. Try copying selectable transaction text or exporting CSV. You can add rows manually below.");importInfo(result.rows.length+" extracted row(s). "+(result.unmatched.length?result.unmatched.length+" dated/unmatched line(s) require manual review. "+result.unmatched.join("; ")+". ":"")+"Compare the row count and totals with your original statement; no data is saved yet.")}
catch(e){if(token!==importRun)return;const msg=String(e?.message||e);importError(/password/i.test(msg)?"PDF is password-protected or the password is incorrect. Enter the PDF password and try again.":/fetch|imported module|failed to load|worker/i.test(msg)?"PDF reader could not load. Try reloading the page, or paste statement text / use CSV.":msg);importInfo("Nothing was imported.")}
finally{if(token===importRun){importBusy=false;lockImportInputs(false);$("import-password").value="";$("import-read").disabled=false;$("import-sample").disabled=false;updateImportSummary()}}};
$("import-save").onclick=async()=>{if(importBusy||importMode!==state.mode||!$("import-confirm").checked)return;const rows=importRows.filter(r=>r.selected);if(!rows.length||!rows.every(rowValid)){importError("Review the selected rows. Complete every required field.");return}const original=list(),records=rows.map(r=>({id:idNew(),date:r.date,description:r.description.trim(),cents:r.cents,type:r.type,account:r.account,category:r.category}));if(!await commit({[state.mode]:[...original,...records]})){importError("No transactions were added.");return}const months=[...new Set(records.map(r=>r.date.slice(0,7)))];period=months.length===1?months[0]:"all";$("search").value="";$("type-filter").value="";$("account-filter").value="";ip.close();render();go("transactions");$("notice").hidden=false;$("notice").textContent=records.length+" transaction(s) imported successfully after review."};

render();showView(location.hash.slice(1),false);
}
