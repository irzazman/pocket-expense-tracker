/* Pocket bank statement parser. All bytes and rows stay in the browser. */
(function(root){
"use strict";
const TYPES=["Expense","Income","Transfer","Refund"];
const norm=s=>String(s??"").trim().toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9]+/g," ").trim();
const MONTHS={jan:1,feb:2,mar:3,apr:4,may:5,mei:5,jun:6,jul:7,aug:8,ogo:8,sep:9,oct:10,okt:10,nov:11,dec:12,dis:12};
function dateValue(value,year){let s=String(value??"").trim(),m,y,mo,d;const mk=(a,b,c)=>{const out=[a,String(b).padStart(2,"0"),String(c).padStart(2,"0")].join("-");let n=new Date(out+"T00:00:00Z");return /^\d{4}-\d{2}-\d{2}$/.test(out)&&!isNaN(n.valueOf())&&n.toISOString().slice(0,10)===out?out:""};
if(m=s.match(/^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})(?:\s+\d\d:\d\d(?::\d\d)?)?$/))return mk(m[1],m[2],m[3]);
if(m=s.match(/^(\d{1,2})[-/. ](\d{1,2})(?:[-/. ](\d{2}|\d{4}))?$/)){d=m[1];mo=m[2];y=m[3]||year}
else if(m=s.match(/^(\d{1,2})[\s/-]*([A-Za-z]{3,9})(?:[\s/-]*(\d{2}|\d{4}))?$/)){d=m[1];mo=MONTHS[m[2].toLowerCase().slice(0,3)];y=m[3]||year}
else return "";if(!y||!mo)return "";if(String(y).length===2)y="20"+y;return mk(y,mo,d)}
function amountValue(value){let s=String(value??"").trim().replace(/\u2212/g,"-");if(!s||s==="-"||s==="—"||s==="–")return null;let direction=null;
if(/(?:CR|CREDIT)\s*$/i.test(s)){direction="Income";s=s.replace(/\s*(?:CR|CREDIT)\s*$/i,"")}else if(/(?:DR|DB|DEBIT)\s*$/i.test(s)){direction="Expense";s=s.replace(/\s*(?:DR|DB|DEBIT)\s*$/i,"")}
if(/^\(.*\)$/.test(s)){direction="Expense";s=s.slice(1,-1).trim()}
s=s.replace(/^(?:MYR|RM)\s*/i,"").trim();if(s.startsWith("-")||s.endsWith("-")){direction="Expense";s=s.replace(/^-|-$/g,"")}else if(s.startsWith("+")||s.endsWith("+")){direction="Income";s=s.replace(/^\+|\+$/g,"")}
s=s.replace(/^(?:MYR|RM)\s*/i,"").trim();if(!/^(?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d{1,2})?$/.test(s))return null;const p=s.replace(/,/g,"").split("."),cents=Number(p[0])*100+Number((p[1]||"").padEnd(2,"0"));if(!Number.isSafeInteger(cents)||cents<0||cents>99999999999)return null;return {cents,direction}}
function typeValue(v){let s=norm(v);if(/^(expense|debit|dr|db|withdrawal|withdrawals|money out|payment|paid|debit amount|pengeluaran|keluar|d)$/.test(s))return "Expense";if(/^(income|credit|cr|deposit|deposits|money in|received|credit amount|kemasukan|masuk|c)$/.test(s))return "Income";if(s==="refund")return "Refund";if(s==="transfer"||s==="internal transfer")return "Transfer";return ""}
function categoryValue(desc,type){let s=norm(desc);if(type==="Transfer")return "Internal Transfer";if(type==="Income")return /\b(salary|gaji|payroll)\b/.test(s)?"Salary":/\b(interest|dividend|faedah)\b/.test(s)?"Interest":"Other";if(/\b(petrol|shell|petronas|caltex|bHPetrol|fuel|parking|toll)\b/i.test(s))return "Transport";if(/\b(grocery|groceries|lotus|mydin|jaya grocer|aeon big|village grocer)\b/.test(s))return "Groceries";if(/\b(cafe|coffee|restaurant|foodpanda|grabfood|mcdonald|kfc|starbucks|mamak)\b/.test(s))return "Food & Drink";if(/\b(tenaga|tnb|syabas|air selangor|unifi|celcom|digi|maxis|electricity|water bill)\b/.test(s))return "Bills & Utilities";if(/\b(netflix|spotify|disney|youtube premium)\b/.test(s))return "Subscriptions";if(/\b(shopee|lazada|zalora)\b/.test(s))return "Shopping";return "Other"}
function makeRow({date,description,cents,type,account,category,source,warning}){let desc=String(description??"").trim().replace(/\s+/g," "),notes=[];if(warning)notes.push(warning);if(desc.length>100){desc=desc.slice(0,100);notes.push("Description shortened to 100 characters")}
if(!date)notes.push("Confirm date");if(!type)notes.push("Choose money in/out");if(!cents)notes.push("Enter amount");if(!desc)notes.push("Enter description");return {date:date||"",description:desc,cents:cents||0,type:type||"",account:account||"",category:category||categoryValue(desc,type),source:source||"",warning:notes.join(" · "),selected:!!(date&&type&&cents&&desc)&&!notes.length}}
function csvRows(text,delimiter){let rows=[],row=[],field="",quoted=false;for(let i=0;i<text.length;i++){const c=text[i];if(quoted){if(c==='"'){if(text[i+1]==='"'){field+='"';i++}else quoted=false}else field+=c;continue}if(c==='"'&&!field){quoted=true;continue}if(c===delimiter){row.push(field);field="";continue}if(c==="\n"||c==="\r"){if(c==="\r"&&text[i+1]==="\n")i++;row.push(field);if(row.some(x=>x.trim()))rows.push(row);row=[];field="";continue}field+=c}if(quoted)throw Error("CSV contains an unclosed quoted field.");row.push(field);if(row.some(x=>x.trim()))rows.push(row);return rows}
const headAliases={date:/^(date|transaction date|txn date|posting date|value date|transaction posting date|date of transaction|date of posting|transaction date dd mm yyyy|date dd mm yyyy|tarikh|tarikh transaksi|tarikh urus niaga|trans date|date transaction)$/,desc:/^(description|transaction description|transaction details|transaction particulars|transaction narrative|details|particulars|narration|merchant|payee|reference|keterangan|butiran|remarks|transaction|transaction remark|transaction name)$/,debit:/^(debit|debit amount|debit myr|debit rm|debit amount rm|debit amount myr|withdrawals?|withdrawal amount|withdrawal rm|withdrawal amount rm|withdrawal amount myr|money out|outflow|payment|payments|paid out|pengeluaran|jumlah debit|dr)$/,credit:/^(credit|credit amount|credit myr|credit rm|credit amount rm|credit amount myr|deposits?|deposit amount|deposit rm|deposit amount rm|deposit amount myr|money in|inflow|receipts|paid in|kemasukan|jumlah kredit|cr)$/,amount:/^(amount|amount myr|amount rm|transaction amount|transaction amount myr|transaction amount rm|jumlah|amaun|amaun rm|jumlah transaksi|nilai)$/,type:/^(type|transaction type|direction|debit credit|dr cr|cr dr|d c|payment type|transaction code|transaction sign)$/,account:/^(account|bank|bank account|payment account)$/,category:/^(category|kategori)$/,balance:/^(balance|running balance|available balance|remaining balance|balance myr|balance rm|baki|baki rm|baki akaun)$/};
function mapping(r){let map={};r.forEach((cell,i)=>{const h=norm(cell);for(let key in headAliases)if(map[key]===undefined&&headAliases[key].test(h))map[key]=i});return map}
function summaryLine(s){
  return /^(?:(?:opening|closing|beginning|ending|previous) balance|(?:balance )?(?:brought|carried) forward|total(?: debit| credit| deposits| withdrawals)?|baki (?:awal|akhir)|jumlah (?:debit|kredit)|balance [bc] f)$/.test(norm(s))
}
function limit(rows){if(rows.length>1500)throw Error("More than 1,500 transaction rows. Split the statement into smaller files.");return rows}
function parseCSV(text,opts={}){text=String(text).replace(/^\uFEFF/,"");let chosen=null;
for(let delim of [",","\t",";"]){try{let rows=csvRows(text,delim);for(let i=0;i<Math.min(rows.length,25);i++){const map=mapping(rows[i]);if(map.date!==undefined&&(map.amount!==undefined||map.credit!==undefined||map.debit!==undefined)){chosen={rows,map,index:i};break}}if(chosen)break}catch(e){if(delim===",")continue}}
if(!chosen)throw Error("No recognized CSV header. Use Date, Description, Debit, Credit (or Date, Description, Amount, Type).");
const {rows,map,index}=chosen,result=[],unmatched=[];
const pocket=rows[index].indexOf("Pocket CSV v1");
const legacy=rows[index].join("|")==="Description|Date|Amount (MYR)|Type|Category|Account";
for(let i=index+1;i<rows.length;i++){
  const r=rows[i],own=pocket>=0&&r[pocket]==="1";
  const get=k=>{
    const value=r[map[k]]??"";
    return own&&value.startsWith("'")?value.slice(1):value;
  };
  let rawDesc=get("desc"),date=dateValue(get("date"),opts.year);
  if(!own&&!legacy&&(summaryLine(rawDesc)||summaryLine(get("date")))){
    unmatched.push("CSV row "+(i+1)+": possible summary skipped");
    continue;
  }
if(!get("date").trim()){if(r.some(x=>x.trim()))unmatched.push("CSV row "+(i+1)+": no transaction date");continue}
let type=typeValue(get("type")),debit=amountValue(get("debit")),credit=amountValue(get("credit")),amt=amountValue(get("amount")),warning="",cents=0,dir="";
if(debit?.cents&&credit?.cents){warning="Both debit and credit have values; check amount";}
else if(debit?.cents){cents=debit.cents;dir="Expense"}else if(credit?.cents){cents=credit.cents;dir="Income"}else if(amt?.cents){cents=amt.cents;dir=amt.direction||"";if(!type&&opts.positive==="Expense"&&!/(?:CR|DR|DB|CREDIT|DEBIT)\s*$/i.test(get("amount"))){dir=dir==="Expense"?"Income":"Expense"}else if(!dir&&!type&&opts.positive==="Income")dir="Income"}
if(type&&dir&&((type==="Income"||type==="Refund")&&dir==="Expense"||type==="Expense"&&dir==="Income"))warning="Type conflicts with debit/credit or sign";type=type||dir;
if((debit?.cents&&debit.direction==="Income")||(credit?.cents&&credit.direction==="Expense")){
  warning=[warning,"Amount sign conflicts with debit or credit column"].filter(Boolean).join(" · ");
}
const named=get("account").trim();
const archived=!!named&&opts.archivedAccounts?.includes(named);
const account=!named?opts.account:archived||opts.allowedAccounts?.includes(named)?named:"";
if(named&&!account)warning=[warning,"Unknown account: "+named+". Choose an account to include this row."].filter(Boolean).join(" / ");
if(archived)warning=[warning,"Archived account: "+named+". Check before including."].filter(Boolean).join(" / ");
const cat=opts.allowedCategories?.includes(get("category").trim())?get("category").trim():"";
if(!date)warning=[warning,"Unrecognized date"].filter(Boolean).join(" · ");if(!rawDesc)rawDesc="";
const row=makeRow({date,description:rawDesc,cents,type,account,category:cat,source:"CSV row "+(i+1),warning});if((own||legacy)&&rawDesc.trim()&&rawDesc.length<=100)row.description=rawDesc;
if(archived)row.archivedAccount=named;result.push(row)}return {rows:limit(result),unmatched}}
const DATE_PREFIX=/^\s*((?:\d{4}[-/.]\d{1,2}[-/.]\d{1,2}|\d{1,2}[-/.]\d{1,2}(?:[-/.](?:\d{4}|\d{2}))?|\d{1,2}[\s/-]*[A-Za-z]{3,9}(?:[\s/-]*(?:\d{4}|\d{2}))?))(?=\s|$)\s*/;
const MONEY_RX=/(?<![\w.,])(?:\(?\s*(?:RM\s*|MYR\s*)?[+-]?\s*(?:\d{1,3}(?:,\d{3})+|\d+)\.\d{2}\s*(?:[+-]|CR\b|DR\b|DB\b)?\s*\)?)(?![\w.,])/gi;
function moneyMatches(s){let result=[];for(const m of s.matchAll(MONEY_RX)){let a=amountValue(m[0]);if(a)result.push({...a,start:m.index,end:m.index+m[0].length,raw:m[0]})}return result}
function parseStatementLines(lines,opts={}){let result=[],unmatched=[];
for(let line of lines){const text=typeof line==="string"?line:line.text,source=typeof line==="string"?"Pasted text":line.source||"PDF";if(!text||summaryLine(text))continue;const dm=text.match(DATE_PREFIX);if(!dm)continue;const date=dateValue(dm[1],opts.year);let rest=text.slice(dm[0].length),second=rest.match(DATE_PREFIX);if(second&&dateValue(second[1],opts.year))rest=rest.slice(second[0].length);
if(summaryLine(rest)){unmatched.push(source+": possible summary skipped");continue}let values=moneyMatches(rest);if(!values.length){unmatched.push(source+": dated line has no readable amount");continue}
let selected=null,type="",warning="";let balance=opts.balance!==false&&values.length>=2;
if(!line.columns&&opts.balance===true&&values.length===1)warning="Only one amount found. Confirm it is not a running balance.";
if(typeof line==="object"&&line.columns&&line.amounts){const actual=line.amounts.filter(x=>x.column!=="balance");const plausible=actual.filter(x=>x.cents>0);if(!plausible.length){
  const description=rest.slice(0,values[0].start).trim();
  result.push(makeRow({date,description,account:opts.account,source,warning:"No readable transaction amount outside balance column. Check statement."}));
  continue;
}
if(plausible.length===1){selected=plausible[0];type=selected.column==="debit"?"Expense":selected.column==="credit"?"Income":selected.direction||"";if(type&&selected.direction&&type!==selected.direction)warning="Amount sign conflicts with the column";}else if(plausible.length>1){warning="Multiple possible amounts; check against statement"}}
if(!selected){const candidates=line.columns?line.amounts.filter(a=>a.column!=="balance"):values.slice(0,balance?-1:undefined);const signed=candidates.filter(a=>a.direction&&a.cents>0),nonzero=candidates.filter(a=>a.cents>0);if(signed.length===1){selected=signed[0];type=selected.direction}else if(nonzero.length===1){selected=nonzero[0];type=selected.direction||""}else if(nonzero.length>1){selected=nonzero[nonzero.length-1];warning=[warning,"Multiple amounts; review carefully"].filter(Boolean).join(" · ")}}
if(!selected){unmatched.push(source+": no nonzero transaction amount");continue}if(!type){type=selected.direction||"";if(!type)warning=[warning,"Amount direction not identified"].filter(Boolean).join(" · ")}
const first=values[0]?.start??rest.length,desc=rest.slice(0,first).trim().replace(/[\s|]+$/,"");if(!date)warning=[warning,"Unrecognized date"].filter(Boolean).join(" · ");if(!desc)warning=[warning,"Missing description"].filter(Boolean).join(" · ");if(!dm[1].match(/\d{4}|\d{2}[-/.]\d{2}[-/.]\d{2}/)&&opts.year)warning=[warning,"Year inferred from selected statement year"].filter(Boolean).join(" · ");
result.push(makeRow({date,description:desc,cents:selected.cents,type,account:opts.account,source,warning}))}
return {rows:limit(result),unmatched}}
function textLines(items,page){const groups=[];for(const item of items){if(!item.str?.trim()||!item.transform)continue;const x=item.transform[4],y=item.transform[5],w=item.width||0;let group=groups.find(g=>Math.abs(g.y-y)<=2.5);if(!group)groups.push(group={y,items:[]});group.items.push({x,end:x+w,str:item.str.trim(),width:w})}
groups.sort((a,b)=>b.y-a.y);let columns=null;const lines=[];for(const group of groups){const cells=group.items.sort((a,b)=>a.x-b.x),text=cells.map(c=>c.str).join(" ");let hs=[];for(const c of cells){const n=norm(c.str);for(const key of ["debit","credit","amount","balance"])if(headAliases[key].test(n))hs.push({key,x:c.x,end:c.end})}if(hs.some(h=>h.key==="balance")&&(hs.some(h=>h.key==="debit")||hs.some(h=>h.key==="credit")||hs.some(h=>h.key==="amount")))columns=hs;
let amounts=[];if(columns){for(const c of cells){for(const m of moneyMatches(c.str)){const end=c.x+c.width*Math.min(1,m.end/c.str.length),closest=[...columns].sort((a,b)=>Math.abs(a.end-end)-Math.abs(b.end-end))[0];if(closest&&Math.abs(closest.end-end)<=45)amounts.push({...m,column:closest.key})}}}
lines.push({text,source:"PDF page "+page,columns:!!columns,amounts})}return lines}
function duplicateIndex(records=[],base=null){
  const groups=new Map();
  function key(row){return JSON.stringify([row.account,row.date,row.type,row.cents])}
  function add(row){
    const id=key(row);
    if(!groups.has(id))groups.set(id,new Set());
    groups.get(id).add(norm(row.description));
  }
  function match(row){
    const prior=base?.match(row)||"",group=groups.get(key(row));
    if(prior==="Exact match"||group?.has(norm(row.description)))return "Exact match";
    return prior||group?"Similar date, type & amount":"";
  }
  records.forEach(add);
  return {add,match};
}
function duplicates(row,records){return duplicateIndex(records).match(row)}
const api={dateValue,amountValue,categoryValue,parseCSV,parseStatementLines,textLines,duplicateIndex,duplicates,makeRow};
if(typeof module!=="undefined"&&module.exports)module.exports=api;else root.PocketImport=api;
})(typeof globalThis!=="undefined"?globalThis:this);
