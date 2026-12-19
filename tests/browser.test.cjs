const assert = require("node:assert/strict");
const { chromium } = require("playwright");
const {spawn}=require("node:child_process");
const http=require("node:http");
const PORT=18765, url="http://127.0.0.1:"+PORT;
const server=spawn("python",["-m","http.server",String(PORT),"--bind","127.0.0.1"],{stdio:"ignore"});
async function ready(){
  for(let i=0;i<60;i++){
    try {await new Promise((resolve,reject)=>http.get(url,res=>{res.resume();res.statusCode===200?resolve():reject(Error("Not ready"));}).on("error",reject));return;}
    catch{await new Promise(r=>setTimeout(r,100));}
  }throw Error("Server failed to start");
}
(async()=>{
  let browser,count=0;
  try {
    await ready();
    browser=await chromium.launch({headless:true,...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{})});
    const page=await browser.newPage({viewport:{width:1280,height:900},locale:"en-US"});
    let errors=[],external=[];
    page.on("pageerror",e=>errors.push(e.message));
    page.on("request",r=>{if(!r.url().startsWith(url+"/"))external.push(r.url());});
    await page.goto(url);await page.locator("#demo").click();
    const eq=(x,y)=>{assert.deepEqual(x,y);count++;};
    const has=(x,y)=>{assert.ok(x.includes(y),x+" missing "+y);count++;};
    const text=async id=>page.locator(id).innerText();
    has(await text("#quality"),"10 records · 10 valid · 0 invalid · 1 possible duplicate");
    eq(await page.locator("#results").isVisible(),false);
    await page.locator("#analyze").click();
    has(await text("#expenses"),"188.30");
    eq(await text("#count"),"2");
    has(await text("#recurring"),"2026-05-31");
    has(await text("#unusual"),"Demo Internet");
    await page.getByRole("checkbox",{name:"Review Demo Internet"}).check();
    has(await text("#savings"),"240.00");
    await page.locator("#duplicates-only").check();
    eq(await page.locator("#preview-rows tr").count(),1);
    await page.getByRole("checkbox",{name:"Exclude possible duplicate record 11"}).check();
    eq(await page.locator("#results").isVisible(),false);
    await page.locator("#analyze").click();has(await text("#expenses"),"154.15");
    has(await text("#period"),"0 possible duplicate copies retained");
    await page.locator("#decimal").selectOption(".");
    eq(await page.locator("#results").isVisible(),false);
    await page.locator("#preview").click();has(await text("#quality"),"10 invalid");
    eq(await page.locator("#analyze").isDisabled(),true);
    await page.locator("#clear").click();eq(await page.locator("#review-panel").isVisible(),false);
    eq(await page.locator("#preview-rows tr").count(),0);
    const file="Date,Payee,Debit,Credit,Currency\n01/31/2026,\"<img src=x onerror=alert(1)>\",100,,EUR\n02/28/2026,Lidl,22.50,,EUR\n03/31/2026,Salary,,2500,EUR";
    await page.locator("#file").setInputFiles({name:"statement.csv",mimeType:"text/csv",buffer:Buffer.from(file)});
    await page.locator("#mapping-panel").waitFor({state:"visible"});
    eq(await page.locator("#mode").inputValue(),"split");
    await page.locator("#preview").click();has(await text("#status"),"Select a supported currency");
    await page.locator("#currency").selectOption("EUR");
    await page.locator("#dateFormat").selectOption("MDY");
    await page.locator("#decimal").selectOption(".");
    await page.locator("#preview").click();has(await text("#quality"),"3 valid");
    eq(await page.locator("#preview-rows img").count(),0);
    await page.locator("#analyze").click();has(await text("#expenses"),"122.50");has(await text("#income"),"2,500.00");
    await page.setViewportSize({width:390,height:844});
    const overflow=await page.evaluate(()=>document.documentElement.scrollWidth>window.innerWidth);eq(overflow,false);
    await page.locator("#clear").click();
    eq(await page.locator("#map-merchant option").count(),0);
    eq(await page.locator("#results").isVisible(),false);
    eq(errors,[]);eq(external,[]);
    console.log(count+" Chromium browser assertions passed");
  }finally{if(browser)await browser.close();server.kill();}
})().catch(e=>{console.error(e);process.exitCode=1;});
