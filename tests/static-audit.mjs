import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const root=process.cwd();
const site=path.join(root,"site");
const walk=(dir)=>{
  const files=[];
  for(const entry of fs.readdirSync(dir,{withFileTypes:true})){
    const target=path.join(dir,entry.name);
    if(entry.isDirectory())files.push(...walk(target));
    else files.push(target);
  }
  return files;
};
const htmlFiles=walk(site).filter(p=>p.toLowerCase().endsWith(".html"));
assert.ok(htmlFiles.length>=6,"Expected public routes to be present.");\n\nconst routeRobots = new Map([["site/kiosk/index.html","noindex,follow"],["site/retailer-console/index.html","noindex,follow"],["site/associate/index.html","noindex,follow"],["site/retailer-cloud/index.html","noindex,nofollow"],["site/editorial/index.html","noindex,follow"],["site/classic/index.html","noindex,follow"],["site/early-access/classic/index.html","noindex,follow"],["site/retailer-console/classic/index.html","noindex,follow"]]);

for(const file of htmlFiles){
  const html=fs.readFileSync(file,"utf8");
  const rel=path.relative(root,file);
  const ids=[...html.matchAll(/\bid\s*=\s*["']([^"']+)["']/gi)].map(m=>m[1]);
  const duplicates=ids.filter((id,index)=>ids.indexOf(id)!==index);
  assert.deepEqual([...new Set(duplicates)],[],`Duplicate IDs in ${rel}`);

  for(const match of html.matchAll(/\b(?:src|href)\s*=\s*["']([^"']+)["']/gi)){
    const raw=match[1].trim();
    if(!raw||raw.startsWith("#")||/^(?:[a-z][a-z0-9+.-]*:|\/\/)/i.test(raw))continue;
    const pathname=decodeURIComponent(raw.split("#")[0].split("?")[0]);
    if(!pathname)continue;
    let target=pathname.startsWith("/")
      ? path.join(site,pathname.replace(/^\/+/, ""))
      : path.resolve(path.dirname(file),pathname);
    if(pathname.endsWith("/")||!path.extname(target))target=path.join(target,"index.html");
    assert.ok(fs.existsSync(target),`Missing local asset or route ${raw} referenced by ${rel}`);
  }
}

const publicFiles=walk(site).filter(p=>/\.(?:html|js|css|json|txt|xml|svg)$/i.test(p));
for(const file of publicFiles){
  const source=fs.readFileSync(file,"utf8");
  assert.doesNotMatch(source,/SUPABASE_SERVICE_ROLE_KEY|SUPABASE_SECRET_KEYS|-----BEGIN [A-Z ]*PRIVATE KEY-----/,
    `Server secret marker found in public file ${path.relative(root,file)}`);
}

console.log(`VENDORA static audit passed (${htmlFiles.length} HTML pages, ${publicFiles.length} public text assets).`);
