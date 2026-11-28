import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';
const {origin,pages,name} = JSON.parse(readFileSync('src/seo.json','utf8'));
const esc = s => s.replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const business = {
  '@type':'Organization', '@id':origin+'/#organization', name, url:origin+'/',
  logo:origin+'/fenix-touch.png', description:pages['/'].description, telephone:'+27623347216',
  areaServed:[{'@type':'City',name:'Cape Town'},{'@type':'Country',name:'South Africa'}],
  sameAs:['https://www.instagram.com/fenixsite/','https://www.linkedin.com/company/fenix-sites/','https://www.facebook.com/profile.php?id=61584104951139']
};
const website = {'@type':'WebSite','@id':origin+'/#website',name,url:origin+'/',publisher:{'@id':business['@id']}};
const servicePages=Object.entries(pages).filter(([,p])=>p.service);
const base = readFileSync('build/index.html','utf8');
const style = readdirSync('build/assets').find(f=>/^FenixPublicSite-.*\.css$/.test(f));
const labels={'/services':'Services','/portfolio':'Portfolio','/about':'About','/contact':'Contact'};
const localBusinessName=name;
const link=(href,text,cls='')=>'<a href="'+esc(href)+'"'+(cls?' class="'+cls+'"':'')+'>'+esc(text)+'</a>';
function serviceMarkup(path,service){
  // Content is identical to the interactive ServiceLanding page, including the visible text and links.
  const details=service.sections.map(section=>'<article><h2>'+esc(section.heading)+'</h2>'+(section.text?'<p>'+esc(section.text)+'</p>':'')+(section.items?'<ul>'+section.items.map(i=>'<li>'+esc(i)+'</li>').join('')+'</ul>':'')+'</article>').join('');
  const faq=service.faq.map(item=>'<details><summary>'+esc(item.q)+'</summary><p>'+esc(item.a)+'</p></details>').join('');
  return '<div class="fenix-public"><main class="page seo-service-page">'
  +'<section class="section-shell seo-service-intro"><nav class="seo-crumbs" aria-label="Breadcrumb">'+link('/',name)+'<span>/</span>'+link('/services','Services')+'<span>/</span><span>'+esc(service.name)+'</span></nav>'
  +'<p class="eyebrow">'+esc(name)+' / Cape Town, South Africa</p><h1>'+esc(service.heading)+'</h1><p class="seo-service-lead">'+esc(service.intro)+'</p><div class="seo-service-actions">'+link('/contact','Request a project quote','button button--ember')+link('/portfolio','Explore our work','button button--ghost')+'</div></section>'
  +'<section class="section-shell seo-service-details">'+details+'</section>'
  +'<section class="seo-faq section-shell"><p class="eyebrow">Frequently asked questions</p><h2>Before we get started</h2>'+faq+'</section>'
  +'<section class="seo-service-directory section-shell"><p class="eyebrow">'+esc(name)+' / More capabilities</p><h2>Explore our other services</h2><div>'+servicePages.filter(([p])=>p!==path).map(([p,v])=>link(p,v.service.name)).join('')+'</div></section></main></div>';
}
function render(path,page){
  const url=origin+path;
  const graph=[business,website,{'@type':'WebPage','@id':url+'#webpage',url,name:page.title,description:page.description,isPartOf:{'@id':website['@id']},about:{'@id':business['@id']}}];
  if(path!=='/') {
    const crumbs=[{'@type':'ListItem',position:1,name:localBusinessName,item:origin+'/'}];
    if(page.service) crumbs.push({'@type':'ListItem',position:2,name:'Services',item:origin+'/services'});
    crumbs.push({'@type':'ListItem',position:crumbs.length+1,name:page.service?.name||labels[path],item:url});
    graph.push({'@type':'BreadcrumbList',itemListElement:crumbs});
  }
  if(page.service) graph.push({'@type':'Service','@id':url+'#service',name:page.service.name,serviceType:page.service.name,description:page.description,provider:{'@id':business['@id']},areaServed:'Cape Town, South Africa',url});
  if(path==='/services') for(const [p,v] of servicePages) graph.push({'@type':'Service',name:v.service.name,provider:{'@id':business['@id']},areaServed:'Cape Town, South Africa',url:origin+p});
  const tags=[
    '<title>'+esc(page.title)+'</title>',
    '<meta name="description" content="'+esc(page.description)+'" />',
    '<meta name="application-name" content="'+esc(name)+'" />',
    '<link rel="canonical" href="'+url+'" />',
    '<meta name="robots" content="index, follow, max-image-preview:large" />',
    '<meta property="og:type" content="website" />',
    '<meta property="og:site_name" content="'+esc(name)+'" />',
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
  let html=base.replace(/<title>.*?<\/title>/s,'').replace(/<meta name="description"[^>]*>/,'').replace('</head>',tags+'\n</head>');
  if(page.service) {
    if(style) html=html.replace('</head>','<link rel="stylesheet" href="/assets/'+style+'">\n</head>');
    html=html.replace('<div id="root"></div>','<div id="root">'+serviceMarkup(path,page.service)+'</div>');
  }
  return html;
}
for(const [path,page] of Object.entries(pages)) writeFileSync(resolve('build',path==='/'?'index.html':path.slice(1)+'.html'),render(path,page));
const sitemap='<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+Object.keys(pages).map(p=>'  <url><loc>'+origin+p+'</loc></url>').join('\n')+'\n</urlset>\n';
writeFileSync('build/sitemap.xml',sitemap);
console.log('Generated SEO HTML for '+Object.keys(pages).length+' public routes and sitemap.xml');
