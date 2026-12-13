import fs from 'node:fs';
import path from 'node:path';
import {products,esc} from './source/catalog.mjs';
import {SITE_ORIGIN} from './source/site-origin.mjs';
import {shell} from './source/templates/shared.mjs';
import {home} from './source/templates/home.mjs';
import {productPage} from './source/templates/product.mjs';
import {collection,compare,solutions,explore,articles,article,privacy,sitemap} from './source/templates/pages.mjs';
const routes=[
  ['', 'RGB Video Lights & Camera Gear in Pakistan', home(), 'Explore Apkina RGB video lights, LED panels, studio lights, tripods and camera accessories for photographers, filmmakers and content creators in Pakistan.'],
  ['products', 'Video Lighting, Tripods & Camera Accessories', collection(), 'Browse Apkina RGB tube lights, LED panels, studio lights, tripods and battery chargers. Filter the collection to find the right gear for your setup.'],
  ['compare', 'Compare Video Lights & Camera Gear', compare(), 'Compare Apkina video lights, tripods and camera accessories side by side to find the right equipment for your setup.'],
  ['solutions', 'Lighting & Camera Gear by Setup', solutions(), 'Find Apkina gear for studio shoots, portable lighting, creative RGB colour and camera support.'],
  ['explore', 'Video Lighting Guides for Creators', explore(), 'Learn how to choose colour temperature, use RGB lighting and build a portable lighting kit with practical guides from Apkina.'],
  ['privacy', 'Privacy Policy', privacy(), 'Read the Apkina privacy policy to learn how the website handles information and how to contact the team.'],
  ['sitemap', 'Site Map', sitemap(), 'Find Apkina product pages, lighting guides, camera gear solutions and other pages in one place.'],
];
const guideDescriptions={
  'colour-temperature': 'Learn how colour temperature affects photos and video, from warm to cool light, and how to match lighting with your camera’s white balance.',
  'rgb-lighting': 'Learn to shape the mood of a photo or video using RGB colour, light placement and effects without complicating your setup.',
  'portable-lighting': 'Plan a portable lighting kit for photo and video shoots. Compare compact LED panels, stick lights and power options for work on the go.',
};
for(const retiredRoute of ['about','support'])fs.rmSync(path.join('dist',retiredRoute),{recursive:true,force:true});
const write=(name,data)=>{const file=path.join('dist',name);fs.mkdirSync(path.dirname(file),{recursive:true});fs.writeFileSync(file,data);};
for(const a of articles)routes.push(['explore/'+a.slug,a.title,article(a),guideDescriptions[a.slug]]);
for(const p of products){routes.push(['products/'+p.slug,p.name,productPage(p,products),p.description]);write('assets/specs/'+p.slug+'.txt',`${p.name} — APKINA\n\n${p.description}\n\nSPECIFICATIONS\n${p.specs.map(s=>s.label+': '+s.value).join('\n')}\n\n${p.packaging_specs.length?'PACKAGING\n'+p.packaging_specs.map(s=>s.label+': '+s.value).join('\n'):''}\nConfirm final configuration and included accessories for your selected product.\n`);}
for(const [route,title,body,description] of routes)write((route?route+'/':'')+'index.html',shell(title,body,'/'+(route?route+'/':''),description));
write('assets/products.json',JSON.stringify(products.map(({source_text,source_blocks,reference_images,notes,...p})=>p)));
write('404.html',shell('Page Not Found','<section class="page-heading error"><h1>Page Not Found</h1><p>Explore the Apkina collection to find your next creative tool.</p><a class="red-pill large" href="/products/">View Products</a></section>','/404.html','This page could not be found. Browse the Apkina product collection to continue.'));
const logo=fs.readFileSync('source/brand/apkina-logo.svg','utf8');
write('assets/apkina-logo.svg',logo);
write('favicon.svg',fs.readFileSync('source/brand/favicon.svg'));
write('sitemap.xml','<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+routes.map(([r])=>`<url><loc>${esc(SITE_ORIGIN)}/${r?r+'/':''}</loc></url>`).join('')+'</urlset>');
write('robots.txt',`User-agent: *\nAllow: /\nSitemap: ${SITE_ORIGIN}/sitemap.xml\n`);
console.log('Built '+routes.length+' pages plus 404; '+products.length+' dedicated product pages.');
