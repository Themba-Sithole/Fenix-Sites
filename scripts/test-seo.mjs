import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
const seo=JSON.parse(readFileSync('src/seo.json','utf8'));
const vercel=JSON.parse(readFileSync('vercel.json','utf8'));
const xml=readFileSync('build/sitemap.xml','utf8');
const urls=[...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map(m=>m[1]);
assert.deepEqual(urls,Object.keys(seo.pages).map(p=>seo.origin+p));
assert.equal(new Set(Object.values(seo.pages).map(p=>p.title)).size,urls.length);
assert.equal(new Set(Object.values(seo.pages).map(p=>p.description)).size,urls.length);
const esc = s=>s.replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;');
for(const [path,page] of Object.entries(seo.pages)){
  const html=readFileSync('build/'+(path==='/'?'index':path.slice(1))+'.html','utf8');
  assert.equal((html.match(/<title>/g)||[]).length,1);
  assert.equal((html.match(/rel="canonical"/g)||[]).length,1);
  assert.ok(html.includes('<title>'+esc(page.title)+'</title>'));
  assert.ok(html.includes('href="'+seo.origin+path+'"'));
  assert.ok(html.includes('name="description"'));
  assert.ok(html.includes('property="og:site_name" content="Fenix Sites"'));
  const schema=JSON.parse(html.match(/id="fenix-schema">(.*?)<\/script>/s)[1]);
  assert.ok(schema['@graph'].some(i=>i['@type']==='Organization' && i.name==='Fenix Sites'));
  assert.ok(schema['@graph'].some(i=>i['@type']==='WebSite' && i.name==='Fenix Sites'));
  const image=html.match(/property="og:image" content="([^"]+)"/)[1];
  assert.ok(existsSync('build'+new URL(image).pathname));
  if(path!=='/') assert.ok(vercel.rewrites.some(r=>r.source===path&&r.destination===path+'.html'));
  if(page.service) {
    assert.ok(html.includes('<h1>'+esc(page.service.heading)+'</h1>'));
    assert.ok(html.includes(esc(page.service.intro)));
    assert.ok(html.includes('href="/contact"'));
    assert.ok(schema['@graph'].some(i=>i['@type']==='Service' && i.url===seo.origin+path));
    assert.ok(schema['@graph'].some(i=>i['@type']==='BreadcrumbList' && i.itemListElement.length===3));
  }
  console.log('PASS',path,page.title);
}
console.log('All SEO, site naming, prerendered content, routing, schema, social images and sitemap checks passed');
