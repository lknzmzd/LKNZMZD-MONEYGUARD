import {parseCSV, analyze} from "./engine.mjs";
const $=id=>document.getElementById(id);
let report=null, generation=0, selected=new Set();
const money=cents=>new Intl.NumberFormat(undefined,{style:"currency",currency:$("currency").value}).format(cents/100);
const cell=(tr,v)=>{const td=document.createElement("td");td.textContent=v;tr.append(td);return td;};
function render(){
  for(const [id,value] of [["expenses",report?money(report.expenses):"—"],["income",report?money(report.income):"—"],["count",report?report.recurring.length:"—"],["savings",report?money(report.recurring.reduce((s,r,i)=>s+(selected.has(i)?r.annual:0),0)):"—"]])$(id).textContent=value;
  $("recurring").replaceChildren();$("unusual").replaceChildren();
  if(!report)return;
  report.recurring.forEach((r,i)=>{const tr=document.createElement("tr"),cb=document.createElement("input");cb.type="checkbox";cb.checked=selected.has(i);cb.setAttribute("aria-label","Review "+r.merchant);cb.addEventListener("change",()=>{if(cb.checked)selected.add(i);else selected.delete(i);$("savings").textContent=money(report.recurring.reduce((s,x,j)=>s+(selected.has(j)?x.annual:0),0));});cell(tr,"").append(cb);[r.merchant,r.cadence+" ("+r.count+")",money(r.typical),r.next+(r.overdue?" · past estimate":""),money(r.annual)].forEach(v=>cell(tr,v));$("recurring").append(tr);});
  report.unusual.forEach(r=>{const tr=document.createElement("tr");[r.merchant,r.date,money(r.baseline),money(r.latest)].forEach(v=>cell(tr,v));$("unusual").append(tr);});
}
function clear(status="No data loaded."){generation++;report=null;selected.clear();$("file").value="";$("status").textContent=status;render();}
function load(csv,label){try{const rows=parseCSV(csv);report=analyze(rows,Math.floor(Date.now()/86400000));selected.clear();$("status").textContent=label+": "+rows.length+" rows. "+(report.duplicates?report.duplicates+" possible duplicate rows retained; verify totals.":"No identical rows detected.");render();}catch(e){clear("Import rejected: "+e.message);}}
$("file").addEventListener("change",async()=>{const f=$("file").files[0];if(!f)return;const id=++generation;report=null;selected.clear();render();$("status").textContent="Reading file…";if(f.size>2_000_000){clear("File exceeds 2 MB.");return;}try{const csv=await f.text();if(id===generation)load(csv,"Imported file");}catch{if(id===generation)clear("Could not read file.");}finally{if(id===generation)$("file").value="";}});
$("demo").addEventListener("click",()=>{clear();load("date,merchant,amount\n2026-01-01,Demo Internet,-20\n2026-02-01,Demo Internet,-20\n2026-03-01,Demo Internet,-20\n2026-04-01,Demo Internet,-30\n2026-01-05,Demo Streaming,-10\n2026-02-05,Demo Streaming,-10\n2026-03-05,Demo Streaming,-10\n2026-04-02,Demo salary,2500","Synthetic demo");});
$("clear").addEventListener("click",()=>clear());$("currency").addEventListener("change",render);render();
