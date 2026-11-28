import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
const seo=JSON.parse(readFileSync('src/seo.json','utf8'));
const xml=readFileSync('build/sitemap.xml','utf8');
const urls=[...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map(m=>m[1]);
assert.deepEqual(urls,Object.keys(seo.pages).map(p=>seo.origin+p));
for(const [path,page] of Object.entries(seo.pages)){
  const html=readFileSync('build/'+(path==='/'?'index':path.slice(1))+'.html','utf8');
  assert.equal((html.match(/<title>/g)||[]).length,1);
  assert.equal((html.match(/rel="canonical"/g)||[]).length,1);
  assert.ok(html.includes('href="'+seo.origin+path+'"'));
  assert.ok(html.includes('name="description"'));
  const schema=JSON.parse(html.match(/id="fenix-schema">(.*?)<\/script>/s)[1]);
  assert.ok(schema['@graph'].some(i=>i['@type']==='Organization' && i.name==='Fenix Sites'));
  const image=html.match(/property="og:image" content="([^"]+)"/)[1];
  assert.ok(existsSync('build'+new URL(image).pathname));
  console.log('PASS',path,page.title);
}
console.log('All metadata, schema, social images and sitemap checks passed');
