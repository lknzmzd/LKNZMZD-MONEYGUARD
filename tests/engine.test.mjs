import {parseCSV,analyze} from "../src/engine.mjs";
function checks(parseCSV,analyze){
  let count=0;const eq=(a,b)=>{if(JSON.stringify(a)!==JSON.stringify(b))throw Error(JSON.stringify({a,b}));count++;};
  const rejects=s=>{let failed=false;try{parseCSV(s);}catch{failed=true;}eq(failed,true);};
  const h="date,merchant,amount\n";
  eq(parseCSV("\uFEFF"+h+'2026-01-01,"A, ""B""",-12.30\r\n')[0].merchant,'A, "B"');
  eq(parseCSV(h+"2026-01-01,A,-12.30")[0].cents,-1230);
  eq(parseCSV(h+"2026-01-01,A,12.3")[0].cents,1230);
  rejects(h+"2026-02-30,A,-1");rejects(h+"2026-01-01,A,1e2");rejects(h+'2026-01-01,"A,-1');rejects(h+'2026-01-01,"A"x,-1');rejects(h+"2026-01-01,A,0");rejects("x,y,z\n1,2,3");
  const input=h+"2026-01-01,Internet,-20\n2026-02-01,internet,-20\n2026-03-01,Internet,-20\n2026-04-01,Internet,-30\n2026-04-02,Pay,100";
  const a=analyze(parseCSV(input),Date.parse("2026-04-02")/86400000);
  eq(a.expenses,9000);eq(a.income,10000);eq(a.recurring[0].annual,24000);eq(a.recurring[0].next,"2026-05-01");eq(a.recurring[0].overdue,false);eq(a.unusual[0].baseline,2000);eq(a.unusual[0].latest,3000);
  eq(analyze(parseCSV(input+"\n2026-04-01,Internet,-30"),0).duplicates,1);
  eq(analyze(parseCSV(h+"2026-01-01,A,-10\n2026-01-09,A,-10\n2026-02-25,A,-10"),0).recurring.length,0);
  eq(analyze(parseCSV(h+"2026-01-01,A,-10\n2026-01-08,A,-10\n2026-01-15,A,-10"),30000).recurring[0].overdue,true);
  eq(analyze(parseCSV(h),0).expenses,0);return count;
}
console.log(checks(parseCSV,analyze)+" assertions passed");
