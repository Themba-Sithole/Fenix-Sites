import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
const {origin,pages} = JSON.parse(readFileSync('src/seo.json','utf8'));
const esc = s => s.replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const business = {
  '@type':'Organization', '@id':origin+'/#organization', name:'Fenix Sites', url:origin+'/',
  logo:origin+'/fenix-touch.png', description:pages['/'].description, telephone:'+27623347216',
  areaServed:[{'@type':'City',name:'Cape Town'},{'@type':'Country',name:'South Africa'}],
  sameAs:['https://www.instagram.com/fenixsite/','https://www.linkedin.com/company/fenix-sites/','https://www.facebook.com/profile.php?id=61584104951139']
};
const website = {'@type':'WebSite','@id':origin+'/#website',name:'Fenix Sites',url:origin+'/',publisher:{'@id':business['@id']}};
const base = readFileSync('build/index.html','utf8');
function render(path,page){
  const url=origin+path;
  const graph=[business,website,{'@type':'WebPage','@id':url+'#webpage',url,name:page.title,description:page.description,isPartOf:{'@id':website['@id']},about:{'@id':business['@id']}}];
  if(path!=='/') graph.push({'@type':'BreadcrumbList',itemListElement:[{'@type':'ListItem',position:1,name:'Home',item:origin+'/'},{'@type':'ListItem',position:2,name:path.slice(1).replace(/^./,c=>c.toUpperCase()),item:url}]});
  if(path==='/services') for(const name of ['Website design and development','E-commerce development','Software development','Graphic design','Printing services','Digital marketing']) graph.push({'@type':'Service',name,provider:{'@id':business['@id']},areaServed:'Cape Town, South Africa',url});
  const tags=[
    '<title>'+esc(page.title)+'</title>',
    '<meta name="description" content="'+esc(page.description)+'" />',
    '<link rel="canonical" href="'+url+'" />',
    '<meta name="robots" content="index, follow, max-image-preview:large" />',
    '<meta property="og:type" content="website" />',
    '<meta property="og:site_name" content="Fenix Sites" />',
    '<meta property="og:locale" content="en_ZA" />',
    '<meta property="og:title" content="'+esc(page.title)+'" />',
    '<meta property="og:description" content="'+esc(page.description)+'" />',
    '<meta property="og:url" content="'+url+'" />',
    '<meta property="og:image" content="'+origin+'/images/fenix-sculpture.webp" />',
    '<meta name="twitter:card" content="summary_large_image" />',
    '<meta name="twitter:title" content="'+esc(page.title)+'" />',
    '<meta name="twitter:description" content="'+esc(page.description)+'" />',
    '<meta name="twitter:image" content="'+origin+'/images/fenix-sculpture.webp" />',
    '<script type="application/ld+json" id="fenix-schema">'+JSON.stringify({'@context':'https://schema.org','@graph':graph}).replaceAll('<','\\u003c')+'</script>'
  ].join('\n');
  return base.replace(/<title>.*?<\/title>/s,'').replace(/<meta name="description"[^>]*>/,'').replace('</head>',tags+'\n</head>');
}
for(const [path,page] of Object.entries(pages)) writeFileSync(resolve('build',path==='/'?'index.html':path.slice(1)+'.html'),render(path,page));
const sitemap='<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+Object.keys(pages).map(p=>'  <url><loc>'+origin+p+'</loc></url>').join('\n')+'\n</urlset>\n';
writeFileSync('build/sitemap.xml',sitemap);
console.log('Generated SEO HTML for '+Object.keys(pages).length+' public routes and sitemap.xml');
