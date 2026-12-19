import {mkdir,rm,copyFile} from "node:fs/promises";
import path from "node:path";
import {fileURLToPath} from "node:url";
const root=fileURLToPath(new URL("../",import.meta.url));
const dist=path.join(root,"dist");
await rm(dist,{recursive:true,force:true});
await mkdir(path.join(dist,"src"),{recursive:true});
for(const name of ["index.html","style.css","src/app.mjs","src/engine.mjs","src/importer.mjs","_headers"])
  await copyFile(path.join(root,name),path.join(dist,name));
console.log("Built static MoneyGuard to dist/");
