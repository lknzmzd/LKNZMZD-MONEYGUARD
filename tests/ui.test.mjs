import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
// Minimal DOM event harness for the application controller; not a browser or layout test.
class Element {
  constructor(tag="div"){this.tagName=tag;this.children=[];this.handlers={};this.attributes={};this.value="";this.checked=false;this.hidden=false;this.disabled=false;this.text="";this.files=[];}
  set textContent(v){this.text=String(v);this.children=[];}
  get textContent(){return this.text+this.children.map(c=>typeof c==="string"?c:c.textContent).join("");}
  append(...nodes){this.children.push(...nodes);}
  replaceChildren(...nodes){this.text="";this.children=nodes;}
  get firstChild(){return this.children[0];}
  setAttribute(k,v){this.attributes[k]=String(v);}
  addEventListener(event,cb){(this.handlers[event]??=[]).push(cb);}
  async emit(event){for(const callback of this.handlers[event]??[])await callback({target:this});}
}
const markup=await readFile(new URL("../index.html",import.meta.url),"utf8");
const nodes=new Map([...markup.matchAll(/<([a-z0-9]+)[^>]*\sid="([^"]+)"/g)].map(([,tag,id])=>[id,new Element(tag)]));
const $=id=>{assert.ok(nodes.has(id),"Missing HTML ID: "+id);return nodes.get(id);};
globalThis.document={getElementById:$,createElement:t=>new Element(t),createTextNode:t=>String(t)};
const Format=Intl.NumberFormat;
Intl.NumberFormat=function(_,options){return new Format("en-US",options);};
await import("../src/app.mjs");
let count=0;
function eq(x,y){assert.deepEqual(x,y);count++;}
function has(x,y){assert.ok(x.includes(y),x+" missing "+y);count++;}
const change=async(id,value)=>{$(id).value=value;await $(id).emit("change");};
const click=id=>$(id).emit("click");
const walk=(e)=>[e,...e.children.filter(c=>typeof c!=="string").flatMap(walk)];
const check=async(id,label)=>{const checkbox=walk($(id)).find(el=>el.attributes["aria-label"]===label);assert.ok(checkbox);checkbox.checked=true;await checkbox.emit("change");};
await click("demo");has($("quality").textContent,"10 records · 10 valid · 0 invalid · 1 possible duplicate");
eq($("results").hidden,true);
await click("analyze");has($("expenses").textContent,"188.30");eq($("count").textContent,"2");has($("recurring").textContent,"2026-05-31");
await check("recurring","Review Demo Internet");has($("savings").textContent,"240.00");
$("duplicates-only").checked=true;await $("duplicates-only").emit("change");eq($("preview-rows").children.length,1);
await check("preview-rows","Exclude possible duplicate record 11");eq($("results").hidden,true);
await click("analyze");has($("expenses").textContent,"154.15");has($("period").textContent,"0 possible duplicate copies retained");
await change("decimal",".");eq($("results").hidden,true);await click("preview");has($("quality").textContent,"10 invalid");eq($("analyze").disabled,true);
await click("clear");eq($("review-panel").hidden,true);eq($("preview-rows").children.length,0);eq($("map-merchant").children.length,0);
const bytes=new TextEncoder().encode("Date,Payee,Debit,Credit,Currency\n01/31/2026,\"<img src=x onerror=alert(1)>\",100,,EUR\n02/28/2026,Lidl,22.50,,EUR\n03/31/2026,Salary,,2500,EUR");
$("file").files=[{size:bytes.length,arrayBuffer:async()=>bytes.buffer}];await $("file").emit("change");eq($("mode").value,"split");
await click("preview");has($("status").textContent,"Select a supported currency");
await change("currency","EUR");await change("dateFormat","MDY");await change("decimal",".");await click("preview");has($("quality").textContent,"3 valid");
eq(walk($("preview-rows")).filter(el=>el.tagName==="img").length,0);has($("preview-rows").textContent,"<img src=x onerror=alert(1)>");
await click("analyze");has($("expenses").textContent,"122.50");has($("income").textContent,"2,500.00");
await click("clear");eq($("results").hidden,true);eq($("preview-rows").children.length,0);
let finish;
$("file").files=[{size:bytes.length,arrayBuffer:()=>new Promise(r=>{finish=r;})}];
const pending=$("file").emit("change");await click("demo");finish(bytes.buffer);await pending;
has($("status").textContent,"Validation complete.");has($("quality").textContent,"10 valid");
console.log(count+" UI controller assertions passed");
