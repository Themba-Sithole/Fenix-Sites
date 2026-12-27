import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { createServer } from 'vite';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
const {origin,pages,name} = JSON.parse(readFileSync('src/seo.json','utf8'));
const esc = s => s.replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const shareImage = origin+'/images/og-preview.jpg';
const business = {
  '@type':['ProfessionalService','LocalBusiness'], '@id':origin+'/#organization', name, url:origin+'/',
  image:shareImage, logo:origin+'/fenix-touch.png', description:pages['/'].description,
  telephone:'+27623347216', email:'info@fenixsites.co.za',
  address:{'@type':'PostalAddress',addressLocality:'Hout Bay',addressRegion:'Cape Town',addressCountry:'ZA'},
  areaServed:[
    {'@type':'City',name:'Cape Town'},
    {'@type':'Country',name:'South Africa'},
    {'@type':'City',name:'Johannesburg'},
    {'@type':'City',name:'Durban'},
    {'@type':'City',name:'Pretoria'}
  ],
  sameAs:['https://www.instagram.com/fenixsite/','https://www.linkedin.com/company/fenix-sites/','https://www.facebook.com/profile.php?id=61584104951139']
};
const website = {'@type':'WebSite','@id':origin+'/#website',name,url:origin+'/',publisher:{'@id':business['@id']}};
const servicePages=Object.entries(pages).filter(([,p])=>p.service);
const base = readFileSync('build/index.html','utf8');
const style = readdirSync('build/assets').find(f=>/^FenixPublicSite-.*\.css$/.test(f));
const labels={'/services':'Services','/portfolio':'Portfolio','/about':'About','/contact':'Contact','/privacy':'Privacy Policy','/terms':'Terms of Use','/web-design-south-africa':'Web design in South Africa'};
const localBusinessName=name;
function render(path,page,markup,robots='index, follow, max-image-preview:large'){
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
    path==='/' || path.startsWith('/') && robots.startsWith('index') ? '<link rel="canonical" href="'+url+'" />' : '',
    '<meta name="robots" content="'+robots+'" />',
    '<meta property="og:type" content="website" />',
    '<meta property="og:site_name" content="'+esc(name)+'" />',
    '<meta property="og:locale" content="en_ZA" />',
    '<meta property="og:title" content="'+esc(page.title)+'" />',
    '<meta property="og:description" content="'+esc(page.description)+'" />',
    '<meta property="og:url" content="'+url+'" />',
    '<meta property="og:image" content="'+shareImage+'" />',
    '<meta property="og:image:width" content="1200" />',
    '<meta property="og:image:height" content="630" />',
    '<meta name="twitter:card" content="summary_large_image" />',
    '<meta name="twitter:title" content="'+esc(page.title)+'" />',
    '<meta name="twitter:description" content="'+esc(page.description)+'" />',
    '<meta name="twitter:image" content="'+shareImage+'" />',
    robots.startsWith('index') ? '<script type="application/ld+json" id="fenix-schema">'+JSON.stringify({'@context':'https://schema.org','@graph':graph}).replaceAll('<','\\u003c')+'</script>' : ''
  ].filter(Boolean).join('\n');
  let html=base.replace(/<title>.*?<\/title>/s,'').replace(/<meta name="description"[^>]*>/,'').replace('</head>',tags+'\n</head>');
  {
    if(style) html=html.replace('</head>','<link rel="stylesheet" href="/assets/'+style+'">\n</head>');
    html=html.replace('<div id="root"></div>','<div id="root">'+markup+'</div>');
  }
  return html;
}
function renderUtility(file, title, description, robots) {
  const tags=[
    '<title>'+esc(title)+'</title>',
    '<meta name="description" content="'+esc(description)+'" />',
    '<meta name="robots" content="'+robots+'" />',
    '<meta property="og:title" content="'+esc(title)+'" />',
    '<meta property="og:description" content="'+esc(description)+'" />',
    '<meta property="og:image" content="'+shareImage+'" />'
  ].join('\n');
  let html=base.replace(/<title>.*?<\/title>/s,'').replace(/<meta name="description"[^>]*>/,'').replace('</head>',tags+'\n</head>');
  if(style) html=html.replace('</head>','<link rel="stylesheet" href="/assets/'+style+'">\n</head>');
  writeFileSync(resolve('build', file), html);
}
const server = await createServer({
  mode: 'production',
  resolve: { alias: { 'react-router-dom': 'react-router' } },
  server: { middlewareMode: true, hmr: false, watch: null },
  optimizeDeps: { noDiscovery: true, include: [] },
});
try {
  const { StaticRouter } = await server.ssrLoadModule('react-router-dom');
  const { default: PublicSite } = await server.ssrLoadModule('/src/pages/FenixPublicSite.tsx');
  for (const [path, page] of Object.entries(pages)) {
    const markup = renderToStaticMarkup(createElement(StaticRouter, { location: path }, createElement(PublicSite)));
    const file = path === '/' ? 'index.html' : path.slice(1) + '.html';
    writeFileSync(resolve('build', file), render(path, page, markup));
  }
  const notFoundMarkup = renderToStaticMarkup(createElement(StaticRouter, { location: '/page-not-found' }, createElement(PublicSite)));
  writeFileSync(resolve('build', '404.html'), render('/page-not-found', {
    title: 'Page not found | Fenix Sites',
    description: 'This Fenix Sites page does not exist. Return home or explore website design services and the portfolio.'
  }, notFoundMarkup, 'noindex, follow'));
} finally {
  await server.close();
}
renderUtility('admin.html', 'Admin | Fenix Sites', 'Fenix Sites administration.', 'noindex, nofollow');
const sitemap='<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+Object.keys(pages).map(p=>'  <url><loc>'+origin+p+'</loc></url>').join('\n')+'\n</urlset>\n';
writeFileSync('build/sitemap.xml',sitemap);
console.log('Generated SEO HTML for '+Object.keys(pages).length+' public routes and sitemap.xml');
